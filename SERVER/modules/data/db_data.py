import pandas as pd
from modules.data.databases import Databases


# DataFrame 안전하게 반환
def unwrap_df(ret, label="query"):
    
    # 1) DataFrame 이면 바로 반환
    if isinstance(ret, pd.DataFrame):
        return ret

    # 2) 문자열이면 DB 에러 메시지
    if isinstance(ret, str):
        raise RuntimeError(f"[DB {label}] searchToDF returned error string:\n{ret}")

    # 3) tuple/list면 안에서 DataFrame을 찾아 반환
    if isinstance(ret, (tuple, list)):
        # tuple 안에 문자열이 있으면 같이 확보(에러 메시지 후보)
        err_msgs = [x for x in ret if isinstance(x, str)]
        for x in ret:
            if isinstance(x, pd.DataFrame):
                return x
        # DataFrame이 없으면 문자열로 에러
        if err_msgs:
            raise RuntimeError(f"[DB {label}] searchToDF returned no DataFrame. Messages:\n" +
                            "\n---\n".join(err_msgs))
        raise RuntimeError(f"[DB {label}] searchToDF returned tuple/list but no DataFrame: {type(ret)}")

    # 4) 그 외 타입
    raise RuntimeError(f"[DB {label}] searchToDF returned unsupported type: {type(ret)}")


# 관측 수위 반환
def fetch_wl_obs(base_dt: str, predict_len: int, wl_map: dict, profile: str="db"):
    db = Databases(profile=profile)
    base = pd.to_datetime(base_dt).floor("10min")

    start = base
    end = start + pd.Timedelta(minutes=10 * (predict_len - 1))

    start_str = start.strftime("%Y%m%d%H%M")
    end_str   = end.strftime("%Y%m%d%H%M")

    # time grid
    full_time = pd.date_range(start=start, end=end, freq="10min")
    df_full = pd.DataFrame({"time": full_time.strftime("%Y%m%d%H%M").astype(str).str.strip()})

    # wl_map 값 정규화(혹시 모를 공백/.0 대비)
    wl_map = {k: str(v).strip().replace(".0", "") for k, v in wl_map.items()}

    wl_ids = sorted(set(wl_map.values()))
    wl_ids_str = ",".join([f"'{x}'" for x in wl_ids])

    q_wl = f"""
        SELECT time, obscd, wl
        FROM obs_mm_wl
        WHERE obscd IN ({wl_ids_str})
        AND time BETWEEN '{start_str}' AND '{end_str}'
        ORDER BY time
    """
    ret = db.searchToDF(q_wl)
    df_wl = unwrap_df(ret, "WL_OBS")

    df_wl.columns = [c.lower() for c in df_wl.columns]

    # time/obscd 정규화 (merge/rename 핵심)
    df_wl["time"] = pd.to_numeric(df_wl["time"], errors="coerce").astype("Int64").astype(str).str.strip()
    df_wl["obscd"] = df_wl["obscd"].astype(str).str.strip().str.replace(r"\.0$", "", regex=True)
    df_wl["wl"] = pd.to_numeric(df_wl["wl"], errors="coerce")

    wl_pv = df_wl.pivot_table(index="time", columns="obscd", values="wl", aggfunc="first")
    inv_wl = {v: k for k, v in wl_map.items()}   # obscd -> WL_...
    wl_pv = wl_pv.rename(columns=inv_wl).reset_index()
    wl_pv["time"] = wl_pv["time"].astype(str).str.strip()

    df = df_full.merge(wl_pv, on="time", how="left")

    # 관측 수위 결측 처리: 보통은 ffill/bfill (수위는 연속값이라 “없으면 직전값”이 합리적)
    for col in wl_map.keys():
        if col in df.columns:
            df[col] = df[col].ffill().bfill()

    return df


