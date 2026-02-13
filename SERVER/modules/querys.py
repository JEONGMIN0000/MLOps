from modules.databases import Databases
import pandas as pd
from typing import Dict

db = Databases()    

def get_obs_list():
    
    sql = '''
        SELECT * FROM OBS_INFO;
    '''
    rows = db.execute(sql)
    return rows

def list_to_tuple(x):
    if isinstance(x, list):
        return tuple(list_to_tuple(i) for i in x)
    return x


def get_time_df(rf_filter, wl_filter, time_params, db:Databases):
    sql_time = f"""
        WITH t AS (
        SELECT time FROM obs_mm_rf
        WHERE time >= %s AND time < %s {rf_filter}
        UNION
        SELECT time FROM obs_mm_wl
        WHERE time >= %s AND time < %s {wl_filter}
        )
        SELECT time
        FROM t
        GROUP BY time
        ORDER BY time
        LIMIT %s OFFSET %s;
    """
    return db.searchToDF(sql_time, args=tuple(time_params))
    #return pd.read_sql(sql_time, db.db, params=time_params)

def load_obs_name_map(db:Databases) -> Dict[str, str]:
    df = pd.read_sql("SELECT obscd, obsnm FROM obs_info", db.db)
    # obscd가 숫자형/문자형 섞여도 안전하게 문자열로 통일
    return {str(r.obscd): str(r.obsnm) for r in df.itertuples(index=False)}


def get_rf_data(include_ti, times, rf_codes, db:Databases):
    sql_rf = f"""
        SELECT time, obscd, rf
        FROM obs_mm_rf
        WHERE time = ANY(%s)
            AND obscd = ANY(%s)
            {"AND obscd NOT LIKE '%%ti'" if include_ti==False else ""}
        """
    return db.searchToDF(sql_rf, args=(times, rf_codes))
    #return pd.read_sql(sql_rf, db.db, params=(times, rf_codes))

def get_wl_data(times, wl_codes, db:Databases):
    sql_wl = f"""
        SELECT time, obscd, wl
        FROM obs_mm_wl
        WHERE time = ANY(%s)
            AND obscd = ANY(%s)
        """
    return db.searchToDF(sql_wl, args=(times, wl_codes))
    #return pd.read_sql(sql_wl, db.db, params=(times, wl_codes))