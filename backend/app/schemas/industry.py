"""
Industry Schemas - Stage 4
==========================
Matches frontend industry types and API contracts
"""

from datetime import datetime
from decimal import Decimal
from typing import Any, ClassVar, Literal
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
# INDUSTRY PROFILE SCHEMAS
# =====================================================================

class IndustryBranchCreate(BaseSchema):
    industry_id: str
    name: str = Field(..., max_length=100)
    description: str | None = None
    is_active: bool = True
    display_order: int = 0


class IndustryBranchResponse(BaseSchema):
    id: str
    industry_id: str
    name: str
    description: str | None
    is_active: bool
    display_order: int
    created_at: datetime


class IndustryProfileCreate(BaseSchema):
    id: str = Field(..., max_length=50)
    name: str = Field(..., max_length=255)
    description: str | None = None
    code: str | None = Field(None, max_length=20)
    is_active: bool = True
    display_order: int = 0
    typical_voltage_level: str | None = None
    typical_load_profile: str | None = None
    critical_equipment: list[str] = Field(default_factory=list)
    key_dependencies: list[str] = Field(default_factory=list)
    risk_factors: list[str] = Field(default_factory=list)
    regulatory_requirements: list[str] = Field(default_factory=list)
    typical_outage_duration_hours: Decimal | None = None
    typical_outage_frequency_per_year: int | None = None
    cost_per_hour_downtime: Decimal | None = None
    backup_power_requirements: dict | None = None
    equipment_specs: list[dict] = Field(default_factory=list)
    dependencies: list[dict] = Field(default_factory=list)


class IndustryProfileUpdate(BaseSchema):
    name: str | None = None
    description: str | None = None
    code: str | None = None
    is_active: bool | None = None
    display_order: int | None = None
    typical_voltage_level: str | None = None
    typical_load_profile: str | None = None
    critical_equipment: list[str] | None = None
    key_dependencies: list[str] | None = None
    risk_factors: list[str] | None = None
    regulatory_requirements: list[str] | None = None
    typical_outage_duration_hours: Decimal | None = None
    typical_outage_frequency_per_year: int | None = None
    cost_per_hour_downtime: Decimal | None = None
    backup_power_requirements: dict | None = None
    equipment_specs: list[dict] | None = None
    dependencies: list[dict] | None = None


class IndustryProfileResponse(BaseSchema):
    id: str
    name: str
    description: str | None
    code: str | None
    is_active: bool
    display_order: int = 0
    typical_voltage_level: str | None = None
    typical_load_profile: str | None = None
    critical_equipment: list[str] = Field(default_factory=list)
    key_dependencies: list[str] = Field(default_factory=list)
    risk_factors: list[str] = Field(default_factory=list)
    regulatory_requirements: list[str] = Field(default_factory=list)
    typical_outage_duration_hours: Decimal | None = None
    typical_outage_frequency_per_year: int | None = None
    cost_per_hour_downtime: Decimal | None = None
    backup_power_requirements: dict | None = None
    equipment_specs: list[dict] = Field(default_factory=list)
    dependencies: list[dict] = Field(default_factory=list)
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
            mapped["is_active"] = mapped.get("is_custom", False)
        else:
            return data
        for field in (
            "display_order", "typical_voltage_level", "typical_load_profile",
            "typical_outage_duration_hours", "typical_outage_frequency_per_year",
            "cost_per_hour_downtime", "backup_power_requirements",
            "regulatory_requirements",
        ):
            mapped.setdefault(field, None if field not in (
                "critical_equipment", "key_dependencies", "risk_factors",
                "regulatory_requirements", "equipment_specs", "dependencies",
            ) else [])
        mapped["display_order"] = mapped.get("display_order") or 0
        return mapped


# =====================================================================
# EQUIPMENT SPEC SCHEMAS
# =====================================================================

class EquipmentSpecCreate(BaseSchema):
    industry_id: str
    equipment_name: str = Field(..., max_length=255)
    equipment_type: str | None = None
    manufacturer: str | None = None
    model: str | None = None
    rated_capacity: Decimal | None = None
    rated_voltage: Decimal | None = None
    rated_current: Decimal | None = None
    power_factor: Decimal | None = None
    efficiency: Decimal | None = None
    operating_hours_per_year: int | None = None
    maintenance_interval_hours: int | None = None
    criticality: Literal["low", "medium", "high", "critical"] = "medium"
    specifications: dict | None = None


