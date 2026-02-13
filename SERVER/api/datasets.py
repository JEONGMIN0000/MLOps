from fastapi import APIRouter, Query, HTTPException
from typing import List
import pandas as pd
import json
from pydantic import BaseModel
from pathlib import Path
import shutil

import modules.querys as query_module
from modules.databases import Databases
from modules.dataset_utils import month_range_ymdhm, to_ymdhm
from modules.dataset_utils import pivot_data, rename_columns_with_obsnames

router = APIRouter(tags=["datasets"])

@router.get("/datasets")
def datasets_root():
    return {
        "title" : "MLOps Server - Datasets Root",
        "status": "OK"
        }
    
@router.get("/datasets/get_obs_list")
def get_obs_list():
    return query_module.get_obs_list()


@router.get("/datasets/view/table")
def view_table(
    # 기간(전체 검색 범위) - Vue에서 lastQuery.start/end 보냄
    start: str = Query(..., description="ISO datetime e.g. 2025-01-01T00:00:00"),
    end: str = Query(..., description="ISO datetime e.g. 2025-12-31T23:50:00"),
    # 월 페이징 키
    month: str = Query(..., description="YYYY-MM"),
    # time 기준 페이징(월 안에서 time을 limit/offset)
    page: int = Query(1, ge=1),
    size: int = Query(2000, ge=1, le=5000),
    # 옵션
    dropna: bool = Query(True),
    include_ti: bool = Query(True),
    include_q: bool = Query(True),
    # 선택 관측소
    rf_codes: List[str] = Query(default=[]),
    wl_codes: List[str] = Query(default=[]),
):
    db = Databases()
    
    # ---------- validate ----------
    #start_dt = parse_dt(start)
    #end_dt = parse_dt(end)
    start_dt = to_ymdhm(start)
    end_dt = to_ymdhm(end)
    if end_dt <= start_dt:
        raise HTTPException(400, "end must be after start")

    #m0, m1 = month_range(month)
    m0, m1 = month_range_ymdhm(month)
    # month 범위를 start/end와 교집합으로 제한
    q0 = max(start_dt, m0)
    q1 = min(end_dt, m1)
    if q1 <= q0:
        return {"columns": ["time"], "rows": [], "page": page, "size": size}
    
    if include_ti and rf_codes:
        rf_codes = [c for c in rf_codes]
    else :
        rf_codes = [c for c in rf_codes if not str(c).endswith("ti")]
        
    if not rf_codes and not wl_codes:
        raise HTTPException(400, "rf_codes and wl_codes are empty")

    offset = (page - 1) * size

    # ---------- build SQL ----------
    # (1) 해당 월 범위 내에서, 선택 관측소에 존재하는 time을 distinct로 뽑고 page slice
    rf_filter = ""
    rf_params = []
    if rf_codes:
        rf_filter += " AND obscd = ANY(%s)"
        rf_params.append(rf_codes)
    if include_ti:
        rf_filter += " AND obscd NOT LIKE '%%ti'"

    wl_filter = ""
    wl_params = []
    if wl_codes:
        wl_filter += " AND obscd = ANY(%s)"
        wl_params.append(wl_codes)

    
    time_params = [q0, q1] + rf_params + [q0, q1] + wl_params + [size, offset]
    df_time = query_module.get_time_df(rf_filter, wl_filter, time_params, db)
    if df_time.empty:
        return {"columns": ["time"], "rows": [], "page": page, "size": size}

    times = df_time["time"].tolist()
    out = pd.DataFrame({"time": times})

    # (2) RF: time x obscd wide
    if rf_codes:        
        df_rf = query_module.get_rf_data(include_ti, times, rf_codes, db)
        if not df_rf.empty: 
            out = pivot_data('rf', out, df_rf)
    # (3) WL/Q: time x obscd wide (컬럼명 suffix)
    if wl_codes:        
        df_wl = query_module.get_wl_data(times, wl_codes, db)
        if not df_wl.empty:
            out = pivot_data('wl', out, df_wl)
            if include_q:
                out = pivot_data('flow', out, df_wl)

    # (4) 결측 제거
    if dropna:
        # time 제외한 컬럼 중 하나라도 NaN이면 제거
        if len(out.columns) > 1:
            out = out.dropna(subset=[c for c in out.columns if c != "time"])
    
    code_to_name = query_module.load_obs_name_map(db)
    out = rename_columns_with_obsnames(out, code_to_name)

    # (5) JSON 변환
    out["time"] = pd.to_datetime(out["time"]).dt.strftime("%Y-%m-%d %H:%M")
    
    return {
        "columns": list(out.columns),
        "rows": out.to_dict(orient="records"),
        "page": page,
        "size": size,
        "month": month,
        "range": {"start": str(q0), "end": str(q1)},
    }



def ensure_dir(p: Path):
    p.mkdir(parents=True, exist_ok=True)

def session_dir(session_id: str) -> Path:
    TMP_ROOT = Path("./temp/sessions")
    return TMP_ROOT / session_id

def session_paths(session_id: str):
    base = session_dir(session_id)
    return {
        "base": base,
        "meta": base / "meta",
        "raw": base / "raw",
        "miet": base / "miet",
        "logs": base / "logs",
        "session_json": base / "meta" / "session.json",
    }

def ymdhm_from_iso(s: str) -> str:
    # "2025-01-01T00:00:00" -> "202501010000"
    dt = pd.to_datetime(s)
    return dt.strftime("%Y%m%d%H%M")

