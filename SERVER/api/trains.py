from fastapi import APIRouter

router = APIRouter(tags=["trains"])

@router.get("/trains")
def trains_root():
    return {
        "title" : "MLOps Server - Trains Root",
        "status": "OK"
        }