# df
def make_df_from_db(base_dt: str, cfg, rf_map: dict, wl_map: dict, profile: str = "db", slide_step:int=0):

    db = Databases(profile=profile)

    # 0) base_dt는 10분 그리드로 스냅
    base = pd.to_datetime(base_dt).floor("10min")

    # 1) 필요한 길이(슬라이딩 포함)
    base_len = cfg.seq_length + cfg.forecast_length + cfg.predict_length
    total_len = base_len + slide_step

    # 2) 시간 범위: start에서 total_len개(10분)
    start = base - pd.Timedelta(minutes=10 * (cfg.seq_length - 1))
    end = start + pd.Timedelta(minutes=10 * (total_len - 1))

    start_str = start.strftime("%Y%m%d%H%M")
    end_str = end.strftime("%Y%m%d%H%M")

    # 3) 10분 그리드 강제 생성(최종 time 축)
    full_time = pd.date_range(start=start, end=end, freq="10min")

    df_full = pd.DataFrame({"time": full_time.strftime("%Y%m%d%H%M").astype(str).str.strip()})

    # rf_map/wl_map 값 정규화(혹시 모를 공백/.0 대비)
    rf_map = {k: str(v).strip().replace(".0", "") for k, v in rf_map.items()}
    wl_map = {k: str(v).strip().replace(".0", "") for k, v in wl_map.items()}

    # 4) RF 조회 + pivot
    rf_ids = sorted(set(rf_map.values()))
    rf_ids_str = ",".join([f"'{x}'" for x in rf_ids])

    if rf_ids:
        q_rf = f"""
            SELECT time, obscd, rf
            FROM obs_mm_rf
            WHERE obscd IN ({rf_ids_str})
            AND time BETWEEN '{start_str}' AND '{end_str}'
            ORDER BY time
        """
        df_rf = db.searchToDF(q_rf)
        df_rf = unwrap_df(df_rf, "RF")
    else:
        df_rf = pd.DataFrame(columns=["time", "obscd", "rf"])

    if not df_rf.empty:
        df_rf.columns = [c.lower() for c in df_rf.columns]
        df_rf["time"] = pd.to_numeric(df_rf["time"], errors="coerce").astype("Int64").astype(str).str.strip()
        df_rf["obscd"] = df_rf["obscd"].astype(str).str.strip().str.replace(r"\.0$", "", regex=True)
        df_rf["rf"] = pd.to_numeric(df_rf["rf"], errors="coerce")

        rf_pv = df_rf.pivot_table(index="time", columns="obscd", values="rf", aggfunc="first")
        inv_rf = {v: k for k, v in rf_map.items()}
        rf_pv = rf_pv.rename(columns=inv_rf).reset_index()
        rf_pv["time"] = rf_pv["time"].astype(str).str.strip()
    else:
        rf_pv = pd.DataFrame({"time": []})
        for c in rf_map.keys():
            rf_pv[c] = pd.Series(dtype="float32")

    # 5) WL 조회 + pivot
    wl_ids = sorted(set(wl_map.values()))
    wl_ids_str = ",".join([f"'{x}'" for x in wl_ids])

    if wl_ids:
        q_wl = f"""
            SELECT time, obscd, wl
            FROM obs_mm_wl
            WHERE obscd IN ({wl_ids_str})
            AND time BETWEEN '{start_str}' AND '{end_str}'
            ORDER BY time
        """
        df_wl = db.searchToDF(q_wl)
        df_wl = unwrap_df(df_wl, "WL")
    else:
        df_wl = pd.DataFrame(columns=["time", "obscd", "wl"])

    if not df_wl.empty:
        df_wl.columns = [c.lower() for c in df_wl.columns]
        df_wl["time"] = pd.to_numeric(df_wl["time"], errors="coerce").astype("Int64").astype(str).str.strip()
        df_wl["obscd"] = df_wl["obscd"].astype(str).str.strip().str.replace(r"\.0$", "", regex=True)
        df_wl["wl"] = pd.to_numeric(df_wl["wl"], errors="coerce")

        wl_pv = df_wl.pivot_table(index="time", columns="obscd", values="wl", aggfunc="first")
        inv_wl = {v: k for k, v in wl_map.items()}
        wl_pv = wl_pv.rename(columns=inv_wl).reset_index()
        wl_pv["time"] = wl_pv["time"].astype(str).str.strip()
    else:
        wl_pv = pd.DataFrame({"time": []})
        for c in wl_map.keys():
            wl_pv[c] = pd.Series(dtype="float32")

    # 6) time grid에 merge (dtype 통일 매우 중요)
    df = df_full.merge(rf_pv, on="time", how="left").merge(wl_pv, on="time", how="left")

    # 7) 결측 처리
    # RF 컬럼 강제 생성
    for col in rf_map.keys():
        if col in df.columns:
            df[col] = df[col].fillna(0.0)

    # WL 컬럼 강제 생성
    for col in wl_map.keys():
        if col in df.columns:
            df[col] = df[col].ffill().bfill()

    # 8) Ti(예보강우) 필수 컬럼 검증
    for fc in cfg.f_cols:
        if fc not in df.columns:
            raise ValueError(f"[ERROR] 필수 예보 컬럼 '{fc}' 이(가) DB 결과 df에 없습니다.")

    # 9) 길이 검증
    if len(df) != total_len:
        raise ValueError(f"Length mismatch: {len(df)} != {total_len}")

    return df