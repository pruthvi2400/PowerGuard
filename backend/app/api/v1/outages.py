"""
Outages Router - Stage 5
========================
Outage report CRUD endpoints
"""

from typing import Optional
from datetime import datetime, timezone
from uuid import uuid4
from fastapi import APIRouter, Depends, HTTPException, status, Query, Response
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.database import get_db
from app.models.core import OutageReport, ElectricityConnection, Facility, ProductionLine, User
from app.models.core import OutageLossInputs
from app.schemas.core import AssessmentTerms, BaseSchema, LossInputs, LossEstimate
from app.schemas import (
    OutageReportCreate,
    OutageReportUpdate,
    OutageReportResponse,
    PaginatedResponse,
    PaginationParams
)
from app.api.dependencies import get_current_active_user, get_pagination

from app.services.recommendations import Recommendations, build_actions, rank_locally, similar_losses

from app.services.outage_assistant import Question, answer, classify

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
    query = query.order_by(OutageReport.start_time.desc(), OutageReport.id)
    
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
    
    # Keep browser timestamps in UTC even on SQLite, which discards offsets.
    for field in ("start_time", "end_time"):
        value = getattr(outage_data, field)
        if value:
            setattr(outage_data, field, value.astimezone(timezone.utc) if value.tzinfo
                    else value.replace(tzinfo=timezone.utc))
    if outage_data.end_time and outage_data.end_time < outage_data.start_time:
        raise HTTPException(status_code=422, detail="Restoration cannot precede the outage")

    # Calculate duration if end_time provided
    duration_minutes = outage_data.duration_minutes
    if outage_data.end_time and not duration_minutes:
        delta = outage_data.end_time - outage_data.start_time
        duration_minutes = int(delta.total_seconds() / 60)
    
    outage = OutageReport(
        id=str(uuid4()),
        user_id=current_user.id,
        connection_id=outage_data.connection_id,
        facility_id=outage_data.facility_id,
        production_line_id=outage_data.production_line_id,
        outage_type=outage_data.outage_type,
        start_time=outage_data.start_time,
        restoration_time=outage_data.end_time,
        duration_minutes=duration_minutes,
        description=outage_data.description or "",
        status="restored" if outage_data.end_time else "reported",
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
    
    if outage.restoration_time is not None:
        return OutageReportResponse.model_validate(outage)

    # SQLite returns naive timestamps, while PostgreSQL keeps the UTC offset.
    now = datetime.now(timezone.utc)
    if outage.start_time.tzinfo is None:
        now = now.replace(tzinfo=None)
    if now < outage.start_time:
        raise HTTPException(status_code=422, detail="Restoration cannot precede the outage")
    outage.restoration_time = now
    outage.status = "restored"
    outage.restoration_verified_by = current_user.name
    
    if outage.start_time:
        delta = now - outage.start_time
        outage.duration_minutes = int(delta.total_seconds() / 60)
    
    await db.commit()
    await db.refresh(outage)
    
    return OutageReportResponse.model_validate(outage)

@router.put("/{outage_id}/loss-estimate", response_model=LossEstimate)
async def save_loss_estimate(
    outage_id: str,
    inputs: LossInputs,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    outage = await _locked_restored_outage(db, current_user, outage_id)
    if outage.loss_inputs is None:
        outage.loss_inputs = OutageLossInputs(outage_id=outage.id, inputs={})
    return await _save_inputs(db, outage, inputs.model_dump(mode="json"))


@router.put("/{outage_id}/insurance-assessment", response_model=LossEstimate)
async def assess_insurance(
    outage_id: str,
    terms: AssessmentTerms,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    outage = await _locked_restored_outage(db, current_user, outage_id)
    if outage.loss_inputs is None:
        raise HTTPException(status_code=409, detail="Save a loss estimate first.")
    return await _save_inputs(db, outage, {"insurance_terms": terms.model_dump(mode="json")})


async def _locked_restored_outage(db: AsyncSession, current_user: User, outage_id: str):
    outage = await db.scalar(select(OutageReport).where(
        OutageReport.id == outage_id, OutageReport.user_id == current_user.id
    ).with_for_update())
    if outage is None:
        raise HTTPException(status_code=404, detail="Outage report not found")
    minutes = outage.duration_minutes
    if not outage.restoration_time or minutes is None or minutes < 0:
        raise HTTPException(status_code=409, detail="Restore the outage before estimating loss.")
    return outage


async def _save_inputs(db: AsyncSession, outage: OutageReport, changes: dict):
    # Replace the JSON object so SQLAlchemy detects changes to either group of inputs.
    values = {**outage.loss_inputs.inputs, **changes}
    estimate = LossEstimate.from_saved(values, outage.duration_minutes, outage.start_time)
    outage.loss_inputs.inputs = values
    await db.commit()
    return estimate


@router.get("/{outage_id}/recommendations", response_model=Recommendations)
async def recommend_actions(
    outage_id: str,
    local_model: bool = False,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    report = await db.scalar(select(OutageReport).where(
        OutageReport.id == outage_id, OutageReport.user_id == current_user.id
    ))
    if report is None:
        raise HTTPException(status_code=404, detail="Outage report not found")
    neighbours = await similar_losses(db, report)
    actions = build_actions(OutageReportResponse.model_validate(report), neighbours)
    result = Recommendations(actions=actions, comparable_count=len(neighbours))
    if local_model and len(actions) > 1:
        ranked = await rank_locally(actions)
        result.ranking = "local_model" if ranked else "fallback"
        if ranked:
            result.actions = ranked
    return result


@router.post("/{outage_id}/assistant")
async def ask_assistant(
    outage_id: str, body: Question, response: Response,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    report = await db.scalar(select(OutageReport).where(
        OutageReport.id == outage_id, OutageReport.user_id == current_user.id
    ))
    if report is None:
        raise HTTPException(status_code=404, detail="Outage report not found")
    topic, source = await classify(body.question)
    data = OutageReportResponse.model_validate(report)
    actions = build_actions(data, await similar_losses(db, report)) if topic == "actions" else []
    response.headers["Cache-Control"] = "private, no-store"
    return {"topic": topic, "source": source, "answer": answer(topic, data, actions)}


class OutageExport(BaseSchema):
    generated_at: datetime
    provider: str
    consumer_number: str
    outage: OutageReportResponse
    recommendations: Recommendations


@router.get("/{outage_id}/report", response_model=OutageExport)
async def export_report(
    outage_id: str,
    response: Response,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    row = (await db.execute(
        select(OutageReport, ElectricityConnection)
        .join(ElectricityConnection, ElectricityConnection.id == OutageReport.connection_id)
        .where(
            OutageReport.id == outage_id,
            OutageReport.user_id == current_user.id,
            ElectricityConnection.user_id == current_user.id,
        )
    )).one_or_none()
    if row is None:
        raise HTTPException(status_code=404, detail="Outage report not found")
    outage, connection = row
    report = OutageReportResponse.model_validate(outage)
    neighbours = await similar_losses(db, outage)
    response.headers["Cache-Control"] = "private, no-store"
    return OutageExport(
        generated_at=datetime.now(timezone.utc),
        provider=connection.discom,
        consumer_number=connection.consumer_number,
        outage=report,
        recommendations=Recommendations(
            actions=build_actions(report, neighbours), comparable_count=len(neighbours)
        ),
    )
