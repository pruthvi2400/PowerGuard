"""
Outages Router - Stage 5
========================
Outage report CRUD endpoints
"""

from typing import Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.database import get_db
from app.models.core import OutageReport, ElectricityConnection, Facility, ProductionLine, User
from app.schemas import (
    OutageReportCreate,
    OutageReportUpdate,
    OutageReportResponse,
    PaginatedResponse,
    PaginationParams
)
from app.api.dependencies import get_current_active_user, get_pagination

router = APIRouter()


@router.get("", response_model=PaginatedResponse[OutageReportResponse])
async def list_outages(
    pagination: PaginationParams = Depends(get_pagination),
    connection_id: Optional[str] = Query(None),
    facility_id: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List outage reports for the current user."""
    query = select(OutageReport).where(OutageReport.user_id == current_user.id)
    
    if connection_id:
        query = query.where(OutageReport.connection_id == connection_id)
    if facility_id:
        query = query.where(OutageReport.facility_id == facility_id)
    if status_filter:
        query = query.where(OutageReport.status == status_filter)
    if start_date:
        query = query.where(OutageReport.start_time >= start_date)
    if end_date:
        query = query.where(OutageReport.start_time <= end_date)
    
    # Get total count
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    # Apply pagination
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(OutageReport.start_time.desc())
    
    result = await db.execute(query)
    outages = result.scalars().all()
    
    return PaginatedResponse(
        items=[OutageReportResponse.model_validate(o) for o in outages],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


@router.post("", response_model=OutageReportResponse, status_code=status.HTTP_201_CREATED)
async def create_outage(
    outage_data: OutageReportCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new outage report."""
    # Verify connection ownership
    result = await db.execute(
        select(ElectricityConnection).where(
            ElectricityConnection.id == outage_data.connection_id,
            ElectricityConnection.user_id == current_user.id
        )
    )
    connection = result.scalar_one_or_none()
    if not connection:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Connection not found or not owned by user"
        )
    
    # Verify facility ownership if provided
    if outage_data.facility_id:
        result = await db.execute(
            select(Facility).where(
                Facility.id == outage_data.facility_id,
                Facility.user_id == current_user.id
            )
        )
        facility = result.scalar_one_or_none()
        if not facility:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Facility not found or not owned by user"
            )
    
    # Verify production line ownership if provided
    if outage_data.production_line_id:
        result = await db.execute(
            select(ProductionLine).join(Facility).where(
                ProductionLine.id == outage_data.production_line_id,
                Facility.user_id == current_user.id
            )
        )
        line = result.scalar_one_or_none()
        if not line:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Production line not found or not owned by user"
            )
    
    # Calculate duration if end_time provided
    duration_minutes = outage_data.duration_minutes
    if outage_data.end_time and not duration_minutes:
        delta = outage_data.end_time - outage_data.start_time
        duration_minutes = int(delta.total_seconds() / 60)
    
    outage = OutageReport(
        id=f"out-{outage_data.connection_id}-{int(datetime.now().timestamp())}",
        user_id=current_user.id,
        connection_id=outage_data.connection_id,
        facility_id=outage_data.facility_id,
        production_line_id=outage_data.production_line_id,
        outage_type=outage_data.outage_type,
        start_time=outage_data.start_time,
        restoration_time=outage_data.end_time,
        duration_minutes=duration_minutes,
        description=outage_data.description or "",
        status="reported",
        latitude=0.0,
        longitude=0.0,
        estimated_restoration_time=None,
    )
    
    db.add(outage)
    await db.commit()
    await db.refresh(outage)
    
    return OutageReportResponse.model_validate(outage)


@router.get("/{outage_id}", response_model=OutageReportResponse)
async def get_outage(
    outage_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get a specific outage report."""
    result = await db.execute(
        select(OutageReport).where(
            OutageReport.id == outage_id,
            OutageReport.user_id == current_user.id
        )
    )
    outage = result.scalar_one_or_none()
    
    if not outage:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Outage report not found"
        )
    
    return OutageReportResponse.model_validate(outage)


@router.put("/{outage_id}", response_model=OutageReportResponse)
async def update_outage(
    outage_id: str,
    outage_data: OutageReportUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Update an outage report."""
    result = await db.execute(
        select(OutageReport).where(
            OutageReport.id == outage_id,
            OutageReport.user_id == current_user.id
        )
    )
    outage = result.scalar_one_or_none()
    
    if not outage:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Outage report not found"
        )
    
    # Update fields (schema end_time maps to ORM restoration_time)
    update_data = outage_data.model_dump(exclude_unset=True)
    if "end_time" in update_data:
        update_data["restoration_time"] = update_data.pop("end_time")
    for field, value in update_data.items():
        if hasattr(outage, field):
            setattr(outage, field, value)
    
    # Recalculate duration if times changed
    if outage.restoration_time and outage.start_time and not outage_data.duration_minutes:
        delta = outage.restoration_time - outage.start_time
        outage.duration_minutes = int(delta.total_seconds() / 60)
    
    await db.commit()
    await db.refresh(outage)
    
    return OutageReportResponse.model_validate(outage)


@router.post("/{outage_id}/restore", response_model=OutageReportResponse)
async def restore_outage(
    outage_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Mark an outage as restored."""
    result = await db.execute(
        select(OutageReport).where(
            OutageReport.id == outage_id,
            OutageReport.user_id == current_user.id
        )
    )
    outage = result.scalar_one_or_none()
    
    if not outage:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Outage report not found"
        )
    
    now = datetime.now()
    outage.restoration_time = now
    outage.status = "restored"
    outage.restoration_verified_by = current_user.name
    
    if outage.start_time:
        delta = now - outage.start_time
        outage.duration_minutes = int(delta.total_seconds() / 60)
    
    await db.commit()
    await db.refresh(outage)
    
    return OutageReportResponse.model_validate(outage)