def years_in_range(start_ymdhm: str, end_ymdhm: str) -> list[int]:
    s = pd.to_datetime(start_ymdhm, format="%Y%m%d%H%M")
    e = pd.to_datetime(end_ymdhm, format="%Y%m%d%H%M")
    return list(range(s.year, e.year + 1))

class SessionCreateReq(BaseModel):
    start: str                 # ISO
    end: str                   # ISO
    rf_codes: list[str] = []
    wl_codes: list[str] = []
    exclude_ti: bool = True
    dropna: bool = True
    input_cols: list[str] = []
    output_cols: list[str] = []

@router.post("/session")
def create_session(req: SessionCreateReq):
    # session_id: 간단히 timestamp 기반/uuid 등으로 생성 (uuid 추천)
    import uuid
    session_id = uuid.uuid4().hex

    p = session_paths(session_id)
    for k in ["meta", "raw", "miet", "logs"]:
        ensure_dir(p[k])

    # 티센 제외
    rf_codes = req.rf_codes
    if req.exclude_ti:
        rf_codes = [c for c in rf_codes if not str(c).endswith("ti")]

    session_meta = req.model_dump()
    session_meta["session_id"] = session_id
    session_meta["start_ymdhm"] = ymdhm_from_iso(req.start)
    session_meta["end_ymdhm"] = ymdhm_from_iso(req.end)
    session_meta["rf_codes"] = rf_codes

    p["session_json"].write_text(json.dumps(session_meta, ensure_ascii=False, indent=2), encoding="utf-8")

    return {"session_id": session_id}

def read_session(session_id: str) -> dict:
    p = session_paths(session_id)
    if not p["session_json"].exists():
        raise HTTPException(404, "session not found")
    return json.loads(p["session_json"].read_text(encoding="utf-8"))

@router.post("/session/{session_id}/export_raw")
def export_raw(session_id: str):
    meta = read_session(session_id)
    p = session_paths(session_id)

    start_s = meta["start_ymdhm"]
    end_s = meta["end_ymdhm"]
    rf_codes = meta.get("rf_codes", [])
    wl_codes = meta.get("wl_codes", [])
    dropna = meta.get("dropna", True)

    if not rf_codes and not wl_codes:
        raise HTTPException(400, "no codes in session")

    yrs = years_in_range(start_s, end_s)

    with get_conn() as conn:
        for y in yrs:
            y0 = f"{y}01010000"
            y1 = f"{y+1}01010000"

            q0 = max(start_s, y0)
            q1 = min(end_s, y1)
            if q1 <= q0:
                continue

            # 1) 해당 연도 time 축 만들기 (distinct time)
            sql_time = """
            WITH t AS (
              SELECT time FROM obs_mm_rf
              WHERE time >= %s AND time < %s AND obscd = ANY(%s)
              UNION
              SELECT time FROM obs_mm_wl
              WHERE time >= %s AND time < %s AND obscd = ANY(%s)
            )
            SELECT time FROM t
            GROUP BY time
            ORDER BY time;
            """
            # ANY(%s)에는 list 그대로 OK
            times_rows = []
            with conn.cursor() as cur:
                cur.execute(sql_time, (q0, q1, rf_codes or ["__none__"], q0, q1, wl_codes or ["__none__"]))
                times_rows = cur.fetchall()
            times = [r[0] for r in times_rows]
            if not times:
                continue

            out = pd.DataFrame({"time": times})

            # 2) RF wide
            if rf_codes:
                sql_rf = """
                SELECT time, obscd, rf_mm
                FROM obs_mm_rf
                WHERE time = ANY(%s) AND obscd = ANY(%s);
                """
                with conn.cursor(cursor_factory=RealDictCursor) as cur:
                    cur.execute(sql_rf, (times, rf_codes))
                    rf_rows = cur.fetchall()
                if rf_rows:
                    df_rf = pd.DataFrame(rf_rows)
                    pv = df_rf.pivot_table(index="time", columns="obscd", values="rf_mm", aggfunc="first").reset_index()
                    out = out.merge(pv, on="time", how="left")

            # 3) WL/Q wide
            if wl_codes:
                sql_wl = """
                SELECT time, obscd, wl, q
                FROM obs_mm_wl
                WHERE time = ANY(%s) AND obscd = ANY(%s);
                """
                with conn.cursor(cursor_factory=RealDictCursor) as cur:
                    cur.execute(sql_wl, (times, wl_codes))
                    wl_rows = cur.fetchall()
                if wl_rows:
                    df_wl = pd.DataFrame(wl_rows)

                    pv_wl = df_wl.pivot_table(index="time", columns="obscd", values="wl", aggfunc="first")
                    pv_wl.columns = [f"{c}_WL" for c in pv_wl.columns]
                    out = out.merge(pv_wl.reset_index(), on="time", how="left")

                    pv_q = df_wl.pivot_table(index="time", columns="obscd", values="q", aggfunc="first")
                    pv_q.columns = [f"{c}_Q" for c in pv_q.columns]
                    out = out.merge(pv_q.reset_index(), on="time", how="left")

            # 4) 결측 제거
            if dropna and len(out.columns) > 1:
                out = out.dropna(subset=[c for c in out.columns if c != "time"])

            # 5) time을 사람이 읽기 좋게
            out["time"] = pd.to_datetime(out["time"], format="%Y%m%d%H%M").dt.strftime("%Y-%m-%d %H:%M")

            # 6) 저장(연도별)
            out_path = p["raw"] / f"raw_{y}.csv"
            out.to_csv(out_path, index=False, encoding="utf-8-sig")

    return {"status": "OK", "session_id": session_id}