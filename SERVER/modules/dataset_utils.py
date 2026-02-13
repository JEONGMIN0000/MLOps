from typing import  Dict
import pandas as pd

def parse_dt(s: str):
    # "YYYY-MM-DDTHH:mm:ss" / "YYYY-MM-DD HH:mm:ss" 둘 다 허용
    return pd.to_datetime(s).to_pydatetime()

def month_range(month: str):
    # month: "YYYY-MM"
    start = pd.Timestamp(f"{month}-01")
    end = start + pd.offsets.MonthBegin(1)
    return start.to_pydatetime(), end.to_pydatetime()

def to_ymdhm(s: str) -> str:
    # 입력: "2025-01-01T00:00:00" or "2025-01-01 00:00:00"
    # 출력: "202501010000"
    dt = pd.to_datetime(s)
    return dt.strftime("%Y%m%d%H%M")

def month_range_ymdhm(month: str):
    # month: "YYYY-MM"
    start = pd.Timestamp(f"{month}-01")
    end = start + pd.offsets.MonthBegin(1)
    return start.strftime("%Y%m%d%H%M"), end.strftime("%Y%m%d%H%M")

def pivot_data( values:str, out: pd.DataFrame, df:pd.DataFrame, columns:str='obscd', index:str='time', aggfunc:str="first"):
    pv = df.pivot_table(index=index, columns=columns, values=values, aggfunc=aggfunc)
    
    if values == 'rf':
        pv = pv.reset_index()
    elif values == 'wl': 
        pv.columns = [f"{c}_WL" for c in pv.columns]
    elif values == 'flow': 
        pv.columns = [f"{c}_Q" for c in pv.columns]
            
    return out.merge(pv, on="time", how="left")
     
def rename_columns_with_obsnames(out: pd.DataFrame, code_to_name: Dict[str, str]) -> pd.DataFrame:
    rename_map = {}

    for c in out.columns:
       
        # WL/Q suffix 처리
        if c.endswith("_WL"):
            code = c[:-3]
            rename_map[c] = f"{code_to_name.get(code, code)}_수위"
        elif c.endswith("_Q"):
            code = c[:-2]
            rename_map[c] = f"{code_to_name.get(code, code)}_유량"
        else:
            # RF 컬럼(순수 코드)
            code = c
            rename_map[c] = code_to_name.get(code, code)

    return out.rename(columns=rename_map)