class EquipmentSpecResponse(BaseSchema):
    id: str
    industry_id: str
    equipment_name: str
    equipment_type: str | None
    manufacturer: str | None
    model: str | None
    rated_capacity: Decimal | None
    rated_voltage: Decimal | None
    rated_current: Decimal | None
    power_factor: Decimal | None
    efficiency: Decimal | None
    operating_hours_per_year: int | None
    maintenance_interval_hours: int | None
    criticality: str
    specifications: dict | None
    created_at: datetime


# =====================================================================
# INDUSTRY RISK FACTOR SCHEMAS
# =====================================================================

class IndustryRiskFactorCreate(BaseSchema):
    industry_id: str
    factor_name: str = Field(..., max_length=255)
    factor_category: str | None = None
    severity: Literal["low", "medium", "high", "critical"] = "medium"
    probability: Decimal | None = None
    impact_score: Decimal | None = None
    mitigation_measures: list[str] = Field(default_factory=list)
    reference_standard: str | None = None


class IndustryRiskFactorResponse(BaseSchema):
    id: str
    industry_id: str
    factor_name: str
    factor_category: str | None
    severity: str
    probability: Decimal | None
    impact_score: Decimal | None
    mitigation_measures: list[str]
    reference_standard: str | None
    created_at: datetime


# =====================================================================
# COST CONFIGURATION SCHEMAS
# =====================================================================

class CostConfigurationCreate(BaseSchema):
    industry_id: str
    section: Literal["A", "B", "C", "D", "E", "F", "G"]
    subsection: str | None = None
    item_name: str = Field(..., max_length=255)
    item_code: str | None = None
    unit: str | None = None
    base_rate: Decimal | None = None
    currency: str = "INR"
    rate_source: str | None = None
    effective_from: datetime | None = None
    effective_to: datetime | None = None
    validation_rules: dict | None = None
    depends_on: list[str] = Field(default_factory=list)
    is_active: bool = True


class CostConfigurationResponse(BaseSchema):
    id: str
    industry_id: str
    section: str
    subsection: str | None
    item_name: str
    item_code: str | None
    unit: str | None
    base_rate: Decimal | None
    currency: str
    rate_source: str | None
    effective_from: datetime | None
    effective_to: datetime | None
    validation_rules: dict | None
    depends_on: list[str]
    is_active: bool
    created_at: datetime
    updated_at: datetime


# =====================================================================
# DYNAMIC INDUSTRY OUTAGE DATA SCHEMAS
# =====================================================================

class DynamicIndustryOutageDataCreate(BaseSchema):
    outage_report_id: str
    industry_id: str

    # Automotive Manufacturing
    auto_line_stopped: bool | None = None
    auto_vehicles_affected: int | None = None
    auto_vehicle_type: str | None = None
    auto_paint_booth_affected: bool | None = None
    auto_weld_line_affected: bool | None = None
    auto_assembly_line_affected: bool | None = None
    auto_quality_hold_units: int | None = None
    auto_perishable_tooling: bool | None = None

    # Plastic Injection Moulding
    plastic_moulds_in_machine: int | None = None
    plastic_mould_type: str | None = None
    plastic_material_type: str | None = None
    plastic_material_kg_in_hopper: Decimal | None = None
    plastic_cycle_time_seconds: Decimal | None = None
    plastic_parts_per_cycle: int | None = None
    plastic_scrap_rate_percent: Decimal | None = None
    plastic_hot_runner_system: bool | None = None
    plastic_cooling_time_seconds: Decimal | None = None

    # Cold Storage
    cold_storage_temp_target: Decimal | None = None
    cold_storage_temp_actual: Decimal | None = None
    cold_storage_product_type: str | None = None
    cold_storage_volume_m3: Decimal | None = None
    cold_storage_product_value_per_kg: Decimal | None = None
    cold_storage_door_open_duration_min: int | None = None
    cold_storage_recovery_time_hours: Decimal | None = None
    cold_storage_alert_triggered: bool | None = None

    # Data Centre
    dc_tier_level: int | None = None
    dc_rack_count_affected: int | None = None
    dc_power_density_kw_per_rack: Decimal | None = None
    dc_ups_runtime_minutes: int | None = None
    dc_generator_start_time_seconds: int | None = None
    dc_cooling_redundancy: str | None = None
    dc_sla_availability_target: Decimal | None = None
    dc_critical_load_kw: Decimal | None = None

    # Pharmaceutical Manufacturing
    pharma_batch_id: str | None = None
    pharma_product_name: str | None = None
    pharma_batch_stage: str | None = None
    pharma_gmp_critical: bool | None = None
    pharma_sterile_area_affected: bool | None = None
    pharma_environmental_monitoring: bool | None = None
    pharma_qc_hold_required: bool | None = None
    pharma_regulatory_notification: bool | None = None
    pharma_stability_studies_impacted: bool | None = None


