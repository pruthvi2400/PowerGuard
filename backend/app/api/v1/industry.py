"""
Industry Router - Stage 5
=========================
Industry profile and configuration endpoints
"""

from typing import Optional
import uuid
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.database import get_db
from app.engines import IndustryImpactEngine
from app.models.industry import (
    IndustryProfile, IndustryBranch, CostConfiguration,
    DynamicIndustryOutageData, ComprehensiveOutageImpact, EquipmentSpec, IndustryRiskFactor
)
from app.models.core import User, Facility, OutageReport
from app.schemas import (
    IndustryProfileCreate, IndustryProfileUpdate, IndustryProfileResponse,
    IndustryBranchResponse,
    CostConfigurationResponse,
    DynamicIndustryOutageDataCreate, DynamicIndustryOutageDataResponse,
    ComprehensiveOutageImpactCreate, ComprehensiveOutageImpactResponse,
    CalculateImpactRequest, CalculateImpactResponse,
    PaginatedResponse, PaginationParams
)
from app.api.dependencies import get_current_active_user, get_pagination

router = APIRouter()


@router.get("/profiles", response_model=PaginatedResponse[IndustryProfileResponse])
async def list_industry_profiles(
    pagination: PaginationParams = Depends(get_pagination),
    is_active: Optional[bool] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List all industry profiles."""
    query = select(IndustryProfile)
    
    if is_active is not None:
        query = query.where(IndustryProfile.is_active == is_active)
    
    # Get total count
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    # Apply pagination
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(IndustryProfile.name)
    
    result = await db.execute(query)
    profiles = result.scalars().all()
    
    return PaginatedResponse(
        items=[IndustryProfileResponse.model_validate(p) for p in profiles],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


@router.get("/profiles/{profile_id}", response_model=IndustryProfileResponse)
async def get_industry_profile(
    profile_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get a specific industry profile."""
    result = await db.execute(
        select(IndustryProfile).where(IndustryProfile.id == profile_id)
    )
    profile = result.scalar_one_or_none()
    
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Industry profile not found"
        )
    
    return IndustryProfileResponse.model_validate(profile)


@router.post("/profiles", response_model=IndustryProfileResponse, status_code=status.HTTP_201_CREATED)
async def create_industry_profile(
    profile_data: IndustryProfileCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new industry profile (admin only)."""
    # Check if profile already exists
    result = await db.execute(
        select(IndustryProfile).where(IndustryProfile.id == profile_data.id)
    )
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Industry profile with this ID already exists"
        )

    # ORM columns: id, name, code, category, description, critical_equipment,
    # dependencies, risk_factors, equipment_specs (+ timestamps). is_active is
    # stored as is_custom; fields without an ORM column (display_order,
    # typical_*, cost_per_hour_downtime, backup_power_requirements,
    # regulatory_requirements) are accepted for forward-compat only.
    profile = IndustryProfile(
        id=profile_data.id,
        name=profile_data.name,
        code=profile_data.code or f"prof-{uuid.uuid4().hex[:8]}",
        description=profile_data.description or "",
        icon_name="",
        category="heavy_manufacturing",
        is_custom=profile_data.is_active,
        critical_equipment=profile_data.critical_equipment or [],
        dependencies=profile_data.key_dependencies or [],
        risk_factors=profile_data.risk_factors or [],
        equipment_specs=profile_data.equipment_specs or [],
        restart_requirements="",
        cleaning_requirements="",
        scrap_risk="low",
        spoilage_risk="low",
        equipment_damage_risk="low",
        typical_insurance_exposures=[],
        recommended_evidence=[],
        default_downtime_cost_per_hour=float(profile_data.cost_per_hour_downtime or 0),
        default_restart_hours=float(profile_data.typical_outage_duration_hours or 0),
        default_scrap_rate_percent=float(profile_data.typical_outage_frequency_per_year or 0),
    )
    
    db.add(profile)
    await db.commit()
    await db.refresh(profile)
    
    return IndustryProfileResponse.model_validate(profile)


@router.put("/profiles/{profile_id}", response_model=IndustryProfileResponse)
async def update_industry_profile(
    profile_id: str,
    profile_data: IndustryProfileUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Update an industry profile (admin only)."""
    result = await db.execute(
        select(IndustryProfile).where(IndustryProfile.id == profile_id)
    )
    profile = result.scalar_one_or_none()
    
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Industry profile not found"
        )
    
    update_data = profile_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if hasattr(profile, field):
            setattr(profile, field, value)
    
    await db.commit()
    await db.refresh(profile)
    
    return IndustryProfileResponse.model_validate(profile)


