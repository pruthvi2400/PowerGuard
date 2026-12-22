from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import uuid4

from app.core.database import get_db
from app.models.core import Organization, User
from app.schemas import OrganizationCreate, OrganizationUpdate, OrganizationResponse
from app.api.dependencies import get_current_active_user

router = APIRouter()

def _org_resp(o):
    return OrganizationResponse.model_validate(o)

@router.get("", response_model=list[OrganizationResponse])
async def list_organizations(current_user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Organization))
    return [_org_resp(o) for o in result.scalars().all()]

@router.post("", response_model=OrganizationResponse, status_code=status.HTTP_201_CREATED)
async def create_organization(data: OrganizationCreate, current_user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    org = Organization(id=str(uuid4()), name=data.name, code=data.code, city=data.city, state=data.state, email=data.contact_email, industry_category=data.industry_type)
    db.add(org)
    await db.commit()
    await db.refresh(org)
    return _org_resp(org)

@router.get("/{org_id}", response_model=OrganizationResponse)
async def get_organization(org_id: str, current_user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Organization).where(Organization.id == org_id))
    org = result.scalar_one_or_none()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    return _org_resp(org)

@router.put("/{org_id}", response_model=OrganizationResponse)
async def update_organization(org_id: str, data: OrganizationUpdate, current_user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Organization).where(Organization.id == org_id))
    org = result.scalar_one_or_none()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    if data.name is not None: org.name = data.name
    if data.city is not None: org.city = data.city
    if data.state is not None: org.state = data.state
    if data.contact_email is not None: org.email = data.contact_email
    if data.industry_type is not None: org.industry_category = data.industry_type
    await db.commit()
    await db.refresh(org)
    return _org_resp(org)

@router.delete("/{org_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_organization(org_id: str, current_user: User = Depends(get_current_active_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Organization).where(Organization.id == org_id))
    org = result.scalar_one_or_none()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    await db.delete(org)
    await db.commit()