class DynamicIndustryOutageDataResponse(BaseSchema):
    id: str
    outage_report_id: str
    industry_id: str

    # Automotive Manufacturing
    auto_line_stopped: bool | None = None
    auto_vehicles_affected: int | None = None
    auto_vehicle_type: str | None = None
    auto_paint_booth_affected: bool | None = None
    auto_weld_line_affected: bool | None = None
    auto_assembly_line_affected: bool | None = None
    auto_quality_hold_units: int | None = None
    auto_perishable_tooling: bool | None = None

    # Plastic Injection Moulding
    plastic_moulds_in_machine: int | None = None
    plastic_mould_type: str | None = None
    plastic_material_type: str | None = None
    plastic_material_kg_in_hopper: Decimal | None = None
    plastic_cycle_time_seconds: Decimal | None = None
    plastic_parts_per_cycle: int | None = None
    plastic_scrap_rate_percent: Decimal | None = None
    plastic_hot_runner_system: bool | None = None
    plastic_cooling_time_seconds: Decimal | None = None

    # Cold Storage
    cold_storage_temp_target: Decimal | None = None
    cold_storage_temp_actual: Decimal | None = None
    cold_storage_product_type: str | None = None
    cold_storage_volume_m3: Decimal | None = None
    cold_storage_product_value_per_kg: Decimal | None = None
    cold_storage_door_open_duration_min: int | None = None
    cold_storage_recovery_time_hours: Decimal | None = None
    cold_storage_alert_triggered: bool | None = None

    # Data Centre
    dc_tier_level: int | None = None
    dc_rack_count_affected: int | None = None
    dc_power_density_kw_per_rack: Decimal | None = None
    dc_ups_runtime_minutes: int | None = None
    dc_generator_start_time_seconds: int | None = None
    dc_cooling_redundancy: str | None = None
    dc_sla_availability_target: Decimal | None = None
    dc_critical_load_kw: Decimal | None = None

    # Pharmaceutical Manufacturing
    pharma_batch_id: str | None = None
    pharma_product_name: str | None = None
    pharma_batch_stage: str | None = None
    pharma_gmp_critical: bool | None = None
    pharma_sterile_area_affected: bool | None = None
    pharma_environmental_monitoring: bool | None = None
    pharma_qc_hold_required: bool | None = None
    pharma_regulatory_notification: bool | None = None
    pharma_stability_studies_impacted: bool | None = None

    custom_details: dict | None = None
    created_at: datetime
    updated_at: datetime

    SECTOR_FIELDS: ClassVar[tuple[str, ...]] = (
        "auto_line_stopped", "auto_vehicles_affected", "auto_vehicle_type",
        "auto_paint_booth_affected", "auto_weld_line_affected",
        "auto_assembly_line_affected", "auto_quality_hold_units",
        "auto_perishable_tooling", "plastic_moulds_in_machine",
        "plastic_mould_type", "plastic_material_type",
        "plastic_material_kg_in_hopper", "plastic_cycle_time_seconds",
        "plastic_parts_per_cycle", "plastic_scrap_rate_percent",
        "plastic_hot_runner_system", "plastic_cooling_time_seconds",
        "cold_storage_temp_target", "cold_storage_temp_actual",
        "cold_storage_product_type", "cold_storage_volume_m3",
        "cold_storage_product_value_per_kg",
        "cold_storage_door_open_duration_min",
        "cold_storage_recovery_time_hours", "cold_storage_alert_triggered",
        "dc_tier_level", "dc_rack_count_affected",
        "dc_power_density_kw_per_rack", "dc_ups_runtime_minutes",
        "dc_generator_start_time_seconds", "dc_cooling_redundancy",
        "dc_sla_availability_target", "dc_critical_load_kw",
        "pharma_batch_id", "pharma_product_name", "pharma_batch_stage",
        "pharma_gmp_critical", "pharma_sterile_area_affected",
        "pharma_environmental_monitoring", "pharma_qc_hold_required",
        "pharma_regulatory_notification",
        "pharma_stability_studies_impacted",
    )

    @model_validator(mode="before")
    @classmethod
    def _map_custom_details(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
            mapped["outage_report_id"] = mapped.get("outage_id")
            details = mapped.get("custom_details") or {}
            for field in cls.SECTOR_FIELDS:
                mapped.setdefault(field, details.get(field))
        else:
            return data
        mapped.setdefault("custom_details", None)
        return mapped


# =====================================================================
# COMPREHENSIVE OUTAGE IMPACT SCHEMAS
# =====================================================================

class ComprehensiveOutageImpactCreate(BaseSchema):
    outage_report_id: str
    industry_id: str

    production_loss: Decimal = Decimal("0")
    raw_material_loss: Decimal = Decimal("0")
    equipment_damage: Decimal = Decimal("0")
    labor_cost: Decimal = Decimal("0")
    quality_loss: Decimal = Decimal("0")
    penalty_charges: Decimal = Decimal("0")
    overtime_cost: Decimal = Decimal("0")
    expediting_cost: Decimal = Decimal("0")
    scrap_cost: Decimal = Decimal("0")
    rework_cost: Decimal = Decimal("0")
    tooling_damage: Decimal = Decimal("0")
    mold_damage: Decimal = Decimal("0")
    product_spoilage: Decimal = Decimal("0")
    regulatory_fines: Decimal = Decimal("0")
    reputation_impact: Decimal = Decimal("0")
    other_losses: Decimal = Decimal("0")
    total_direct_loss: Decimal = Decimal("0")
    total_indirect_loss: Decimal = Decimal("0")
    calculation_log: list[dict] = Field(default_factory=list)


class ComprehensiveOutageImpactResponse(BaseSchema):
    id: str
    outage_report_id: str
    industry_id: str

    production_loss: float = 0.0
    raw_material_loss: Decimal = Decimal("0")
    equipment_damage: Decimal = Decimal("0")
    labor_cost: Decimal = Decimal("0")
    quality_loss: Decimal = Decimal("0")
    penalty_charges: Decimal = Decimal("0")
    overtime_cost: Decimal = Decimal("0")
    expediting_cost: Decimal = Decimal("0")
    scrap_cost: Decimal = Decimal("0")
    rework_cost: Decimal = Decimal("0")
    tooling_damage: Decimal = Decimal("0")
    mold_damage: Decimal = Decimal("0")
    product_spoilage: Decimal = Decimal("0")
    regulatory_fines: Decimal = Decimal("0")
    reputation_impact: Decimal = Decimal("0")
    other_losses: Decimal = Decimal("0")
    total_direct_loss: Decimal = Decimal("0")
    total_indirect_loss: Decimal = Decimal("0")
    calculation_log: list[dict] = Field(default_factory=list)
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
            name_map = {
                "production_loss": "production_loss_inr",
                "raw_material_loss": "material_loss_inr",
                "equipment_damage": "equipment_damage_inr",
                "labor_cost": "labour_cost_inr",
                "quality_loss": "scrap_loss_inr",
                "overtime_cost": "overtime_inr",
                "expediting_cost": "emergency_cost_inr",
                "scrap_cost": "scrap_loss_inr",
                "rework_cost": "repair_cost_inr",
                "product_spoilage": "spoilage_loss_inr",
                "regulatory_fines": "regulatory_fines",
            }
            for response_field, orm_field in name_map.items():
                mapped.setdefault(response_field, mapped.get(orm_field, Decimal("0")) or Decimal("0"))
        else:
            return data
        mapped.setdefault("calculation_log", [])
        return mapped


class CalculateImpactRequest(BaseSchema):
    outage_report_id: str
    industry_id: str
    duration_minutes: float = 120.0
    facility_id: str = "fac-main"
    units_per_hour: float = 1.0
    unit_price: float = 100000.0
    margin_percent: float = 65.0
    hourly_worker_cost: float = 3500.0
    generator_burn_rate: float = 4500.0
    restart_base_cost: float = 25000.0
    dynamic_inputs: dict[str, Any] = Field(default_factory=dict)
    save_to_db: bool = True


class CalculateImpactResponse(BaseSchema):
    id: str
    outage_id: str
    facility_id: str
    industry_id: str
    duration_hours: float
    production_loss_inr: float
    material_loss_inr: float
    scrap_loss_inr: float
    spoilage_loss_inr: float
    equipment_damage_inr: float
    repair_cost_inr: float
    labour_cost_inr: float
    restart_cost_inr: float
    cleaning_cost_inr: float
    energy_cost_inr: float
    generator_cost_inr: float
    emergency_cost_inr: float
    transportation_cost_inr: float
    overtime_inr: float
    delayed_revenue_inr: float
    contribution_margin_impact_inr: float
    estimated_total_economic_impact_inr: float
    potentially_eligible_insurance_loss_inr: float
    calculation_log: list[dict]
    calculated_at: datetime


# =====================================================================
# ORGANIZATION BUSINESS PROFILE SCHEMAS
# =====================================================================

class OrganizationBusinessProfileCreate(BaseSchema):
    organization_id: str
    # Section A - General
    company_name: str | None = None
    registration_number: str | None = None
    gst_number: str | None = None
    pan_number: str | None = None
    industry_type: str | None = None
    company_size: str | None = None
    annual_revenue: Decimal | None = None
    employee_count: int | None = None
    operating_shifts: int | None = None
    operating_days_per_week: int | None = None

    # Section B - Facility
    facility_count: int | None = None
    total_facility_area_sqm: Decimal | None = None
    facility_owned_leased: str | None = None
    backup_power_capacity_kva: Decimal | None = None
    backup_power_type: str | None = None

    # Section C - Production
    primary_products: list[str] = Field(default_factory=list)
    production_lines_count: int | None = None
    avg_daily_production_volume: Decimal | None = None
    production_unit: str | None = None
    capacity_utilization_percent: Decimal | None = None

    # Section D - Electrical
    connected_load_kva: Decimal | None = None
    contract_demand_kva: Decimal | None = None
    avg_monthly_consumption_kwh: Decimal | None = None
    avg_power_factor: Decimal | None = None
    voltage_level: str | None = None
    tariff_category: str | None = None

    # Section E - Outage History
    outages_last_12_months: int | None = None
    total_outage_duration_hours: Decimal | None = None
    longest_outage_hours: Decimal | None = None
    avg_outage_duration_hours: Decimal | None = None
    outage_causes: list[str] = Field(default_factory=list)

    # Section F - Financial Impact
    estimated_hourly_revenue_loss: Decimal | None = None
    estimated_hourly_production_loss: Decimal | None = None
    inventory_holding_days: int | None = None
    penalty_clauses_exist: bool | None = None
    insurance_coverage: str | None = None

    # Section G - Resilience
    resilience_investment_budget: Decimal | None = None
    resilience_priority_areas: list[str] = Field(default_factory=list)
    existing_resilience_measures: list[str] = Field(default_factory=list)
    target_availability_percent: Decimal | None = None


class OrganizationBusinessProfileResponse(BaseSchema):
    id: str
    organization_id: str

    company_name: str | None
    registration_number: str | None
    gst_number: str | None
    pan_number: str | None
    industry_type: str | None
    company_size: str | None
    annual_revenue: Decimal | None
    employee_count: int | None
    operating_shifts: int | None
    operating_days_per_week: int | None

    facility_count: int | None
    total_facility_area_sqm: Decimal | None
    facility_owned_leased: str | None
    backup_power_capacity_kva: Decimal | None
    backup_power_type: str | None

    primary_products: list[str]
    production_lines_count: int | None
    avg_daily_production_volume: Decimal | None
    production_unit: str | None
    capacity_utilization_percent: Decimal | None

    connected_load_kva: Decimal | None
    contract_demand_kva: Decimal | None
    avg_monthly_consumption_kwh: Decimal | None
    avg_power_factor: Decimal | None
    voltage_level: str | None
    tariff_category: str | None

    outages_last_12_months: int | None
    total_outage_duration_hours: Decimal | None
    longest_outage_hours: Decimal | None
    avg_outage_duration_hours: Decimal | None
    outage_causes: list[str]

    estimated_hourly_revenue_loss: Decimal | None
    estimated_hourly_production_loss: Decimal | None
    inventory_holding_days: int | None
    penalty_clauses_exist: bool | None
    insurance_coverage: str | None

    resilience_investment_budget: Decimal | None
    resilience_priority_areas: list[str]
    existing_resilience_measures: list[str]
    target_availability_percent: Decimal | None

    created_at: datetime
    updated_at: datetime