"""
Connections Router - Stage 5
============================
Electricity connection CRUD endpoints
"""

from typing import Optional
import uuid
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.database import get_db
from app.models.core import ElectricityConnection, User, Facility
from app.schemas import (
    ElectricityConnectionCreate,
    ElectricityConnectionUpdate,
    ElectricityConnectionResponse,
    PaginatedResponse,
    PaginationParams
)
from app.api.dependencies import get_current_active_user, get_pagination

router = APIRouter()


@router.get("", response_model=PaginatedResponse[ElectricityConnectionResponse])
async def list_connections(
    pagination: PaginationParams = Depends(get_pagination),
    facility_id: Optional[str] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List electricity connections for the current user."""
    query = select(ElectricityConnection).where(ElectricityConnection.user_id == current_user.id)
    
    if facility_id:
        query = query.where(ElectricityConnection.facility_id == facility_id)
    
    # Get total count
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    # Apply pagination
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(ElectricityConnection.created_at.desc(), ElectricityConnection.id)
    
    result = await db.execute(query)
    connections = result.scalars().all()
    
    return PaginatedResponse(
        items=[ElectricityConnectionResponse.model_validate(c) for c in connections],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


@router.post("", response_model=ElectricityConnectionResponse, status_code=status.HTTP_201_CREATED)
async def create_connection(
    connection_data: ElectricityConnectionCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new electricity connection."""
    # Verify facility ownership if provided
    if connection_data.facility_id:
        result = await db.execute(
            select(Facility).where(
                Facility.id == connection_data.facility_id,
                Facility.user_id == current_user.id
            )
        )
        facility = result.scalar_one_or_none()
        if not facility:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Facility not found or not owned by user"
            )
    
    connection = ElectricityConnection(
        id=str(uuid.uuid4()),
        user_id=current_user.id,
        facility_id=connection_data.facility_id,
        consumer_name=connection_data.consumer_name or current_user.name,
        consumer_number=connection_data.consumer_number,
        meter_number=connection_data.meter_number or "UNKNOWN",
        discom=connection_data.discom,
        state=connection_data.state,
        district=connection_data.district,
        city=connection_data.city,
        area=connection_data.area,
        address=connection_data.address,
        connection_type=connection_data.connection_type,
        tariff_category=connection_data.tariff_category or "HT-Industrial",
        sanctioned_load_kw=float(connection_data.sanctioned_load_kw) if connection_data.sanctioned_load_kw else None,
        contract_demand_kva=float(connection_data.contract_demand_kva) if connection_data.contract_demand_kva else None,
        status=connection_data.status or "active",
        substation_id=connection_data.substation_id,
        feeder_id=connection_data.feeder_id,
    )
    
    db.add(connection)
    await db.commit()
    await db.refresh(connection)
    
    return ElectricityConnectionResponse.model_validate(connection)


@router.get("/{connection_id}", response_model=ElectricityConnectionResponse)
async def get_connection(
    connection_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get a specific electricity connection."""
    result = await db.execute(
        select(ElectricityConnection).where(
            ElectricityConnection.id == connection_id,
            ElectricityConnection.user_id == current_user.id
        )
    )
    connection = result.scalar_one_or_none()
    
    if not connection:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Connection not found"
        )
    
    return ElectricityConnectionResponse.model_validate(connection)


@router.put("/{connection_id}", response_model=ElectricityConnectionResponse)
async def update_connection(
    connection_id: str,
    connection_data: ElectricityConnectionUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Update an electricity connection."""
    result = await db.execute(
        select(ElectricityConnection).where(
            ElectricityConnection.id == connection_id,
            ElectricityConnection.user_id == current_user.id
        )
    )
    connection = result.scalar_one_or_none()
    
    if not connection:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Connection not found"
        )
    
    # Verify facility ownership if changing
    if connection_data.facility_id is not None:
        if connection_data.facility_id:
            result = await db.execute(
                select(Facility).where(
                    Facility.id == connection_data.facility_id,
                    Facility.user_id == current_user.id
                )
            )
            facility = result.scalar_one_or_none()
            if not facility:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Facility not found or not owned by user"
                )
        connection.facility_id = connection_data.facility_id
    
    # Update fields
    update_data = connection_data.model_dump(exclude_unset=True, exclude={"facility_id"})
    for field, value in update_data.items():
        if hasattr(connection, field):
            setattr(connection, field, value)
    
    await db.commit()
    await db.refresh(connection)
    
    return ElectricityConnectionResponse.model_validate(connection)


@router.delete("/{connection_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_connection(
    connection_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Delete an electricity connection."""
    result = await db.execute(
        select(ElectricityConnection).where(
            ElectricityConnection.id == connection_id,
            ElectricityConnection.user_id == current_user.id
        )
    )
    connection = result.scalar_one_or_none()
    
    if not connection:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Connection not found"
        )
    
    await db.delete(connection)
    await db.commit()