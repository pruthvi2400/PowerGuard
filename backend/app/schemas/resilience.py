"""
Resilience & What-If Schemas - Stage 4
=======================================
Matches frontend intelligence types and API contracts
"""

from datetime import datetime, timezone
from decimal import Decimal
from typing import Literal
from pydantic import BaseModel, Field, ConfigDict, model_validator


class BaseSchema(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True,
        alias_generator=lambda s: ''.join(
            w.capitalize() if i > 0 else w
            for i, w in enumerate(s.split('_'))
        ),
        from_attributes=True
    )


# =====================================================================
# RESILIENCE ASSESSMENT SCHEMAS
# =====================================================================

class ResilienceAssessmentCreate(BaseSchema):
    facility_id: str
    connection_id: str | None = None
    assessment_date: datetime
    overall_score: Decimal
    pillar_scores: dict  # {pillar_name: score}
    vulnerabilities: list[dict] = Field(default_factory=list)
    improvement_recommendations: list[dict] = Field(default_factory=list)
    benchmark_comparison: dict | None = None
    assessor_name: str | None = None
    notes: str | None = None


class ResilienceAssessmentResponse(BaseSchema):
    id: str
    facility_id: str
    # Legacy schema fields (assessment payload shape)
    connection_id: str | None = None
    assessment_date: datetime
    overall_score: float
    pillar_scores: dict[str, float]
    vulnerabilities: list[dict]
    improvement_recommendations: list[dict]
    benchmark_comparison: dict | None = None
    assessor_name: str | None = None
    notes: str | None = None
    # Canonical ORM / frontend fields (IndustrialResilienceMetrics)
    user_id: str | None = None
    electrical_resilience: int = 0
    production_resilience: int = 0
    backup_power_readiness: int = 0
    equipment_resilience: int = 0
    power_quality_readiness: int = 0
    insurance_readiness: int = 0
    recovery_speed_readiness: int = 0
    evidence_vault_readiness: int = 0
    last_assessed_at: datetime | None = None
    key_vulnerabilities: list[str] = Field(default_factory=list)
    recommended_improvements: list[str] = Field(default_factory=list)
    input_params: dict = Field(default_factory=dict)
    created_at: datetime
    updated_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _map_orm_fields(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
            params = mapped.get("input_params") or {}
            if not isinstance(params, dict):
                params = {}
            mapped.setdefault("connection_id", params.get("connection_id"))
            mapped.setdefault("benchmark_comparison", params.get("benchmark_comparison"))
            mapped.setdefault("assessor_name", params.get("assessor_name"))
            mapped.setdefault("notes", params.get("notes"))
            if params.get("overall_score") is not None:
                mapped["overall_score"] = params["overall_score"]
            if params.get("pillar_scores"):
                mapped["pillar_scores"] = params["pillar_scores"]
            if params.get("vulnerabilities") is not None:
                mapped["vulnerabilities"] = params["vulnerabilities"]
            if params.get("improvement_recommendations") is not None:
                mapped["improvement_recommendations"] = params["improvement_recommendations"]
            if params.get("assessment_date") is not None:
                mapped["assessment_date"] = params["assessment_date"]
            if not mapped.get("facility_id"):
                mapped["facility_id"] = params.get("facility_id") or ""
        else:
            return data

        def pick(*names):
            for n in names:
                v = mapped.get(n)
                if v is not None:
                    return v
            return None

        # assessment_date <-> last_assessed_at
        assessed = pick("assessment_date", "last_assessed_at", "created_at")
        if assessed is None:
            assessed = datetime.now(timezone.utc)
        mapped["assessment_date"] = assessed
        mapped["last_assessed_at"] = assessed

        if mapped.get("facility_id") is None:
            mapped["facility_id"] = ""
        if mapped.get("overall_score") is None:
            mapped["overall_score"] = pick("overallScore") or 0

        pillars = mapped.get("pillar_scores") or {}
        pillar_aliases = {
            "electrical_resilience": ("electrical", "electrical_resilience"),
            "production_resilience": ("production", "operational", "production_resilience"),
            "backup_power_readiness": ("backup_power", "backup", "backup_power_readiness"),
            "equipment_resilience": ("equipment", "mechanical", "equipment_resilience"),
            "power_quality_readiness": ("power_quality", "power_quality_readiness"),
            "insurance_readiness": ("insurance", "insurance_readiness"),
            "recovery_speed_readiness": ("recovery_speed", "recovery", "recovery_speed_readiness"),
            "evidence_vault_readiness": ("evidence_vault", "evidence", "evidence_vault_readiness"),
        }
        for field, keys in pillar_aliases.items():
            if mapped.get(field) is None:
                for k in keys:
                    if pillars.get(k) is not None:
                        mapped[field] = int(round(float(pillars[k])))
                        break
                else:
                    mapped[field] = int(round(float(mapped.get("overall_score") or 0)))
        if not pillars:
            mapped["pillar_scores"] = {
                "electrical": mapped["electrical_resilience"],
                "production": mapped["production_resilience"],
                "backup_power": mapped["backup_power_readiness"],
                "equipment": mapped["equipment_resilience"],
                "power_quality": mapped["power_quality_readiness"],
                "insurance": mapped["insurance_readiness"],
                "recovery_speed": mapped["recovery_speed_readiness"],
                "evidence_vault": mapped["evidence_vault_readiness"],
            }

        def to_dicts(items):
            out = []
            for it in items or []:
                out.append({"description": it} if isinstance(it, str) else it)
            return out

        def to_strs(items):
            out = []
            for it in items or []:
                if isinstance(it, dict):
                    out.append(it.get("description") or it.get("action") or str(it))
                else:
                    out.append(str(it))
            return out

        if mapped.get("vulnerabilities") is None:
            mapped["vulnerabilities"] = to_dicts(mapped.get("key_vulnerabilities"))
        if not mapped.get("key_vulnerabilities"):
            mapped["key_vulnerabilities"] = to_strs(mapped.get("vulnerabilities"))
        if mapped.get("improvement_recommendations") is None:
            mapped["improvement_recommendations"] = to_dicts(mapped.get("recommended_improvements"))
        if not mapped.get("recommended_improvements"):
            mapped["recommended_improvements"] = to_strs(mapped.get("improvement_recommendations"))
        if mapped.get("input_params") is None:
            mapped["input_params"] = {}
        return mapped


# =====================================================================
# WHAT-IF SCENARIO SCHEMAS
# =====================================================================

class WhatIfScenarioCreate(BaseSchema):
    facility_id: str
    name: str = Field(..., max_length=255)
    description: str | None = None
    scenario_type: Literal["backup_power", "load_shedding", "grid_islanding", "demand_response", "equipment_upgrade"]
    parameters: dict  # Input parameters for the scenario
    baseline_resilience_score: Decimal
    projected_resilience_score: Decimal
    cost_estimate: Decimal | None = None
    payback_period_months: int | None = None
    risk_reduction_percent: Decimal | None = None
    is_active: bool = True


class WhatIfScenarioUpdate(BaseSchema):
    name: str | None = None
    description: str | None = None
    scenario_type: Literal["backup_power", "load_shedding", "grid_islanding", "demand_response", "equipment_upgrade"] | None = None
    parameters: dict | None = None
    baseline_resilience_score: Decimal | None = None
    projected_resilience_score: Decimal | None = None
    cost_estimate: Decimal | None = None
    payback_period_months: int | None = None
    risk_reduction_percent: Decimal | None = None
    is_active: bool | None = None


class WhatIfScenarioResponse(BaseSchema):
    id: str
    facility_id: str
    # Legacy schema fields
    name: str
    description: str | None = None
    scenario_type: str
    parameters: dict
    baseline_resilience_score: float
    projected_resilience_score: float
    cost_estimate: float | None = None
    payback_period_months: int | None = None
    risk_reduction_percent: float | None = None
    is_active: bool = True
    # Canonical ORM / frontend fields (WhatIfScenarioResult)
    assessment_id: str | None = None
    user_id: str | None = None
    scenario_id: str = ""
    scenario_name: str = ""
    backup_type: str = ""
    duration_hours: float = 0.0
    downtime_hours: float = 0.0
    production_units_lost: int = 0
    material_scrap_kg: int = 0
    labour_cost_inr: float = 0.0
    fuel_or_energy_cost_inr: float = 0.0
    repair_risk_cost_inr: float = 0.0
    gross_economic_loss_inr: float = 0.0
    net_economic_loss_inr: float = 0.0
    potential_insurance_recovery_inr: float = 0.0
    resilience_score: int = 0
    carbon_emission_kg_co2: int = 0
    created_at: datetime
    updated_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _map_orm_fields(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
            mapped["name"] = mapped.get("scenario_name")
            mapped["scenario_type"] = mapped.get("backup_type")
            mapped["description"] = None
            mapped["parameters"] = {
                "durationHours": mapped.get("duration_hours") or 0,
                "downtimeHours": mapped.get("downtime_hours") or 0,
            }
            rs = mapped.get("resilience_score") or 0
            mapped["baseline_resilience_score"] = float(rs)
            mapped["projected_resilience_score"] = float(rs)
            mapped["cost_estimate"] = float(mapped.get("net_economic_loss_inr") or 0)
            mapped["payback_period_months"] = None
            mapped["risk_reduction_percent"] = None
            mapped["is_active"] = True
            if not mapped.get("facility_id"):
                mapped["facility_id"] = ""
            if not mapped.get("scenario_id"):
                mapped["scenario_id"] = mapped.get("id") or ""
        else:
            return data

        def pick(*names):
            for n in names:
                v = mapped.get(n)
                if v is not None and v != "":
                    return v
            return None

        # Canonical <- legacy
        if not mapped.get("scenario_name"):
            mapped["scenario_name"] = pick("name") or ""
        if not mapped.get("backup_type"):
            mapped["backup_type"] = pick("scenario_type") or ""
        if not mapped.get("name"):
            mapped["name"] = mapped.get("scenario_name") or ""
        if not mapped.get("scenario_type"):
            mapped["scenario_type"] = mapped.get("backup_type") or ""
        if not mapped.get("scenario_id"):
            mapped["scenario_id"] = mapped.get("id") or ""
        params = mapped.get("parameters") or {}
        if not mapped.get("duration_hours"):
            mapped["duration_hours"] = float(params.get("durationHours") or params.get("duration_hours") or 0)
        if not mapped.get("downtime_hours"):
            mapped["downtime_hours"] = float(params.get("downtimeHours") or mapped.get("duration_hours") or 0)
        if not mapped.get("resilience_score"):
            rs = pick("projected_resilience_score", "baseline_resilience_score")
            mapped["resilience_score"] = int(round(float(rs))) if rs is not None else 0
        if mapped.get("baseline_resilience_score") is None:
            mapped["baseline_resilience_score"] = float(mapped.get("resilience_score") or 0)
        if mapped.get("projected_resilience_score") is None:
            mapped["projected_resilience_score"] = float(mapped.get("resilience_score") or 0)
        if mapped.get("parameters") is None:
            mapped["parameters"] = {
                "durationHours": mapped.get("duration_hours") or 0,
                "downtimeHours": mapped.get("downtime_hours") or 0,
            }
        if mapped.get("facility_id") is None:
            mapped["facility_id"] = ""
        return mapped


# =====================================================================
# DIGITAL TWIN SIMULATION SCHEMAS
# =====================================================================

class DigitalTwinSimulationCreate(BaseSchema):
    facility_id: str
    scenario_id: str | None = None
    simulation_name: str = Field(..., max_length=255)
    simulation_type: Literal["steady_state", "transient", "harmonic", "motor_starting", "load_flow"]

    # Input parameters
    load_profile: dict | None = None
    generation_profile: dict | None = None
    network_topology: dict | None = None
    protection_settings: dict | None = None
    control_parameters: dict | None = None

    # Output results
    voltage_profile: dict | None = None
    current_profile: dict | None = None
    power_flow_results: dict | None = None
    harmonic_distortion: dict | None = None
    stability_margins: dict | None = None
    equipment_loading: dict | None = None
    losses: dict | None = None
    compliance_status: dict | None = None

    status: Literal["pending", "running", "completed", "failed"] = "pending"
    error_message: str | None = None
    computation_time_seconds: Decimal | None = None


class DigitalTwinSimulationResponse(BaseSchema):
    id: str
    facility_id: str
    scenario_id: str | None = None
    simulation_name: str | None = None
    simulation_type: str | None = None
    load_profile: dict | None = None
    generation_profile: dict | None = None
    network_topology: dict | None = None
    protection_settings: dict | None = None
    control_parameters: dict | None = None
    voltage_profile: dict | None = None
    current_profile: dict | None = None
    power_flow_results: dict | None = None
    harmonic_distortion: dict | None = None
    stability_margins: dict | None = None
    equipment_loading: dict | None = None
    losses: dict | None = None
    compliance_status: dict | None = None
    status: str = "pending"
    error_message: str | None = None
    computation_time_seconds: Decimal | None = None
    created_at: datetime
    updated_at: datetime


# =====================================================================
# BACKUP OPTIMIZATION SCHEMAS
# =====================================================================

class BackupOptimizationCreate(BaseSchema):
    facility_id: str
    optimization_name: str = Field(..., max_length=255)
    critical_loads_kw: Decimal
    total_load_kw: Decimal
    backup_sources: list[dict]  # [{type, capacity_kw, cost_per_kwh, runtime_hours}]
    optimization_objective: Literal["min_cost", "max_runtime", "min_emissions", "balanced"] = "balanced"
    constraints: dict | None = None

    # Results
    recommended_configuration: list[dict] = Field(default_factory=list)
    total_backup_capacity_kw: Decimal | None = None
    estimated_cost_per_hour: Decimal | None = None
    estimated_emissions_kg_co2_per_hour: Decimal | None = None
    coverage_percentage: Decimal | None = None
    runtime_hours: Decimal | None = None


class BackupOptimizationResponse(BaseSchema):
    id: str
    facility_id: str
    optimization_name: str | None = None
    critical_loads_kw: float
    total_load_kw: float
    backup_sources: list[dict]
    optimization_objective: str = "balanced"
    constraints: dict | None = None
    recommended_configuration: list[dict] = Field(default_factory=list)
    total_backup_capacity_kw: Decimal | None = None
    estimated_cost_per_hour: Decimal | None = None
    estimated_emissions_kg_co2_per_hour: Decimal | None = None
    coverage_percentage: Decimal | None = None
    runtime_hours: Decimal | None = None
    created_at: datetime
    updated_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _map_orm_fields(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
            mapped["critical_loads_kw"] = mapped.get("critical_load_preserved_kw") or 0
            mapped["total_load_kw"] = mapped.get("total_generator_capacity_kva") or 0
            mapped["backup_sources"] = mapped.get("load_allocations") or []
        else:
            return data
        mapped.setdefault("optimization_name", None)
        mapped.setdefault("optimization_objective", "balanced")
        mapped.setdefault("constraints", None)
        mapped.setdefault("recommended_configuration", [])
        mapped.setdefault("total_backup_capacity_kw", None)
        mapped.setdefault("estimated_cost_per_hour", None)
        mapped.setdefault("estimated_emissions_kg_co2_per_hour", None)
        mapped.setdefault("coverage_percentage", None)
        mapped.setdefault("runtime_hours", None)
        return mapped


# =====================================================================
# CARBON ENVIRONMENTAL IMPACT SCHEMAS
# =====================================================================

class CarbonEnvironmentalImpactCreate(BaseSchema):
    facility_id: str
    outage_report_id: str | None = None
    assessment_period_start: datetime | None = None
    assessment_period_end: datetime | None = None
    grid_emission_factor_kg_co2_per_kwh: Decimal
    backup_generator_emission_factor_kg_co2_per_kwh: Decimal | None = None
    renewable_emission_factor_kg_co2_per_kwh: Decimal | None = None

    grid_energy_consumed_kwh: Decimal = Decimal("0")
    backup_energy_consumed_kwh: Decimal = Decimal("0")
    renewable_energy_consumed_kwh: Decimal = Decimal("0")

    grid_emissions_kg_co2: Decimal = Decimal("0")
    backup_emissions_kg_co2: Decimal = Decimal("0")
    renewable_emissions_kg_co2: Decimal = Decimal("0")
    total_emissions_kg_co2: Decimal = Decimal("0")

    emissions_avoided_kg_co2: Decimal = Decimal("0")
    carbon_credits_eligible: Decimal = Decimal("0")


class CarbonEnvironmentalImpactResponse(BaseSchema):
    id: str
    facility_id: str
    outage_report_id: str | None = None
    assessment_period_start: datetime | None = None
    assessment_period_end: datetime | None = None
    grid_emission_factor_kg_co2_per_kwh: Decimal | None = None
    backup_generator_emission_factor_kg_co2_per_kwh: Decimal | None = None
    renewable_emission_factor_kg_co2_per_kwh: Decimal | None = None
    grid_energy_consumed_kwh: Decimal | None = None
    backup_energy_consumed_kwh: Decimal | None = None
    renewable_energy_consumed_kwh: Decimal | None = None
    grid_emissions_kg_co2: Decimal | None = None
    backup_emissions_kg_co2: Decimal | None = None
    renewable_emissions_kg_co2: Decimal | None = None
    total_emissions_kg_co2: Decimal | None = None
    emissions_avoided_kg_co2: Decimal | None = None
    carbon_credits_eligible: Decimal | None = None
    # ORM columns that the request schema does not cover; exposed for the
    # frontend carbon calculation contract.
    generator_fuel_liters: int = 0
    generator_carbon_emission_kg_co2: int = 0
    wasted_material_kg: int = 0
    material_scrap_embodied_co2_kg: int = 0
    avoided_grid_energy_kwh: int = 0
    avoided_grid_carbon_kg_co2: int = 0
    net_additional_carbon_kg_co2: int = 0
    equivalent_trees_offset_needed: int = 0
    created_at: datetime
    updated_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _map_orm_fields(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
            mapped["outage_report_id"] = mapped.get("outage_id")
            mapped.setdefault("facility_id", "")
            for field in (
                "generator_fuel_liters", "generator_carbon_emission_kg_co2",
                "wasted_material_kg", "material_scrap_embodied_co2_kg",
                "avoided_grid_energy_kwh", "avoided_grid_carbon_kg_co2",
                "net_additional_carbon_kg_co2", "equivalent_trees_offset_needed",
            ):
                mapped.setdefault(field, mapped.get(field, 0) or 0)
        else:
            return data
        mapped.setdefault("assessment_period_start", None)
        mapped.setdefault("assessment_period_end", None)
        mapped.setdefault("grid_emission_factor_kg_co2_per_kwh", None)
        mapped.setdefault("backup_generator_emission_factor_kg_co2_per_kwh", None)
        mapped.setdefault("renewable_emission_factor_kg_co2_per_kwh", None)
        mapped.setdefault("grid_energy_consumed_kwh", None)
        mapped.setdefault("backup_energy_consumed_kwh", None)
        mapped.setdefault("renewable_energy_consumed_kwh", None)
        mapped.setdefault("grid_emissions_kg_co2", None)
        mapped.setdefault("backup_emissions_kg_co2", None)
        mapped.setdefault("renewable_emissions_kg_co2", None)
        mapped.setdefault("total_emissions_kg_co2", None)
        mapped.setdefault("emissions_avoided_kg_co2", None)
        mapped.setdefault("carbon_credits_eligible", None)
        return mapped


# =====================================================================
# POWER QUALITY SCHEMAS
# =====================================================================

class PowerQualityReadingCreate(BaseSchema):
    connection_id: str
    timestamp: datetime
    voltage_rms_v: Decimal
    current_rms_a: Decimal
    frequency_hz: Decimal
    active_power_kw: Decimal
    reactive_power_kvar: Decimal
    apparent_power_kva: Decimal
    power_factor: Decimal
    thd_voltage_percent: Decimal | None = None
    thd_current_percent: Decimal | None = None
    voltage_unbalance_percent: Decimal | None = None
    current_unbalance_percent: Decimal | None = None
    harmonics_voltage: dict | None = None  # {order: magnitude}
    harmonics_current: dict | None = None
    flicker_pst: Decimal | None = None
    flicker_plt: Decimal | None = None
    rapid_voltage_changes: int | None = None
    voltage_sags_count: int | None = None
    voltage_swells_count: int | None = None
    transients_count: int | None = None


class PowerQualityReadingResponse(BaseSchema):
    id: str
    connection_id: str
    timestamp: datetime
    voltage_rms_v: float
    current_rms_a: Decimal
    frequency_hz: float
    active_power_kw: Decimal
    reactive_power_kvar: Decimal
    apparent_power_kva: Decimal
    power_factor: Decimal
    thd_voltage_percent: Decimal | None = None
    thd_current_percent: Decimal | None = None
    voltage_unbalance_percent: Decimal | None = None
    current_unbalance_percent: Decimal | None = None
    harmonics_voltage: dict | None = None
    harmonics_current: dict | None = None
    flicker_pst: Decimal | None = None
    flicker_plt: Decimal | None = None
    rapid_voltage_changes: int = 0
    voltage_sags_count: int = 0
    voltage_swells_count: int = 0
    transients_count: int = 0
    created_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _map_orm_fields(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
            mapped["voltage_rms_v"] = mapped.get("voltage_l1") or 0
            mapped["current_rms_a"] = mapped.get("current_l1") or 0
            mapped["thd_voltage_percent"] = mapped.get("total_harmonic_distortion_percent") or 0
            mapped["voltage_unbalance_percent"] = mapped.get("phase_imbalance_percent") or 0
        else:
            return data
        mapped.setdefault("thd_current_percent", None)
        mapped.setdefault("current_unbalance_percent", None)
        mapped.setdefault("harmonics_voltage", None)
        mapped.setdefault("harmonics_current", None)
        mapped.setdefault("flicker_pst", None)
        mapped.setdefault("flicker_plt", None)
        mapped.setdefault("rapid_voltage_changes", 0)
        mapped.setdefault("voltage_sags_count", 0)
        mapped.setdefault("voltage_swells_count", 0)
        mapped.setdefault("transients_count", 0)
        return mapped


class PowerQualityIndicesCreate(BaseSchema):
    connection_id: str
    period_start: datetime
    period_end: datetime
    saifi: Decimal | None = None
    saidi: Decimal | None = None
    caidi: Decimal | None = None
    maifi: Decimal | None = None
    asai: Decimal | None = None
    voltage_compliance_percent: Decimal | None = None
    frequency_compliance_percent: Decimal | None = None
    harmonic_compliance_percent: Decimal | None = None
    flicker_compliance_percent: Decimal | None = None


class PowerQualityIndicesResponse(BaseSchema):
    id: str
    connection_id: str
    period_start: datetime
    period_end: datetime
    saifi: Decimal | None
    saidi: Decimal | None
    caidi: Decimal | None
    maifi: Decimal | None
    asai: Decimal | None
    voltage_compliance_percent: Decimal | None
    frequency_compliance_percent: Decimal | None
    harmonic_compliance_percent: Decimal | None
    flicker_compliance_percent: Decimal | None
    created_at: datetime
    updated_at: datetime


# =====================================================================
# OUTAGE SEVERITY BREAKDOWN SCHEMAS
# =====================================================================

class OutageSeverityBreakdownCreate(BaseSchema):
    outage_report_id: str
    momentary_count: int = 0
    momentary_duration_minutes: int = 0
    brief_count: int = 0
    brief_duration_minutes: int = 0
    sustained_count: int = 0
    sustained_duration_minutes: int = 0
    extended_count: int = 0
    extended_duration_minutes: int = 0
    severity_index: Decimal | None = None


class OutageSeverityBreakdownResponse(BaseSchema):
    id: str
    outage_report_id: str
    momentary_count: int = 0
    momentary_duration_minutes: int = 0
    brief_count: int = 0
    brief_duration_minutes: int = 0
    sustained_count: int = 0
    sustained_duration_minutes: int = 0
    extended_count: int = 0
    extended_duration_minutes: int = 0
    total_score: int = 0
    duration_factor: int = 0
    production_loss_factor: int = 0
    equipment_criticality_factor: int = 0
    financial_impact_factor: int = 0
    safety_environmental_factor: int = 0
    systems_affected_factor: int = 0
    severity_index: Decimal | None = None
    severity_tier: str | None = None
    created_at: datetime
    updated_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _map_orm_fields(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
            for field in (
                "total_score", "duration_factor", "production_loss_factor",
                "equipment_criticality_factor", "financial_impact_factor",
                "safety_environmental_factor", "systems_affected_factor",
            ):
                mapped[field] = mapped.get(field, 0) or 0
            mapped["severity_tier"] = mapped.get("severity_tier")
        else:
            return data
        mapped.setdefault("outage_report_id", mapped.get("outage_id"))
        mapped.setdefault("severity_index", None)
        return mapped


# =====================================================================
# INCIDENT TIMELINE SCHEMAS
# =====================================================================

class IncidentTimelineEventCreate(BaseSchema):
    outage_report_id: str
    event_sequence: int = 0
    event_time: datetime
    event_type: Literal["outage_start", "protection_operation", "notification_sent", "crew_dispatched", "investigation_start", "root_cause_identified", "restoration_start", "restoration_complete", "verification", "closure"]
    description: str
    actor: str | None = None
    location: str | None = None
    evidence_refs: list[str] = Field(default_factory=list)
    automated: bool = False


class IncidentTimelineEventResponse(BaseSchema):
    id: str
    outage_report_id: str
    event_sequence: int = 0
    event_time: datetime
    event_type: str
    description: str
    actor: str | None = None
    location: str | None = None
    evidence_refs: list[str] = Field(default_factory=list)
    automated: bool = False
    created_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _map_orm_fields(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
            mapped["event_time"] = mapped.get("timestamp")
            mapped["event_type"] = mapped.get("stage")
            mapped["evidence_refs"] = [mapped["evidence_id"]] if mapped.get("evidence_id") else []
            mapped["automated"] = mapped.get("is_automatic", False)
        else:
            return data
        mapped.setdefault("outage_report_id", mapped.get("outage_id"))
        mapped.setdefault("event_sequence", 0)
        mapped.setdefault("description", "")
        mapped.setdefault("actor", None)
        mapped.setdefault("location", None)
        return mapped


# =====================================================================
# ROOT CAUSE SIGNAL SCHEMAS
# =====================================================================

class RootCauseSignalCreate(BaseSchema):
    outage_report_id: str
    signal_name: str = Field(..., max_length=255)
    signal_category: Literal["electrical", "mechanical", "environmental", "operational", "human", "external"] | None = None
    signal_value: Decimal | None = None
    signal_unit: str | None = None
    threshold_value: Decimal | None = None
    threshold_exceeded: bool = False
    confidence_score: Decimal | None = None
    detection_method: str | None = None
    related_equipment: str | None = None


class RootCauseSignalResponse(BaseSchema):
    id: str
    outage_report_id: str
    signal_name: str
    signal_category: str | None = None
    signal_value: Decimal | None = None
    signal_unit: str | None = None
    threshold_value: Decimal | None = None
    threshold_exceeded: bool = False
    confidence_score: Decimal | None = None
    detection_method: str | None = None
    related_equipment: str | None = None
    probability: int | None = None
    created_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _map_orm_fields(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
            mapped["signal_name"] = mapped.get("cause_name")
            mapped["probability"] = mapped.get("probability")
        else:
            return data
        mapped.setdefault("outage_report_id", mapped.get("outage_id"))
        mapped.setdefault("signal_category", None)
        mapped.setdefault("signal_value", None)
        mapped.setdefault("signal_unit", None)
        mapped.setdefault("threshold_value", None)
        mapped.setdefault("threshold_exceeded", False)
        mapped.setdefault("confidence_score", None)
        mapped.setdefault("detection_method", None)
        mapped.setdefault("related_equipment", None)
        return mapped


# =====================================================================
# EQUIPMENT HEALTH PROFILE SCHEMAS
# =====================================================================

class EquipmentHealthProfileCreate(BaseSchema):
    facility_id: str
    equipment_id: str
    equipment_name: str = Field(..., max_length=255)
    equipment_type: str | None = None
    manufacturer: str | None = None
    model: str | None = None
    serial_number: str | None = None
    installation_date: datetime | None = None
    rated_life_hours: int | None = None
    operating_hours: int = 0
    health_score: Decimal = Decimal("100")
    condition: Literal["excellent", "good", "fair", "poor", "critical"] = "excellent"
    last_maintenance_date: datetime | None = None
    next_maintenance_date: datetime | None = None
    maintenance_history: list[dict] = Field(default_factory=list)
    failure_modes: list[dict] = Field(default_factory=list)
    criticality: Literal["low", "medium", "high", "critical"] = "medium"
    sensor_data: dict | None = None


class EquipmentHealthProfileResponse(BaseSchema):
    id: str
    facility_id: str
    equipment_id: str
    equipment_name: str
    equipment_type: str | None = None
    manufacturer: str | None = None
    model: str | None = None
    serial_number: str | None = None
    installation_date: str | None = None
    age_years: float = 0.0
    total_outages_exposed: int = 0
    total_thermal_shocks: int = 0
    rated_life_hours: int | None = None
    operating_hours: int = 0
    health_score: int = 100
    condition: str = "excellent"
    failure_risk_percent: int = 0
    mtbf_hours: float = 0.0
    mttr_hours: float = 0.0
    last_maintenance_date: str | None = None
    next_maintenance_date: str | None = None
    recommended_inspection_date: str | None = None
    recommended_action: str | None = None
    maintenance_history: list[dict] = Field(default_factory=list)
    failure_modes: list[dict] = Field(default_factory=list)
    criticality: str = "medium"
    sensor_data: dict | None = None
    created_at: datetime
    updated_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _map_orm_fields(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
            mapped["equipment_id"] = mapped.get("asset_id")
            mapped["equipment_name"] = mapped.get("name")
            mapped["equipment_type"] = mapped.get("category")
            mapped["installation_date"] = mapped.get("installation_date")
            mapped["age_years"] = mapped.get("age_years") or 0.0
            mapped["total_outages_exposed"] = mapped.get("total_outages_exposed") or 0
            mapped["total_thermal_shocks"] = mapped.get("total_thermal_shocks") or 0
            mapped["health_score"] = mapped.get("health_score") or 100
            mapped["failure_risk_percent"] = mapped.get("failure_risk_percent") or 0
            mapped["mtbf_hours"] = mapped.get("mtbf_hours") or 0.0
            mapped["mttr_hours"] = mapped.get("mttr_hours") or 0.0
            mapped["recommended_inspection_date"] = mapped.get("recommended_inspection_date")
            mapped["recommended_action"] = mapped.get("recommended_action")
            mapped["anomalies_detected"] = mapped.get("anomalies_detected") or []
            mapped["lifecycle_stage"] = mapped.get("lifecycle_stage") or "early"
        else:
            return data
        mapped.setdefault("manufacturer", None)
        mapped.setdefault("model", None)
        mapped.setdefault("serial_number", None)
        mapped.setdefault("rated_life_hours", None)
        mapped.setdefault("operating_hours", 0)
        mapped.setdefault("condition", "excellent")
        mapped.setdefault("last_maintenance_date", None)
        mapped.setdefault("next_maintenance_date", None)
        mapped.setdefault("maintenance_history", [])
        mapped.setdefault("failure_modes", [])
        mapped.setdefault("criticality", "medium")
        mapped.setdefault("sensor_data", None)
        return mapped


# =====================================================================
# SPARE PART ITEM SCHEMAS
# =====================================================================

class SparePartItemCreate(BaseSchema):
    facility_id: str
    part_number: str = Field(..., max_length=100)
    part_name: str = Field(..., max_length=255)
    equipment_id: str | None = None
    equipment_name: str | None = None
    category: str | None = None
    manufacturer: str | None = None
    criticality: Literal["low", "medium", "high", "critical"] = "medium"
    current_stock: int = 0
    min_stock_level: int = 0
    max_stock_level: int | None = None
    reorder_point: int = 0
    reorder_quantity: int = 1
    unit_cost: Decimal | None = None
    currency: str = "INR"
    lead_time_days: int = 0
    shelf_life_months: int | None = None
    storage_location: str | None = None
    vendor_id: str | None = None
    vendor_name: str | None = None
    last_purchase_date: datetime | None = None
    last_issue_date: datetime | None = None
    usage_rate_per_month: Decimal | None = None


class SparePartItemResponse(BaseSchema):
    id: str
    facility_id: str
    part_number: str
    part_name: str
    equipment_id: str | None = None
    equipment_name: str | None = None
    category: str | None = None
    manufacturer: str | None = None
    criticality: str
    current_stock: int
    min_stock_level: int
    max_stock_level: int | None = None
    reorder_point: int
    reorder_quantity: int
    unit_cost: float | None = None
    currency: str | None = None
    lead_time_days: int
    shelf_life_months: int | None = None
    storage_location: str | None = None
    vendor_id: str | None = None
    vendor_name: str | None = None
    last_purchase_date: str | None = None
    last_issue_date: str | None = None
    usage_rate_per_month: Decimal | None = None
    created_at: datetime
    updated_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _map_orm_fields(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
            mapped["unit_cost"] = mapped.get("unit_cost_inr")
            mapped["part_name"] = mapped.get("name")
            mapped["min_stock_level"] = mapped.get("minimum_stock") or 0
            mapped.setdefault("reorder_point", 0)
            mapped.setdefault("reorder_quantity", 1)
        else:
            return data
        mapped.setdefault("equipment_id", None)
        mapped.setdefault("equipment_name", None)
        mapped.setdefault("category", None)
        mapped.setdefault("manufacturer", None)
        mapped.setdefault("currency", None)
        mapped.setdefault("last_purchase_date", None)
        mapped.setdefault("last_issue_date", None)
        return mapped


# =====================================================================
# VENDOR RISK SCORECARD SCHEMAS
# =====================================================================

class VendorRiskScorecardCreate(BaseSchema):
    vendor_id: str
    vendor_name: str = Field(..., max_length=255)
    assessment_date: datetime
    financial_health_score: Decimal | None = None
    operational_reliability_score: Decimal | None = None
    quality_score: Decimal | None = None
    delivery_performance_score: Decimal | None = None
    compliance_score: Decimal | None = None
    esg_score: Decimal | None = None
    overall_risk_score: Decimal
    risk_level: Literal["low", "medium", "high", "critical"]
    key_risks: list[str] = Field(default_factory=list)
    mitigation_actions: list[str] = Field(default_factory=list)
    contract_expiry_date: datetime | None = None
    spend_annual: Decimal | None = None
    single_source: bool = False


class VendorRiskScorecardResponse(BaseSchema):
    id: str
    vendor_id: str
    vendor_name: str
    assessment_date: str | None = None
    financial_health_score: Decimal | None = None
    operational_reliability_score: Decimal | None = None
    quality_score: Decimal | None = None
    delivery_performance_score: Decimal | None = None
    compliance_score: Decimal | None = None
    esg_score: Decimal | None = None
    overall_risk_score: Decimal | None = None
    risk_level: str
    key_risks: list[str] = Field(default_factory=list)
    mitigation_actions: list[str] = Field(default_factory=list)
    contract_expiry_date: str | None = None
    spend_annual: Decimal | None = None
    single_source: bool = False
    created_at: datetime
    updated_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _map_orm_fields(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
            mapped["risk_level"] = mapped.get("risk_rating", "low")
        else:
            return data
        mapped.setdefault("assessment_date", None)
        mapped.setdefault("financial_health_score", None)
        mapped.setdefault("operational_reliability_score", None)
        mapped.setdefault("quality_score", None)
        mapped.setdefault("delivery_performance_score", None)
        mapped.setdefault("compliance_score", None)
        mapped.setdefault("esg_score", None)
        mapped.setdefault("overall_risk_score", None)
        mapped.setdefault("key_risks", [])
        mapped.setdefault("mitigation_actions", [])
        mapped.setdefault("contract_expiry_date", None)
        mapped.setdefault("spend_annual", None)
        mapped.setdefault("single_source", False)
        return mapped


# =====================================================================
# RESILIENCE CALCULATION REQUEST/RESPONSE SCHEMAS
# =====================================================================

class ResilienceMetricsCalculateRequest(BaseSchema):
    hasBackupGenerator: bool = True
    hasUps: bool = True
    activePoliciesCount: int = 3
    evidenceCoveragePercent: float = 78.0
    averageOutageDurationHours: float = 2.4
    mttrMinutes: int = 45
    powerQualityScore: float = 88.0


class ResilienceMetricsCalculateResponse(BaseSchema):
    overallScore: int
    electricalResilience: int
    productionResilience: int
    backupPowerReadiness: int
    equipmentResilience: int
    powerQualityReadiness: int
    insuranceReadiness: int
    recoverySpeedReadiness: int
    evidenceVaultReadiness: int
    lastAssessedAt: str
    keyVulnerabilities: list[str]
    recommendedImprovements: list[str]


class WhatIfCompareRequest(BaseSchema):
    durationHours: float = 3.0


class WhatIfCompareResponse(BaseSchema):
    results: list[dict]


class DigitalTwinSimulateRequest(BaseSchema):
    lineId: str
    nominalUnitsPerHour: float
    activeMachines: int
    outageDurationHours: float
    backupCapacityKva: float | None = None
    restartPurgeMinutes: int
    scrapPerMachineKg: float
    shiftHours: float
    operatorsPerMachine: int
    sellingPricePerUnitInr: float
    variableCostPerUnitInr: float


class DigitalTwinSimulateResponse(BaseSchema):
    actualOutputUnits: int
    expectedNominalUnits: int
    outputDeficitUnits: int
    scrapIncurredKg: int
    labourCostInr: int
    netMarginLostInr: int
    restartRecoveryMinutes: int


class BackupOptimizeRequest(BaseSchema):
    totalGeneratorCapacityKva: float = 750.0


class BackupOptimizeResponse(BaseSchema):
    criticalLoadPreservedKw: float
    backupDurationHoursAtFullTank: float
    hourlyFuelBurnLiters: int
    loadAllocations: list[dict]


class CarbonImpactCalculateRequest(BaseSchema):
    outageDurationHours: float
    scrapKg: float = 45.0


class CarbonImpactCalculateResponse(BaseSchema):
    incidentId: str
    generatorFuelLiters: int
    generatorCarbonEmissionKgCo2: int
    wastedMaterialKg: float
    materialScrapEmbodiedCo2Kg: int
    avoidedGridEnergyKwh: int
    avoidedGridCarbonKgCo2: int
    netAdditionalCarbonKgCo2: int
    equivalentTreesOffsetNeeded: int