@router.get("/branches", response_model=PaginatedResponse[IndustryBranchResponse])
async def list_industry_branches(
    pagination: PaginationParams = Depends(get_pagination),
    industry_id: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List industry branches."""
    query = select(IndustryBranch)
    
    if industry_id:
        query = query.where(IndustryBranch.industry_id == industry_id)
    if is_active is not None:
        query = query.where(IndustryBranch.is_active == is_active)
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(IndustryBranch.display_order, IndustryBranch.name)
    
    result = await db.execute(query)
    branches = result.scalars().all()
    
    return PaginatedResponse(
        items=[IndustryBranchResponse.model_validate(b) for b in branches],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


@router.get("/cost-config", response_model=PaginatedResponse[CostConfigurationResponse])
async def get_cost_config(
    pagination: PaginationParams = Depends(get_pagination),
    industry_id: Optional[str] = Query(None),
    section: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get cost configuration items."""
    query = select(CostConfiguration)
    
    if industry_id:
        query = query.where(CostConfiguration.industry_id == industry_id)
    if section:
        query = query.where(CostConfiguration.section == section)
    if is_active is not None:
        query = query.where(CostConfiguration.is_active == is_active)
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(CostConfiguration.section, CostConfiguration.field_name)
    
    result = await db.execute(query)
    configs = result.scalars().all()
    
    return PaginatedResponse(
        items=[CostConfigurationResponse.model_validate(c) for c in configs],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


# Dynamic Industry Outage Data endpoints
@router.post("/outage-data", response_model=DynamicIndustryOutageDataResponse, status_code=status.HTTP_201_CREATED)
async def create_dynamic_outage_data(
    data: DynamicIndustryOutageDataCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create dynamic industry outage data for an outage report."""
    # Verify outage ownership
    from app.models.core import OutageReport
    result = await db.execute(
        select(OutageReport).where(
            OutageReport.id == data.outage_report_id,
            OutageReport.user_id == current_user.id
        )
    )
    outage = result.scalar_one_or_none()
    if not outage:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Outage report not found or not owned by user"
        )
    
    # Check if already exists
    result = await db.execute(
        select(DynamicIndustryOutageData).where(
            DynamicIndustryOutageData.outage_id == data.outage_report_id
        )
    )
    existing = result.scalar_one_or_none()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Dynamic outage data already exists for this outage"
        )

    # ORM columns: id, outage_report_id, industry_id, custom_details (+ many
    # nullable sector-specific columns). The request schema carries all sector
    # fields; store them verbatim in custom_details so nothing is lost and no
    # ORM columns are invented.
    sector_fields = data.model_dump(exclude={"outage_report_id", "industry_id", "id"})
    outage_data = DynamicIndustryOutageData(
        id=str(uuid.uuid4()),
        outage_id=data.outage_report_id,
        industry_id=data.industry_id,
        custom_details=sector_fields or None,
    )
    
    db.add(outage_data)
    await db.commit()
    await db.refresh(outage_data)
    
    return DynamicIndustryOutageDataResponse.model_validate(outage_data)


@router.get("/outage-data/{outage_id}", response_model=DynamicIndustryOutageDataResponse)
async def get_dynamic_outage_data(
    outage_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get dynamic industry outage data for an outage report."""
    # Verify outage ownership
    from app.models.core import OutageReport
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
            detail="Outage report not found or not owned by user"
        )
    
    result = await db.execute(
        select(DynamicIndustryOutageData).where(
            DynamicIndustryOutageData.outage_id == outage_id
        )
    )
    data = result.scalar_one_or_none()
    
    if not data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dynamic outage data not found"
        )
    
    return DynamicIndustryOutageDataResponse.model_validate(data)


# Comprehensive Outage Impact endpoints
@router.post("/impact", response_model=ComprehensiveOutageImpactResponse, status_code=status.HTTP_201_CREATED)
async def create_comprehensive_impact(
    impact_data: ComprehensiveOutageImpactCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create comprehensive outage impact assessment."""
    # Verify outage ownership
    from app.models.core import OutageReport
    result = await db.execute(
        select(OutageReport).where(
            OutageReport.id == impact_data.outage_report_id,
            OutageReport.user_id == current_user.id
        )
    )
    outage = result.scalar_one_or_none()
    if not outage:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Outage report not found or not owned by user"
        )
    
    impact = ComprehensiveOutageImpact(
        id=str(uuid.uuid4()),
        outage_id=impact_data.outage_report_id,
        facility_id="",
        industry_id=impact_data.industry_id,
        duration_hours=0.0,
        production_loss_inr=float(impact_data.production_loss),
        material_loss_inr=float(impact_data.raw_material_loss),
        scrap_loss_inr=float(impact_data.scrap_cost),
        spoilage_loss_inr=float(impact_data.product_spoilage),
        equipment_damage_inr=float(impact_data.equipment_damage),
        repair_cost_inr=float(impact_data.rework_cost),
        labour_cost_inr=float(impact_data.labor_cost),
        restart_cost_inr=float(impact_data.expediting_cost),
        cleaning_cost_inr=0.0,
        energy_cost_inr=0.0,
        generator_cost_inr=0.0,
        emergency_cost_inr=float(impact_data.penalty_charges),
        transportation_cost_inr=0.0,
        overtime_inr=float(impact_data.overtime_cost),
        delayed_revenue_inr=0.0,
        contribution_margin_impact_inr=0.0,
        estimated_total_economic_impact_inr=float(
            (impact_data.total_direct_loss or 0) + (impact_data.total_indirect_loss or 0)
        ),
    potentially_eligible_insurance_loss_inr=0.0,
    calculation_log=impact_data.calculation_log or [],
    )
    
    db.add(impact)
    await db.commit()
    await db.refresh(impact)
    
    return ComprehensiveOutageImpactResponse.model_validate(impact)


@router.get("/impact/{outage_id}", response_model=ComprehensiveOutageImpactResponse)
async def get_comprehensive_impact(
    outage_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get comprehensive outage impact for an outage report."""
    # Verify outage ownership
    from app.models.core import OutageReport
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
            detail="Outage report not found or not owned by user"
        )
    
    result = await db.execute(
        select(ComprehensiveOutageImpact).where(
            ComprehensiveOutageImpact.outage_id == outage_id
        )
    )
    impact = result.scalar_one_or_none()
    
    if not impact:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comprehensive impact assessment not found"
        )
    
    return ComprehensiveOutageImpactResponse.model_validate(impact)


