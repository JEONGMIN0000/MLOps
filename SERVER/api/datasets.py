from fastapi import APIRouter, Query, HTTPException
from typing import List
import pandas as pd
import json
from pydantic import BaseModel
from pathlib import Path
import uuid, json, shutil
import pandas as pd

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
    # include_ti: bool = Query(True),
    # include_q: bool = Query(True),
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
    
    rf_codes = [c for c in rf_codes]
    # if include_ti and rf_codes:
    #     rf_codes = [c for c in rf_codes]
    # else :
    #     rf_codes = [c for c in rf_codes if not str(c).endswith("ti")]
        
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
    # if include_ti:
    #     rf_filter += " AND obscd NOT LIKE '%%ti'"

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
        df_rf = query_module.get_rf_data(times, rf_codes, db)
        if not df_rf.empty: 
            out = pivot_data('rf', out, df_rf)
    # (3) WL/Q: time x obscd wide (컬럼명 suffix)
    if wl_codes:        
        df_wl = query_module.get_wl_data(times, wl_codes, db)
        if not df_wl.empty:
            out = pivot_data('wl', out, df_wl)
            # if include_q:
            #     out = pivot_data('flow', out, df_wl)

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

def build_dir(build_id: str) -> Path:
    TMP_ROOT = Path("./temp")
    return TMP_ROOT / build_id

def build_paths(build_id: str):
    base = build_dir(build_id)
    return {
        "base": base,
        "raw": base / "raw",
        "miet": base / "miet",
        "logs": base / "logs",
        "build_json": base / "build.json",
    }

def read_build(build_id: str) -> dict:
    p = build_paths(build_id)
    if not p["build_json"].exists():
        raise HTTPException(404, "build not found")
    return json.loads(p["build_json"].read_text(encoding="utf-8"))

def write_build(build_id: str, data: dict):
    p = build_paths(build_id)
    p["build_json"].write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")

def iso_to_ymdhm(s: str) -> str:
    return pd.to_datetime(s).strftime("%Y%m%d%H%M")

def year_bounds(y: int):
    return f"{y}01010000", f"{y+1}01010000"

def years_between(start_ymdhm: str, end_ymdhm: str):
    s = pd.to_datetime(start_ymdhm, format="%Y%m%d%H%M")
    e = pd.to_datetime(end_ymdhm, format="%Y%m%d%H%M")
    return list(range(s.year, e.year + 1))

class BuildCreateReq(BaseModel):
    dataset_name: str
    obs: dict                 # {"rf":[...], "wl":[...]}
    obs_map: dict             # {"1018...":"서울시(...)"}
    io: dict                  # {"inputs":[...], "targets":[...]}  (v1: targets는 WL 고정)
    split: dict               # {"train":0.7,"val":0.15,"test":0.15}
    start: str                # ISO
    end: str                  # ISO

@router.post("/datasets/create/buildinfo")
def create_build(req: BuildCreateReq):
    build_id = uuid.uuid4().hex
    p = build_paths(build_id)
    ensure_dir(p["base"]); ensure_dir(p["raw"]); ensure_dir(p["miet"]); ensure_dir(p["logs"])

    build = {
        "id": build_id,
        "dataset_name": req.dataset_name,

        "obs": req.obs,
        "obs_map": req.obs_map,
        "io": req.io,
        "split": req.split,

        # 최종 저장 시 확정
        "dataset_path": None,
        "dataset_files": {"train": [], "valid": [], "test": []},

        # 원천데이터 생성에 필요 (프로토타입 최소 추가)
        "start": req.start,
        "end": req.end,
        "start_ymdhm": iso_to_ymdhm(req.start),
        "end_ymdhm": iso_to_ymdhm(req.end),
    }

    write_build(build_id, build)
    return {"id": build_id}

@router.post("/datasets/create/{build_id}/export_raw")
def export_raw(build_id: str):
    build = read_build(build_id)
    p = build_paths(build_id)

    start_s = build["start_ymdhm"]
    end_s = build["end_ymdhm"]

    rf_codes = build["obs"].get("rf", [])
    wl_codes = build["obs"].get("wl", [])

    if not rf_codes and not wl_codes:
        raise HTTPException(400, "no obs codes")

    years = years_between(start_s, end_s)
    db = Databases()
    
    for y in years:
        y0, y1 = year_bounds(y)
        q0 = max(start_s, y0)
        q1 = min(end_s, y1)
        if q1 <= q0:
            continue

        # time list (문자열 time 기준)
        sql_time = """
        WITH t AS (
            SELECT time FROM obs_mm_rf
            WHERE time >= %s AND time < %s AND obscd = ANY(%s)
            UNION
            SELECT time FROM obs_mm_wl
            WHERE time >= %s AND time < %s AND obscd = ANY(%s)
        )
        SELECT time
        FROM t
        GROUP BY time
        ORDER BY time;
        """

        # ANY(%s) 빈 배열 방지용 더미
        rf_arg = rf_codes if rf_codes else ["__none__"]
        wl_arg = wl_codes if wl_codes else ["__none__"]

        rows = db.execute(sql_time, args=(q0, q1, rf_arg, q0, q1, wl_arg))
        times = [r["time"] for r in rows]

        if not times:
            continue

        out = pd.DataFrame({"time": times})

        # RF wide
        if rf_codes:          
            df = query_module.get_rf_data(times, rf_codes, db)   
            out = pivot_data('rf', out, df)

        # WL/Q wide (v1 타깃은 wl이지만 원천은 q까지 함께 둬도 됨)
        if wl_codes:
            df = query_module.get_wl_data(times, wl_codes, db)
            out = pivot_data('wl', out, df)

        # 사람이 읽기 좋게 time 변환
        out["time"] = pd.to_datetime(out["time"], format="%Y%m%d%H%M").dt.strftime("%Y-%m-%d %H:%M")

        out_path = p["raw"] / f"raw_{y}.csv"
        out.to_csv(out_path, index=False, encoding="utf-8-sig")

    return {"status": "OK"}
