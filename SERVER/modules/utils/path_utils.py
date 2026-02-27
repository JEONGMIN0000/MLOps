import os
import yaml


def load_paths():
    """
    프로젝트 루트(SERVER/)의 config.yaml을 기준으로
    주요 경로들을 로드한다.
    """

    # 현재 파일 위치:
    # SERVER/modules/utils/path_utils.py

    CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))      # .../SERVER/modules/utils
    MODULES_DIR = os.path.dirname(CURRENT_DIR)                    # .../SERVER/modules
    PROJECT_ROOT = os.path.dirname(MODULES_DIR)                   # .../SERVER  ✅

    config_path = os.path.join(PROJECT_ROOT, "config.yaml")

    if not os.path.exists(config_path):
        raise FileNotFoundError(
            f"[ERROR] config.yaml을 찾을 수 없습니다: {config_path}"
        )

    with open(config_path, "r", encoding="utf-8") as f:
        cfg = yaml.safe_load(f)

    paths = cfg.get("paths", {})

    # base_dir는 config.yaml 기준 상대경로 허용
    base_dir = os.path.abspath(
        os.path.join(PROJECT_ROOT, paths.get("base_dir", "."))
    )

    dataset_dir = os.path.join(base_dir, paths.get("dataset_dir", "datasets"))
    train_dir = os.path.join(base_dir, paths.get("train_dir", "trains"))

    return {
        "PROJECT_ROOT": PROJECT_ROOT,
        "BASE_DIR": base_dir,
        "DATASET_DIR": dataset_dir,
        "TRAIN_DIR": train_dir
    }