from fastapi import APIRouter

router = APIRouter(tags=["datasets"])

@router.get("/datasets")
def datasets_root():
    return {
        "title" : "MLOps Server - Datasets Root",
        "status": "OK"
        }
