"""
Resilience Router - Stage 5
===========================
Resilience assessment, what-if scenarios, digital twin, and related endpoints
"""

import uuid
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.database import get_db
from app.engines import ResilienceEngine
from app.models.resilience import (
    ResilienceAssessment, WhatIfScenario, DigitalTwinSimulation,
    BackupOptimization, CarbonEnvironmentalImpact,
    PowerQualityReading, PowerQualityIndices,
    OutageSeverityBreakdown, IncidentTimelineEvent, RootCauseSignal,
    EquipmentHealthProfile, SparePartItem, VendorRiskScorecard
)
from app.models.core import User, Facility
from app.schemas import (
    ResilienceAssessmentCreate, ResilienceAssessmentResponse,
    WhatIfScenarioCreate, WhatIfScenarioUpdate, WhatIfScenarioResponse,
    DigitalTwinSimulationCreate, DigitalTwinSimulationResponse,
    BackupOptimizationCreate, BackupOptimizationResponse,
    CarbonEnvironmentalImpactCreate, CarbonEnvironmentalImpactResponse,
    PowerQualityReadingCreate, PowerQualityReadingResponse,
    OutageSeverityBreakdownCreate, OutageSeverityBreakdownResponse,
    IncidentTimelineEventCreate, IncidentTimelineEventResponse,
    RootCauseSignalCreate, RootCauseSignalResponse,
    EquipmentHealthProfileCreate, EquipmentHealthProfileResponse,
    SparePartItemCreate, SparePartItemResponse,
    VendorRiskScorecardCreate, VendorRiskScorecardResponse,
    ResilienceMetricsCalculateRequest, ResilienceMetricsCalculateResponse,
    WhatIfCompareRequest, WhatIfCompareResponse,
    DigitalTwinSimulateRequest, DigitalTwinSimulateResponse,
    BackupOptimizeRequest, BackupOptimizeResponse,
    CarbonImpactCalculateRequest, CarbonImpactCalculateResponse,
    PaginatedResponse, PaginationParams
)
from app.api.dependencies import get_current_active_user, get_pagination

router = APIRouter()


