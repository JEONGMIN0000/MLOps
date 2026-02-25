import os
import yaml

def load_paths():
    CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))    # modules
    BASE_DIR = os.path.dirname(CURRENT_DIR)                     # SERVER

    config_path = os.path.join(BASE_DIR, "config.yaml")

    with open(config_path, "r", encoding="utf-8") as f:
        cfg = yaml.safe_load(f)

    paths = cfg.get("paths", {})

    base_dir = os.path.abspath(os.path.join(BASE_DIR, paths.get("base_dir", ".")))
    dataset_dir = os.path.join(base_dir, paths.get("dataset_dir", "datasets"))
    train_dir = os.path.join(base_dir, paths.get("train_dir", "trains"))

    return {
        "BASE_DIR": base_dir,
        "DATASET_DIR": dataset_dir,
        "TRAIN_DIR": train_dir
    }