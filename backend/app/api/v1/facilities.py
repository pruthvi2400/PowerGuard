from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import uuid4

from app.core.database import get_db
from app.models.core import Facility, User, Organization
from app.schemas import FacilityCreate, FacilityUpdate, FacilityResponse
from app.api.dependencies import get_current_active_user

router = APIRouter()

def _resp(f):
    return FacilityResponse.model_validate(f)

@router.get("", response_model=list[FacilityResponse])
async def list_facilities(current_user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Facility).where(Facility.user_id == current_user.id))
    return [_resp(f) for f in result.scalars().all()]

@router.post("", response_model=FacilityResponse, status_code=status.HTTP_201_CREATED)
async def create_facility(data: FacilityCreate, current_user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    if data.organization_id:
        result = await db.execute(select(Organization).where(Organization.id == data.organization_id))
        if not result.scalar_one_or_none():
            raise HTTPException(status_code=404, detail="Organization not found")
    facility = Facility(
        id=str(uuid4()),
        user_id=current_user.id,
        name=data.name,
        type=data.type,
        address=data.address or "",
        city=data.city or "",
        state=data.state or "",
        primary_discom=data.primary_discom or "unknown",
        organization_id=data.organization_id,
        industry_id=data.industry_id,
    )
    db.add(facility)
    await db.commit()
    await db.refresh(facility)
    return _resp(facility)

@router.get("/{facility_id}", response_model=FacilityResponse)
async def get_facility(facility_id: str, current_user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Facility).where(Facility.id == facility_id, Facility.user_id == current_user.id))
    facility = result.scalar_one_or_none()
    if not facility:
        raise HTTPException(status_code=404, detail="Facility not found")
    return _resp(facility)

@router.put("/{facility_id}", response_model=FacilityResponse)
async def update_facility(facility_id: str, data: FacilityUpdate, current_user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Facility).where(Facility.id == facility_id, Facility.user_id == current_user.id))
    facility = result.scalar_one_or_none()
    if not facility:
        raise HTTPException(status_code=404, detail="Facility not found")
    if data.name is not None: facility.name = data.name
    if data.address is not None: facility.address = data.address
    if data.city is not None: facility.city = data.city
    if data.state is not None: facility.state = data.state
    if data.organization_id is not None: facility.organization_id = data.organization_id
    if data.industry_id is not None: facility.industry_id = data.industry_id
    await db.commit()
    await db.refresh(facility)
    return _resp(facility)

@router.delete("/{facility_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_facility(facility_id: str, current_user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Facility).where(Facility.id == facility_id, Facility.user_id == current_user.id))
    facility = result.scalar_one_or_none()
    if not facility:
        raise HTTPException(status_code=404, detail="Facility not found")
    await db.delete(facility)
    await db.commit()
