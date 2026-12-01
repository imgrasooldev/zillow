"""Version 1 of the public API: every module's router is mounted here."""

from fastapi import APIRouter

from app.modules.properties import public as properties

api_v1 = APIRouter()
api_v1.include_router(properties.router)
