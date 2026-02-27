import os, re, glob
import pandas as pd
from typing import List, Tuple, Dict

#원본 → 목표 컬럼명 매핑
RENAME_MAP = {
    'time': 'DateTime',
    '서울시(대곡교)': 'R_대곡교',
    '성남시(성남북초교)': 'R_성남북초교',
    '광주시(남한산초교)': 'R_남한산초교',
    '성남시(대장동)': 'R_대장동',
    '성남시(구미초교)': 'R_구미초교',
    '성남시(한국학중앙연구원)': 'R_한국학중앙연구원',

    # 수위(WL)
    '서울시(대곡교)_WL': 'WL_대곡교',
    '성남시(궁내교)_WL': 'WL_궁내교',

    # Thiessen 관련 인덱스
    '대곡교_Ti': 'R_대곡교_Ti',
    '궁내교_Ti': 'R_궁내교_Ti',
}

COL_ORDER = [
    'DateTime',
    'R_대곡교','R_성남북초교','R_남한산초교','R_대장동','R_구미초교','R_한국학중앙연구원',
    'WL_대곡교','WL_궁내교',
    'R_대곡교_Ti','R_궁내교_Ti'
]

FLOW_COLS = ['WL_궁내교' , 'WL_대곡교']

# 데이터셋 조회
def load_data(pattern: str) -> List[pd.DataFrame]:
    file_list = glob.glob(pattern)

    # 2020_001.csv
    def sort_key(path: str):
        base = os.path.basename(path)

        # 2020_001.csv → year=2020, event=1
        m = re.search(r'(\d{4})_(\d+)', base)
        if not m:
            raise ValueError(f"Invalid filename format: {base}")
        return (int(m.group(1)), int(m.group(2)))

    dfs = []
    # dataset 이벤트 순서대로 
    for path in sorted(file_list, key=sort_key):
        df = pd.read_csv(path)
        # 컬럼에 넣지 말고 attrs에 저장 (clean_reform에서 컬럼 잘려도 살아남음)
        df.attrs["file_name"] = os.path.basename(path)   # "2020_001.csv"
        df.attrs["src_path"] = path                      # 전체 경로도 필요하면

        dfs.append(df)
        print(f'[makeDataFrame_csv] load: {path}, shape={df.shape}')

    return dfs

# 데이터셋 컬럼명 변경
def clean_reform(df_list: List[pd.DataFrame],
                col_order: List[str] = COL_ORDER) -> List[pd.DataFrame]:
    out = []
    for df in df_list:

        # attrs 백업
        attributes = dict(df.attrs)

        #컬럼명 일괄 변경
        df = df.rename(columns=RENAME_MAP)

        #DateTime 컬럼 포맷 정리
        if "DateTime" in df.columns:
            df["DateTime"] = (
                pd.to_datetime(df["DateTime"], errors="coerce")
                .dt.strftime("%Y-%m-%d %H:%M")
            )
        else:
            print('⚠ DateTime 컬럼이 없음. rename_map 다시 확인.')

        # 수위 컬럼 변환
        for col in ["WL_궁내교", "WL_대곡교"]:
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors="coerce")

        # 원하는 순서대로 컬럼 재정렬 (있는 컬럼만)
        exist_cols = [c for c in col_order if c in df.columns]
        df = df[exist_cols].copy()
        
        # attrs 복원
        df.attrs.update(attributes)

        out.append(df)

    return out

# split 정보 기록용(From~To)
def summarize_event_ranges(events):
    out = []
    for df in events:
        s = df["DateTime"].iloc[0] if "DateTime" in df.columns and len(df) else None
        e = df["DateTime"].iloc[-1] if "DateTime" in df.columns and len(df) else None
        out.append({"start": s, "end": e})
    return out
