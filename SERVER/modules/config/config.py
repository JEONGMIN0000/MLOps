from dataclasses import dataclass, asdict, field
from typing import Optional, List, Dict

@dataclass
class config:

    # 기본 식별
    name: str = "성남시_탄천_궁내교_6h"
    target: str = "궁내교"                          # 궁내교 / 대곡교
    use_model: str = "MultiLSTM"

    # 시계열 설정
    seq_length: int = 36                        # 한번에 입력되는 연속된 데이터 시간
    predict_length: int = 36                    # 예측 시간
    lead_time: int = 0                          # label로 사용할 Y값을 몇 시간 뒤로 보낼지 결정
    forecast_length: int = 36          # 데이터에서 잘라오는 F 길이(=sn_code 기본은 predict와 동일)
    model_fc_step: int = 72            # 모델 내부 v_fc_step (sn_code는 72로 build)

    # 학습 설정
    epochs: int = 200                           # 최대 Epoch 수
    batch: int = 64                             # batch size
    lr: float = 0.0005                          # learning rate
    loss: str = "mean_absolute_error"           # loss function
    use_early_stop: bool = True             # early stop 사용 여부 (이미 early_stop 있음)
    early_stop: int = 10                        # Early Stop stop 조건
    use_sample_weight: bool = False

    use_checkpoint: bool = True              # best 모델 저장
    checkpoint_monitor: str = "val_loss"     # 기준 metric

    use_tensorboard: bool = False
    use_print_weights: bool = False         # wma/alpha/Q/R 출력
    print_every: int = 1                    # epoch 출력 간격

    seed: int = 42                          # 재현성
    deterministic: bool = False             # TF deterministic 옵션(원하면)


    # MultiLSTM 관련
    num_of_cells: List[int] = field(default_factory=lambda: [64, 64])
    num_of_layer: int = 18
    smoothing_type: Optional[int] = None
    moving_avg_win_size: int = 4
    feedback_win_size: int = 1
    proc_v_init: float = 1e-3
    meas_v_init: float = 1e-2

    # 컬럼 설정 (기본값)
    x_cols: List[str] = field(default_factory=lambda: [
        'R_한국학중앙연구원', 'R_대장동', 'R_구미초교', 'R_대곡교',
        'R_성남북초교', 'R_남한산초교',
        'R_궁내교_Ti', 'R_대곡교_Ti',
        'WL_궁내교', 'WL_대곡교'
    ])

    f_cols: List[str] = field(default_factory=lambda: [
        'R_한국학중앙연구원', 'R_대장동', 'R_구미초교', 'R_대곡교',
        'R_성남북초교', 'R_남한산초교',
        'R_궁내교_Ti', 'R_대곡교_Ti'
    ])

    y_cols: Optional[List[str]] = None

    rf_map = {
        "R_한국학중앙연구원": "10184040",
        "R_대장동": "10184130",
        "R_구미초교": "10184230",
        "R_대곡교": "10184100",
        "R_성남북초교": "10184180",
        "R_남한산초교": "10164020",
        "R_궁내교_Ti": "1018650ti",
        "R_대곡교_Ti": "1018655ti",
    }

    wl_map = {
        "WL_궁내교": "1018650",
        "WL_대곡교": "1018655",
    }

    # 이벤트 분할
    dataset_files: Dict[str, List[str]] = field(default_factory=lambda: {
        "train": [],
        "valid": [],
        "test": []
    })

    # 저장/로그
    save_model: bool = True
    save_predict: bool = True
    save_result: bool = True

    #target에 따라 달라지는 설정
    def __post_init__(self):
        if self.y_cols is None:
            self.y_cols = ["WL_대곡교"] if self.target == "대곡교" else ["WL_궁내교"]

        if self.smoothing_type is None:
            self.smoothing_type = 2 if self.target == "대곡교" else 1

        if not getattr(self, "forecast_length", None):
            self.forecast_length = int(self.predict_length)

    def to_dict(self) -> Dict:
        return asdict(self)
    