# Industry Impact Calculation endpoint
@router.post("/calculate", response_model=CalculateImpactResponse, status_code=status.HTTP_201_CREATED)
async def calculate_industry_impact(
    request: CalculateImpactRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Calculate comprehensive industry outage impact using the impact engine."""
    # Verify outage ownership
    result = await db.execute(
        select(OutageReport).where(
            OutageReport.id == request.outage_report_id,
            OutageReport.user_id == current_user.id
        )
    )
    outage = result.scalar_one_or_none()
    if not outage:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Outage report not found or not owned by user"
        )

    # Calculate using the engine
    calc_result = IndustryImpactEngine.calculate(
        outage_id=request.outage_report_id,
        industry_id=request.industry_id,
        duration_minutes=request.duration_minutes,
        facility_id=request.facility_id,
        units_per_hour=request.units_per_hour,
        unit_price=request.unit_price,
        margin_percent=request.margin_percent,
        hourly_worker_cost=request.hourly_worker_cost,
        generator_burn_rate=request.generator_burn_rate,
        restart_base_cost=request.restart_base_cost,
        dynamic_inputs=request.dynamic_inputs,
    )

    # Save to database if requested
    if request.save_to_db:
        impact = ComprehensiveOutageImpact(
            id=calc_result["id"],
            outage_id=calc_result["outage_id"],
            facility_id=calc_result["facility_id"],
            industry_id=calc_result["industry_id"],
            duration_hours=calc_result["duration_hours"],
            production_loss_inr=calc_result["production_loss_inr"],
            material_loss_inr=calc_result["material_loss_inr"],
            scrap_loss_inr=calc_result["scrap_loss_inr"],
            spoilage_loss_inr=calc_result["spoilage_loss_inr"],
            equipment_damage_inr=calc_result["equipment_damage_inr"],
            repair_cost_inr=calc_result["repair_cost_inr"],
            labour_cost_inr=calc_result["labour_cost_inr"],
            restart_cost_inr=calc_result["restart_cost_inr"],
            cleaning_cost_inr=calc_result["cleaning_cost_inr"],
            energy_cost_inr=calc_result["energy_cost_inr"],
            generator_cost_inr=calc_result["generator_cost_inr"],
            emergency_cost_inr=calc_result["emergency_cost_inr"],
            transportation_cost_inr=calc_result["transportation_cost_inr"],
            overtime_inr=calc_result["overtime_inr"],
            delayed_revenue_inr=calc_result["delayed_revenue_inr"],
            contribution_margin_impact_inr=calc_result["contribution_margin_impact_inr"],
            estimated_total_economic_impact_inr=calc_result["estimated_total_economic_impact_inr"],
            potentially_eligible_insurance_loss_inr=calc_result["potentially_eligible_insurance_loss_inr"],
            calculation_log=calc_result["calculation_log"],
        )
        db.add(impact)
        await db.commit()
        await db.refresh(impact)

    return CalculateImpactResponse.model_validate(calc_result)