# Resilience Assessment endpoints
@router.get("/assess", response_model=PaginatedResponse[ResilienceAssessmentResponse])
async def list_resilience_assessments(
    pagination: PaginationParams = Depends(get_pagination),
    facility_id: Optional[str] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List resilience assessments for user's facilities."""
    # Get user's facility IDs
    facility_result = await db.execute(
        select(Facility.id).where(Facility.user_id == current_user.id)
    )
    facility_ids = [row[0] for row in facility_result.all()]
    
    if not facility_ids:
        return PaginatedResponse(items=[], total=0, page=1, page_size=pagination.page_size, total_pages=0)
    
    query = select(ResilienceAssessment).where(ResilienceAssessment.facility_id.in_(facility_ids))
    
    if facility_id:
        query = query.where(ResilienceAssessment.facility_id == facility_id)
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(ResilienceAssessment.last_assessed_at.desc())
    
    result = await db.execute(query)
    assessments = result.scalars().all()
    
    return PaginatedResponse(
        items=[ResilienceAssessmentResponse.model_validate(a) for a in assessments],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


@router.post("/assess", response_model=ResilienceAssessmentResponse, status_code=status.HTTP_201_CREATED)
async def create_resilience_assessment(
    assessment_data: ResilienceAssessmentCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new resilience assessment."""
    # Verify facility ownership
    result = await db.execute(
        select(Facility).where(
            Facility.id == assessment_data.facility_id,
            Facility.user_id == current_user.id
        )
    )
    facility = result.scalar_one_or_none()
    if not facility:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Facility not found or not owned by user"
        )
    
    pillars = assessment_data.pillar_scores or {}

    def pillar_int(*keys, default=0):
        for k in keys:
            if pillars.get(k) is not None:
                return int(round(float(pillars[k])))
        return int(round(float(default)))

    overall_float = float(assessment_data.overall_score)

    def to_str_list(items):
        out = []
        for it in items or []:
            if isinstance(it, dict):
                out.append(it.get("description") or it.get("action") or str(it))
            else:
                out.append(str(it))
        return out

    def json_safe(value):
        if isinstance(value, dict):
            return {k: json_safe(v) for k, v in value.items()}
        if isinstance(value, list):
            return [json_safe(v) for v in value]
        if hasattr(value, "isoformat") and not isinstance(value, str):
            return value.isoformat()
        from decimal import Decimal as _Decimal
        if isinstance(value, _Decimal):
            return float(value)
        return value

    assessment = ResilienceAssessment(
        id=str(uuid.uuid4()),
        facility_id=assessment_data.facility_id,
        user_id=current_user.id,
        overall_score=int(round(overall_float)),
        electrical_resilience=pillar_int("electrical", "electrical_resilience", default=overall_float),
        production_resilience=pillar_int("production", "operational", "production_resilience", default=overall_float),
        backup_power_readiness=pillar_int("backup_power", "backup", "backup_power_readiness", default=overall_float),
        equipment_resilience=pillar_int("equipment", "mechanical", "equipment_resilience", default=overall_float),
        power_quality_readiness=pillar_int("power_quality", "power_quality_readiness", default=overall_float),
        insurance_readiness=pillar_int("insurance", "insurance_readiness", default=overall_float),
        recovery_speed_readiness=pillar_int("recovery_speed", "recovery", "recovery_speed_readiness", default=overall_float),
        evidence_vault_readiness=pillar_int("evidence_vault", "evidence", "evidence_vault_readiness", default=overall_float),
        last_assessed_at=assessment_data.assessment_date,
        key_vulnerabilities=to_str_list(assessment_data.vulnerabilities),
        recommended_improvements=to_str_list(assessment_data.improvement_recommendations),
        input_params=json_safe({
            "connection_id": assessment_data.connection_id,
            "assessment_date": assessment_data.assessment_date,
            "overall_score": overall_float,
            "pillar_scores": pillars,
            "vulnerabilities": assessment_data.vulnerabilities,
            "improvement_recommendations": assessment_data.improvement_recommendations,
            "benchmark_comparison": assessment_data.benchmark_comparison,
            "assessor_name": assessment_data.assessor_name,
            "notes": assessment_data.notes,
            "facility_id": assessment_data.facility_id,
        })
    )
    
    db.add(assessment)
    await db.commit()
    await db.refresh(assessment)
    
    return ResilienceAssessmentResponse.model_validate(assessment)


@router.get("/assess/{assessment_id}", response_model=ResilienceAssessmentResponse)
async def get_resilience_assessment(
    assessment_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get a specific resilience assessment."""
    # Verify facility ownership
    result = await db.execute(
        select(ResilienceAssessment)
        .join(Facility, ResilienceAssessment.facility_id == Facility.id)
        .where(
            ResilienceAssessment.id == assessment_id,
            Facility.user_id == current_user.id
        )
    )
    assessment = result.scalar_one_or_none()
    
    if not assessment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resilience assessment not found"
        )
    
    return ResilienceAssessmentResponse.model_validate(assessment)


# What-If Scenario endpoints
@router.post("/what-if", response_model=WhatIfScenarioResponse, status_code=status.HTTP_201_CREATED)
async def create_what_if_scenario(
    scenario_data: WhatIfScenarioCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new what-if scenario."""
    # Verify facility ownership
    result = await db.execute(
        select(Facility).where(
            Facility.id == scenario_data.facility_id,
            Facility.user_id == current_user.id
        )
    )
    facility = result.scalar_one_or_none()
    if not facility:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Facility not found or not owned by user"
        )
    
    params = scenario_data.parameters or {}
    duration_hours = float(params.get("durationHours") or params.get("duration_hours") or 0)
    cost_estimate = float(scenario_data.cost_estimate) if scenario_data.cost_estimate is not None else 0.0
    projected = scenario_data.projected_resilience_score or scenario_data.baseline_resilience_score or 0

    scenario = WhatIfScenario(
        id=str(uuid.uuid4()),
        scenario_id=f"sc-{uuid.uuid4().hex[:8]}",
        facility_id=scenario_data.facility_id,
        user_id=current_user.id,
        scenario_name=scenario_data.name,
        backup_type=scenario_data.scenario_type,
        duration_hours=duration_hours,
        downtime_hours=float(params.get("downtimeHours") or params.get("downtime_hours") or duration_hours),
        production_units_lost=int(params.get("productionUnitsLost") or 0),
        material_scrap_kg=int(params.get("materialScrapKg") or 0),
        labour_cost_inr=float(params.get("labourCostInr") or 0),
        fuel_or_energy_cost_inr=float(params.get("fuelOrEnergyCostInr") or 0),
        repair_risk_cost_inr=float(params.get("repairRiskCostInr") or 0),
        gross_economic_loss_inr=cost_estimate,
        net_economic_loss_inr=cost_estimate,
        potential_insurance_recovery_inr=float(params.get("potentialInsuranceRecoveryInr") or 0),
        resilience_score=int(round(float(projected))),
        carbon_emission_kg_co2=int(params.get("carbonEmissionKgCo2") or 0),
    )
    
    db.add(scenario)
    await db.commit()
    await db.refresh(scenario)
    
    return WhatIfScenarioResponse.model_validate(scenario)


@router.get("/what-if", response_model=PaginatedResponse[WhatIfScenarioResponse])
async def list_what_if_scenarios(
    pagination: PaginationParams = Depends(get_pagination),
    facility_id: Optional[str] = Query(None),
    scenario_type: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List what-if scenarios for user's facilities."""
    # Get user's facility IDs
    facility_result = await db.execute(
        select(Facility.id).where(Facility.user_id == current_user.id)
    )
    facility_ids = [row[0] for row in facility_result.all()]
    
    if not facility_ids:
        return PaginatedResponse(items=[], total=0, page=1, page_size=pagination.page_size, total_pages=0)
    
    query = select(WhatIfScenario).where(WhatIfScenario.facility_id.in_(facility_ids))
    
    if facility_id:
        query = query.where(WhatIfScenario.facility_id == facility_id)
    if scenario_type:
        query = query.where(WhatIfScenario.backup_type == scenario_type)
    # is_active is a legacy schema field with no ORM column; accepted for
    # backward compatibility and intentionally not filtered on.
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(WhatIfScenario.created_at.desc())
    
    result = await db.execute(query)
    scenarios = result.scalars().all()
    
    return PaginatedResponse(
        items=[WhatIfScenarioResponse.model_validate(s) for s in scenarios],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


@router.get("/what-if/{scenario_id}", response_model=WhatIfScenarioResponse)
async def get_what_if_scenario(
    scenario_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get a specific what-if scenario."""
    result = await db.execute(
        select(WhatIfScenario)
        .join(Facility, WhatIfScenario.facility_id == Facility.id)
        .where(
            WhatIfScenario.id == scenario_id,
            Facility.user_id == current_user.id
        )
    )
    scenario = result.scalar_one_or_none()
    
    if not scenario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="What-if scenario not found"
        )
    
    return WhatIfScenarioResponse.model_validate(scenario)


@router.put("/what-if/{scenario_id}", response_model=WhatIfScenarioResponse)
async def update_what_if_scenario(
    scenario_id: str,
    scenario_data: WhatIfScenarioUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Update a what-if scenario."""
    result = await db.execute(
        select(WhatIfScenario)
        .join(Facility, WhatIfScenario.facility_id == Facility.id)
        .where(
            WhatIfScenario.id == scenario_id,
            Facility.user_id == current_user.id
        )
    )
    scenario = result.scalar_one_or_none()
    
    if not scenario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="What-if scenario not found"
        )
    
    update_data = scenario_data.model_dump(exclude_unset=True)
    field_map = {
        "name": "scenario_name",
        "scenario_type": "backup_type",
    }
    params = update_data.pop("parameters", None) or {}
    for field, value in update_data.items():
        orm_field = field_map.get(field, field)
        if field == "cost_estimate" and value is not None:
            scenario.gross_economic_loss_inr = float(value)
            scenario.net_economic_loss_inr = float(value)
        elif field in ("baseline_resilience_score", "projected_resilience_score") and value is not None:
            scenario.resilience_score = int(round(float(value)))
        elif hasattr(scenario, orm_field):
            setattr(scenario, orm_field, value)
    if params.get("durationHours") is not None:
        scenario.duration_hours = float(params["durationHours"])
    if params.get("downtimeHours") is not None:
        scenario.downtime_hours = float(params["downtimeHours"])
    
    await db.commit()
    await db.refresh(scenario)
    
    return WhatIfScenarioResponse.model_validate(scenario)


# Digital Twin Simulation endpoints
@router.post("/digital-twin", response_model=DigitalTwinSimulationResponse, status_code=status.HTTP_201_CREATED)
async def create_digital_twin_simulation(
    sim_data: DigitalTwinSimulationCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new digital twin simulation."""
    # Verify facility ownership
    result = await db.execute(
        select(Facility).where(
            Facility.id == sim_data.facility_id,
            Facility.user_id == current_user.id
        )
    )
    facility = result.scalar_one_or_none()
    if not facility:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Facility not found or not owned by user"
        )

    # ORM columns: id, facility_id, user_id, line_id, nominal_units_per_hour,
    # active_machines, outage_duration_hours, backup_capacity_kva,
    # restart_purge_minutes, scrap_per_machine_kg, shift_hours,
    # operators_per_machine, selling_price_per_unit_inr,
    # variable_cost_per_unit_inr, actual_output_units, expected_nominal_units,
    # output_deficit_units, scrap_incurred_kg, labour_cost_inr,
    # net_margin_lost_inr, restart_recovery_minutes (+ timestamps). The request
    # schema carries result parameters; since this is a create-then-compute
    # stub, required numeric columns receive neutral defaults and no ORM
    # columns are invented.
    simulation = DigitalTwinSimulation(
        id=str(uuid.uuid4()),
        facility_id=sim_data.facility_id,
        user_id=current_user.id,
        line_id="",
        nominal_units_per_hour=0.0,
        active_machines=0,
        outage_duration_hours=0.0,
        backup_capacity_kva=0.0,
        restart_purge_minutes=0,
        scrap_per_machine_kg=0.0,
        shift_hours=0.0,
        operators_per_machine=0,
        selling_price_per_unit_inr=0.0,
        variable_cost_per_unit_inr=0.0,
        actual_output_units=0,
        expected_nominal_units=0,
        output_deficit_units=0,
        scrap_incurred_kg=0,
        labour_cost_inr=0.0,
        net_margin_lost_inr=0.0,
        restart_recovery_minutes=0,
    )
    
    db.add(simulation)
    await db.commit()
    await db.refresh(simulation)
    
    return DigitalTwinSimulationResponse.model_validate(simulation)


@router.get("/digital-twin", response_model=PaginatedResponse[DigitalTwinSimulationResponse])
async def list_digital_twin_simulations(
    pagination: PaginationParams = Depends(get_pagination),
    facility_id: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List digital twin simulations for user's facilities."""
    facility_result = await db.execute(
        select(Facility.id).where(Facility.user_id == current_user.id)
    )
    facility_ids = [row[0] for row in facility_result.all()]
    
    if not facility_ids:
        return PaginatedResponse(items=[], total=0, page=1, page_size=pagination.page_size, total_pages=0)
    
    query = select(DigitalTwinSimulation).where(DigitalTwinSimulation.facility_id.in_(facility_ids))
    
    if facility_id:
        query = query.where(DigitalTwinSimulation.facility_id == facility_id)
    if status_filter:
        query = query.where(DigitalTwinSimulation.status == status_filter)
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(DigitalTwinSimulation.created_at.desc())
    
    result = await db.execute(query)
    simulations = result.scalars().all()
    
    return PaginatedResponse(
        items=[DigitalTwinSimulationResponse.model_validate(s) for s in simulations],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


# Backup Optimization endpoints
@router.post("/backup-optimization", response_model=BackupOptimizationResponse, status_code=status.HTTP_201_CREATED)
async def create_backup_optimization(
    opt_data: BackupOptimizationCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new backup optimization."""
    result = await db.execute(
        select(Facility).where(
            Facility.id == opt_data.facility_id,
            Facility.user_id == current_user.id
        )
    )
    facility = result.scalar_one_or_none()
    if not facility:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Facility not found or not owned by user"
        )

    # ORM columns: id, facility_id, user_id, total_generator_capacity_kva,
    # critical_load_preserved_kw, backup_duration_hours_at_full_tank,
    # hourly_fuel_burn_liters, load_allocations (+ timestamps). optimization_name,
    # optimization_objective and recommended_configuration have no ORM column
    # and are accepted for forward-compat only.
    optimization = BackupOptimization(
        id=str(uuid.uuid4()),
        facility_id=opt_data.facility_id,
        user_id=current_user.id,
        optimization_name=opt_data.optimization_name,
        total_generator_capacity_kva=float(opt_data.total_load_kw or 0),
        critical_load_preserved_kw=float(opt_data.critical_loads_kw or 0),
        backup_duration_hours_at_full_tank=float(opt_data.runtime_hours or 0),
        hourly_fuel_burn_liters=0.0,
        load_allocations=opt_data.backup_sources or [],
    )
    
    db.add(optimization)
    await db.commit()
    await db.refresh(optimization)
    
    return BackupOptimizationResponse.model_validate(optimization)


@router.get("/backup-optimization", response_model=PaginatedResponse[BackupOptimizationResponse])
async def list_backup_optimizations(
    pagination: PaginationParams = Depends(get_pagination),
    facility_id: Optional[str] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List backup optimizations for user's facilities."""
    facility_result = await db.execute(
        select(Facility.id).where(Facility.user_id == current_user.id)
    )
    facility_ids = [row[0] for row in facility_result.all()]
    
    if not facility_ids:
        return PaginatedResponse(items=[], total=0, page=1, page_size=pagination.page_size, total_pages=0)
    
    query = select(BackupOptimization).where(BackupOptimization.facility_id.in_(facility_ids))
    
    if facility_id:
        query = query.where(BackupOptimization.facility_id == facility_id)
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(BackupOptimization.created_at.desc())
    
    result = await db.execute(query)
    optimizations = result.scalars().all()
    
    return PaginatedResponse(
        items=[BackupOptimizationResponse.model_validate(o) for o in optimizations],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


# Carbon Environmental Impact endpoints
@router.post("/carbon-impact", response_model=CarbonEnvironmentalImpactResponse, status_code=status.HTTP_201_CREATED)
async def create_carbon_impact(
    impact_data: CarbonEnvironmentalImpactCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new carbon environmental impact assessment."""
    result = await db.execute(
        select(Facility).where(
            Facility.id == impact_data.facility_id,
            Facility.user_id == current_user.id
        )
    )
    facility = result.scalar_one_or_none()
    if not facility:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Facility not found or not owned by user"
        )

    # ORM columns: id, incident_id, outage_id, generator_fuel_liters,
    # generator_carbon_emission_kg_co2, wasted_material_kg,
    # material_scrap_embodied_co2_kg, avoided_grid_energy_kwh,
    # avoided_grid_carbon_kg_co2, net_additional_carbon_kg_co2,
    # equivalent_trees_offset_needed (+ timestamps). The request schema carries
    # emission factors and energy values, but the ORM model has no columns for
    # them; they are accepted for forward-compat and the stored integer
    # columns receive neutral defaults (no ORM columns are invented).
    impact = CarbonEnvironmentalImpact(
        id=str(uuid.uuid4()),
        facility_id=impact_data.facility_id,
        incident_id=impact_data.outage_report_id or "",
        outage_id=impact_data.outage_report_id,
        generator_fuel_liters=0,
        generator_carbon_emission_kg_co2=0,
        wasted_material_kg=0,
        material_scrap_embodied_co2_kg=0,
        avoided_grid_energy_kwh=0,
        avoided_grid_carbon_kg_co2=0,
        net_additional_carbon_kg_co2=0,
        equivalent_trees_offset_needed=0,
    )
    
    db.add(impact)
    await db.commit()
    await db.refresh(impact)
    
    return CarbonEnvironmentalImpactResponse.model_validate(impact)


@router.get("/carbon-impact", response_model=PaginatedResponse[CarbonEnvironmentalImpactResponse])
async def list_carbon_impacts(
    pagination: PaginationParams = Depends(get_pagination),
    facility_id: Optional[str] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List carbon impact assessments for user's facilities."""
    facility_result = await db.execute(
        select(Facility.id).where(Facility.user_id == current_user.id)
    )
    facility_ids = [row[0] for row in facility_result.all()]
    
    if not facility_ids:
        return PaginatedResponse(items=[], total=0, page=1, page_size=pagination.page_size, total_pages=0)
    
    query = select(CarbonEnvironmentalImpact).where(CarbonEnvironmentalImpact.facility_id.in_(facility_ids))
    
    if facility_id:
        query = query.where(CarbonEnvironmentalImpact.facility_id == facility_id)
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(CarbonEnvironmentalImpact.created_at.desc())
    
    result = await db.execute(query)
    impacts = result.scalars().all()
    
    return PaginatedResponse(
        items=[CarbonEnvironmentalImpactResponse.model_validate(i) for i in impacts],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


# Power Quality endpoints
@router.post("/power-quality/readings", response_model=PowerQualityReadingResponse, status_code=status.HTTP_201_CREATED)
async def create_power_quality_reading(
    reading_data: PowerQualityReadingCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new power quality reading."""
    from app.models.core import ElectricityConnection
    result = await db.execute(
        select(ElectricityConnection).where(
            ElectricityConnection.id == reading_data.connection_id,
            ElectricityConnection.user_id == current_user.id
        )
    )
    connection = result.scalar_one_or_none()
    if not connection:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Connection not found or not owned by user"
        )

    # ORM columns: id, facility_id, connection_id, timestamp, voltage_l1/l2/l3,
    # current_l1/l2/l3, frequency_hz, power_factor, active_power_kw,
    # reactive_power_kvar, apparent_power_kva, total_harmonic_distortion_percent,
    # phase_imbalance_percent, status (+ timestamps). Request-only harmonics/
    # flicker/sags/swells/transients have no ORM column and are accepted for
    # forward-compat only.
    reading = PowerQualityReading(
        id=str(uuid.uuid4()),
        facility_id=connection.facility_id,
        connection_id=reading_data.connection_id,
        timestamp=reading_data.timestamp,
        voltage_l1=float(reading_data.voltage_rms_v),
        voltage_l2=0.0,
        voltage_l3=0.0,
        current_l1=float(reading_data.current_rms_a),
        current_l2=0.0,
        current_l3=0.0,
        frequency_hz=float(reading_data.frequency_hz),
        power_factor=float(reading_data.power_factor),
        active_power_kw=float(reading_data.active_power_kw),
        reactive_power_kvar=float(reading_data.reactive_power_kvar),
        apparent_power_kva=float(reading_data.apparent_power_kva),
        total_harmonic_distortion_percent=float(reading_data.thd_voltage_percent or 0),
        phase_imbalance_percent=float(reading_data.voltage_unbalance_percent or 0),
        status="normal",
    )
    
    db.add(reading)
    await db.commit()
    await db.refresh(reading)
    
    return PowerQualityReadingResponse.model_validate(reading)


@router.get("/power-quality/readings", response_model=PaginatedResponse[PowerQualityReadingResponse])
async def list_power_quality_readings(
    pagination: PaginationParams = Depends(get_pagination),
    connection_id: Optional[str] = Query(None),
    start_time: Optional[str] = Query(None),
    end_time: Optional[str] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List power quality readings for user's connections."""
    from app.models.core import ElectricityConnection
    connection_result = await db.execute(
        select(ElectricityConnection.id).where(ElectricityConnection.user_id == current_user.id)
    )
    connection_ids = [row[0] for row in connection_result.all()]
    
    if not connection_ids:
        return PaginatedResponse(items=[], total=0, page=1, page_size=pagination.page_size, total_pages=0)
    
    query = select(PowerQualityReading).where(PowerQualityReading.connection_id.in_(connection_ids))
    
    if connection_id:
        query = query.where(PowerQualityReading.connection_id == connection_id)
    if start_time:
        query = query.where(PowerQualityReading.timestamp >= start_time)
    if end_time:
        query = query.where(PowerQualityReading.timestamp <= end_time)
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(PowerQualityReading.timestamp.desc())
    
    result = await db.execute(query)
    readings = result.scalars().all()
    
    return PaginatedResponse(
        items=[PowerQualityReadingResponse.model_validate(r) for r in readings],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


# Additional resilience endpoints (stubs for remaining models)
@router.post("/outage-severity", response_model=OutageSeverityBreakdownResponse, status_code=status.HTTP_201_CREATED)
async def create_outage_severity(
    data: OutageSeverityBreakdownCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create outage severity breakdown."""
    from app.models.core import OutageReport
    result = await db.execute(
        select(OutageReport).where(
            OutageReport.id == data.outage_report_id,
            OutageReport.user_id == current_user.id
        )
    )
    outage = result.scalar_one_or_none()
    if not outage:
        raise HTTPException(status_code=404, detail="Outage report not found")

    # ORM columns: id, outage_id, total_score, duration_factor,
    # production_loss_factor, equipment_criticality_factor,
    # financial_impact_factor, safety_environmental_factor,
    # systems_affected_factor, severity_tier (+ timestamps). momentary_* /
    # brief_* / sustained_* / extended_* have no ORM column and are accepted
    # for forward-compat only; required factor columns receive neutral
    # defaults (severity_tier has a server default).
    severity = OutageSeverityBreakdown(
        id=str(uuid.uuid4()),
        outage_id=data.outage_report_id,
        total_score=0,
        duration_factor=0,
        production_loss_factor=0,
        equipment_criticality_factor=0,
        financial_impact_factor=0,
        safety_environmental_factor=0,
        systems_affected_factor=0,
    )
    db.add(severity)
    await db.commit()
    await db.refresh(severity)
    return OutageSeverityBreakdownResponse.model_validate(severity)


@router.post("/incident-timeline", response_model=IncidentTimelineEventResponse, status_code=status.HTTP_201_CREATED)
async def create_incident_timeline_event(
    data: IncidentTimelineEventCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create incident timeline event."""
    from app.models.core import OutageReport
    result = await db.execute(
        select(OutageReport).where(
            OutageReport.id == data.outage_report_id,
            OutageReport.user_id == current_user.id
        )
    )
    outage = result.scalar_one_or_none()
    if not outage:
        raise HTTPException(status_code=404, detail="Outage report not found")

    # ORM columns: id, outage_id, timestamp, stage, title, description, actor,
    # is_automatic, evidence_id (+ timestamps). event_sequence/location have no
    # ORM column and are accepted for forward-compat only.
    evidence_id = None
    if data.evidence_refs:
        evidence_id = str(data.evidence_refs[0])
    event = IncidentTimelineEvent(
        id=str(uuid.uuid4()),
        outage_id=data.outage_report_id,
        timestamp=data.event_time,
        stage=data.event_type,
        title=f"{data.event_type.replace('_', ' ').title()} event",
        description=data.description,
        actor=data.actor or "system",
        is_automatic=data.automated,
        evidence_id=evidence_id,
    )
    db.add(event)
    await db.commit()
    await db.refresh(event)
    return IncidentTimelineEventResponse.model_validate(event)


@router.post("/root-cause-signals", response_model=RootCauseSignalResponse, status_code=status.HTTP_201_CREATED)
async def create_root_cause_signal(
    data: RootCauseSignalCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create root cause signal."""
    from app.models.core import OutageReport
    result = await db.execute(
        select(OutageReport).where(
            OutageReport.id == data.outage_report_id,
            OutageReport.user_id == current_user.id
        )
    )
    outage = result.scalar_one_or_none()
    if not outage:
        raise HTTPException(status_code=404, detail="Outage report not found")

    # ORM columns: id, outage_id, cause_name, probability,
    # supporting_signals, observed_evidence, verification_requirement,
    # is_confirmed (+ timestamps). signal_category, threshold_*,
    # confidence_score, detection_method, related_equipment have no ORM column
    # and are accepted for forward-compat only.
    signal = RootCauseSignal(
        id=str(uuid.uuid4()),
        outage_id=data.outage_report_id,
        cause_name=data.signal_name,
        probability=int(data.signal_value or 0),
        supporting_signals=[],
        observed_evidence=[],
        verification_requirement=data.signal_unit or "",
        is_confirmed=False,
    )
    db.add(signal)
    await db.commit()
    await db.refresh(signal)
    return RootCauseSignalResponse.model_validate(signal)


@router.post("/equipment-health", response_model=EquipmentHealthProfileResponse, status_code=status.HTTP_201_CREATED)
async def create_equipment_health(
    data: EquipmentHealthProfileCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create equipment health profile."""
    result = await db.execute(
        select(Facility).where(
            Facility.id == data.facility_id,
            Facility.user_id == current_user.id
        )
    )
    facility = result.scalar_one_or_none()
    if not facility:
        raise HTTPException(status_code=404, detail="Facility not found")

    # ORM columns: id, facility_id, asset_id, asset_tag, name, category,
    # installation_date (str), age_years, total_outages_exposed,
    # total_thermal_shocks, health_score, failure_risk_percent, mtbf_hours,
    # mttr_hours, recommended_inspection_date (str), recommended_action,
    # anomalies_detected, lifecycle_stage (+ timestamps). manufacturer/model/
    # serial_number/rated_life_hours/operating_hours/last_maintenance_date/
    # maintenance_history/failure_modes/criticality/sensor_data have no ORM
    # column and are accepted for forward-compat only.
    install_date = ""
    if data.installation_date:
        install_date = data.installation_date.date().isoformat() if hasattr(data.installation_date, "date") else str(data.installation_date)
    next_date = ""
    if data.next_maintenance_date:
        next_date = data.next_maintenance_date.date().isoformat() if hasattr(data.next_maintenance_date, "date") else str(data.next_maintenance_date)
    health = EquipmentHealthProfile(
        id=str(uuid.uuid4()),
        facility_id=data.facility_id,
        asset_id=data.equipment_id,
        asset_tag=data.equipment_id,
        name=data.equipment_name,
        category=data.equipment_type or "equipment",
        installation_date=install_date,
        age_years=0.0,
        total_outages_exposed=0,
        total_thermal_shocks=0,
        health_score=int(data.health_score),
        failure_risk_percent=0,
        mtbf_hours=0.0,
        mttr_hours=0.0,
        recommended_inspection_date=next_date,
        recommended_action="",
        anomalies_detected=[],
        lifecycle_stage="early",
    )
    db.add(health)
    await db.commit()
    await db.refresh(health)
    return EquipmentHealthProfileResponse.model_validate(health)


@router.post("/spare-parts", response_model=SparePartItemResponse, status_code=status.HTTP_201_CREATED)
async def create_spare_part(
    data: SparePartItemCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create spare part item."""
    result = await db.execute(
        select(Facility).where(
            Facility.id == data.facility_id,
            Facility.user_id == current_user.id
        )
    )
    facility = result.scalar_one_or_none()
    if not facility:
        raise HTTPException(status_code=404, detail="Facility not found")
    
    # ORM columns: id, facility_id, part_number, name, criticality,
    # current_stock, minimum_stock, lead_time_days, unit_cost_inr,
    # supplier_name, associated_asset_tags, stock_status (+ timestamps).
    # equipment_id/equipment_name/category/max_stock_level/reorder_*/currency/
    # shelf_life_months/storage_location/vendor_*/last_*_date/usage_rate have
    # no ORM column and are accepted for forward-compat only.
    part = SparePartItem(
        id=str(uuid.uuid4()),
        facility_id=data.facility_id,
        part_number=data.part_number,
        name=data.part_name,
        criticality=data.criticality,
        current_stock=data.current_stock,
        minimum_stock=data.min_stock_level,
        lead_time_days=data.lead_time_days,
        unit_cost_inr=float(data.unit_cost or 0),
        supplier_name=data.manufacturer or "",
        associated_asset_tags=[],
        stock_status="optimal",
    )
    db.add(part)
    await db.commit()
    await db.refresh(part)
    return SparePartItemResponse.model_validate(part)


@router.post("/vendor-risk", response_model=VendorRiskScorecardResponse, status_code=status.HTTP_201_CREATED)
async def create_vendor_risk(
    data: VendorRiskScorecardCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create vendor risk scorecard."""
    # ORM columns: id, facility_id, vendor_id, vendor_name, category,
    # reliability_score, lead_time_variance_days, emergency_procurement_available,
    # emergency_surcharge_percent, historical_outages_caused, risk_rating
    # (+ timestamps). assessment_date and all other score fields have no ORM
    # column and are accepted for forward-compat only.
    scorecard = VendorRiskScorecard(
        id=str(uuid.uuid4()),
        facility_id=None,
        vendor_id=data.vendor_id,
        vendor_name=data.vendor_name,
        category="general",
        reliability_score=int(data.operational_reliability_score or 0),
        lead_time_variance_days=0.0,
        emergency_surcharge_percent=0.0,
        historical_outages_caused=0,
        risk_rating=data.risk_level,
    )
    db.add(scorecard)
    await db.commit()
    await db.refresh(scorecard)
    return VendorRiskScorecardResponse.model_validate(scorecard)


# =====================================================================
# RESILIENCE CALCULATION ENDPOINTS
# =====================================================================

@router.post("/calculate-metrics", response_model=ResilienceMetricsCalculateResponse)
async def calculate_resilience_metrics(
    request: ResilienceMetricsCalculateRequest,
    current_user: User = Depends(get_current_active_user)
):
    """Calculate industrial resilience metrics across 8 pillars."""
    result = ResilienceEngine.calculate_resilience_metrics({
        "hasBackupGenerator": request.hasBackupGenerator,
        "hasUps": request.hasUps,
        "activePoliciesCount": request.activePoliciesCount,
        "evidenceCoveragePercent": request.evidenceCoveragePercent,
        "averageOutageDurationHours": request.averageOutageDurationHours,
        "mttrMinutes": request.mttrMinutes,
        "powerQualityScore": request.powerQualityScore,
    })
    return ResilienceMetricsCalculateResponse.model_validate(result)


@router.post("/what-if/compare", response_model=WhatIfCompareResponse)
async def compare_what_if_scenarios(
    request: WhatIfCompareRequest,
    current_user: User = Depends(get_current_active_user)
):
    """Compare 5 what-if backup scenarios for an outage duration."""
    results = ResilienceEngine.run_what_if_comparison(duration_hours=request.durationHours)
    return WhatIfCompareResponse(results=results)


@router.post("/digital-twin/simulate", response_model=DigitalTwinSimulateResponse)
async def simulate_digital_twin(
    request: DigitalTwinSimulateRequest,
    current_user: User = Depends(get_current_active_user)
):
    """Run production digital twin simulation."""
    result = ResilienceEngine.simulate_digital_twin({
        "lineId": request.lineId,
        "nominalUnitsPerHour": request.nominalUnitsPerHour,
        "activeMachines": request.activeMachines,
        "outageDurationHours": request.outageDurationHours,
        "backupCapacityKva": request.backupCapacityKva,
        "restartPurgeMinutes": request.restartPurgeMinutes,
        "scrapPerMachineKg": request.scrapPerMachineKg,
        "shiftHours": request.shiftHours,
        "operatorsPerMachine": request.operatorsPerMachine,
        "sellingPricePerUnitInr": request.sellingPricePerUnitInr,
        "variableCostPerUnitInr": request.variableCostPerUnitInr,
    })
    return DigitalTwinSimulateResponse.model_validate(result)


@router.post("/backup-optimize", response_model=BackupOptimizeResponse)
async def optimize_backup_loads(
    request: BackupOptimizeRequest,
    current_user: User = Depends(get_current_active_user)
):
    """Optimize backup power load priority allocation."""
    result = ResilienceEngine.optimize_backup_loads(
        total_generator_capacity_kva=request.totalGeneratorCapacityKva
    )
    return BackupOptimizeResponse.model_validate(result)


@router.post("/carbon-impact/calculate", response_model=CarbonImpactCalculateResponse)
async def calculate_carbon_impact(
    request: CarbonImpactCalculateRequest,
    current_user: User = Depends(get_current_active_user)
):
    """Calculate carbon and environmental impact of an outage."""
    result = ResilienceEngine.calculate_carbon_impact(
        outage_duration_hours=request.outageDurationHours,
        scrap_kg=request.scrapKg,
    )
    return CarbonImpactCalculateResponse.model_validate(result)