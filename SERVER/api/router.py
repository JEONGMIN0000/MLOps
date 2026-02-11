from fastapi import APIRouter
from api import trains, datasets

api_router = APIRouter(prefix="/api")

api_router.include_router(trains.router)
api_router.include_router(datasets.router)
