from fastapi import APIRouter

api_router = APIRouter()

from app.api.v1 import auth, connections, outages, industry, resilience, insurance, ai, upload, organizations, facilities  # noqa

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(connections.router, prefix="/connections", tags=["Connections"])
api_router.include_router(outages.router, prefix="/outages", tags=["Outages"])
api_router.include_router(industry.router, prefix="/industry", tags=["Industry"])
api_router.include_router(resilience.router, prefix="/resilience", tags=["Resilience"])
api_router.include_router(insurance.router, prefix="/insurance", tags=["Insurance"])
api_router.include_router(ai.router, prefix="/ai", tags=["AI"])
api_router.include_router(upload.router, prefix="/upload", tags=["Upload"])
api_router.include_router(organizations.router, prefix="/organizations", tags=["Organizations"])
api_router.include_router(facilities.router, prefix="/facilities", tags=["Facilities"])