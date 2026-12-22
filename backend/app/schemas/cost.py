"""
Cost Configuration Schemas - Stage 4
====================================
Matches frontend cost configuration types and API contracts
"""

from datetime import datetime
from decimal import Decimal
from typing import Any, Literal
from pydantic import BaseModel, Field, ConfigDict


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
# EVIDENCE DOCUMENT SCHEMAS
# =====================================================================

class EvidenceDocumentCreate(BaseSchema):
    claim_assessment_id: str | None = None
    outage_report_id: str | None = None
    document_type: Literal["invoice", "receipt", "quote", "assessment_report", "photo", "video", "email", "letter", "contract", "other"]
    title: str = Field(..., max_length=255)
    description: str | None = None
    file_url: str
    file_name: str
    file_size: int | None = None
    mime_type: str | None = None
    captured_at: datetime | None = None
    captured_by: str | None = None
    verified: bool = False
    verified_by: str | None = None
    verified_at: datetime | None = None
    tags: list[str] = Field(default_factory=list)
    metadata: dict | None = None


class EvidenceDocumentResponse(BaseSchema):
    id: str
    claim_assessment_id: str | None
    outage_report_id: str | None
    document_type: str
    title: str
    description: str | None
    file_url: str
    file_name: str
    file_size: int | None
    mime_type: str | None
    captured_at: datetime | None
    captured_by: str | None
    verified: bool
    verified_by: str | None
    verified_at: datetime | None
    tags: list[str]
    metadata: dict | None
    uploaded_at: datetime


# =====================================================================
# SUPPLIER QUOTE ITEM SCHEMAS
# =====================================================================

class SupplierQuoteItemCreate(BaseSchema):
    evidence_document_id: str | None = None
    supplier_name: str = Field(..., max_length=255)
    supplier_contact: str | None = None
    item_description: str
    quantity: Decimal
    unit: str | None = None
    unit_price: Decimal
    currency: str = "INR"
    total_price: Decimal
    quote_date: datetime
    valid_until: datetime | None = None
    terms_conditions: str | None = None
    lead_time_days: int | None = None
    warranty_period_months: int | None = None
    is_selected: bool = False


class SupplierQuoteItemResponse(BaseSchema):
    id: str
    evidence_document_id: str | None
    supplier_name: str
    supplier_contact: str | None
    item_description: str
    quantity: Decimal
    unit: str | None
    unit_price: Decimal
    currency: str
    total_price: Decimal
    quote_date: datetime
    valid_until: datetime | None
    terms_conditions: str | None
    lead_time_days: int | None
    warranty_period_months: int | None
    is_selected: bool
    created_at: datetime
    updated_at: datetime


# =====================================================================
# COST ITEM SCHEMAS
# =====================================================================

class CostItemCreate(BaseSchema):
    industry_id: str | None = None
    category: Literal["equipment", "material", "labor", "tooling", "service", "overhead", "contingency"]
    subcategory: str | None = None
    item_code: str | None = Field(None, max_length=50)
    item_name: str = Field(..., max_length=255)
    description: str | None = None
    unit: str | None = None
    base_rate: Decimal
    currency: str = "INR"
    rate_source: str | None = None
    effective_from: datetime
    effective_to: datetime | None = None
    region: str | None = None
    tags: list[str] = Field(default_factory=list)
    validation_rules: dict | None = None
    depends_on: list[str] = Field(default_factory=list)
    is_active: bool = True


class CostItemResponse(BaseSchema):
    id: str
    industry_id: str | None
    category: str
    subcategory: str | None
    item_code: str | None
    item_name: str
    description: str | None
    unit: str | None
    base_rate: Decimal
    currency: str
    rate_source: str | None
    effective_from: datetime
    effective_to: datetime | None
    region: str | None
    tags: list[str]
    validation_rules: dict | None
    depends_on: list[str]
    is_active: bool
    created_at: datetime
    updated_at: datetime


# =====================================================================
# EQUIPMENT ASSET SCHEMAS
# =====================================================================

class EquipmentAssetCreate(BaseSchema):
    organization_id: str
    facility_id: str | None = None
    asset_tag: str = Field(..., max_length=100)
    name: str = Field(..., max_length=255)
    category: Literal["transformer", "switchgear", "ups", "generator", "motor", "drive", "panel", "cable", "protection", "metering", "cooling", "other"]
    subcategory: str | None = None
    manufacturer: str | None = None
    model: str | None = None
    serial_number: str | None = None
    rated_capacity: Decimal | None = None
    rated_voltage: Decimal | None = None
    rated_current: Decimal | None = None
    installation_date: datetime | None = None
    purchase_cost: Decimal | None = None
    currency: str = "INR"
    depreciation_method: Literal["straight_line", "declining_balance", "units_of_production"] = "straight_line"
    useful_life_years: int | None = None
    salvage_value: Decimal | None = None
    current_book_value: Decimal | None = None
    location: str | None = None
    criticality: Literal["low", "medium", "high", "critical"] = "medium"
    maintenance_interval_days: int | None = None
    last_maintenance_date: datetime | None = None
    next_maintenance_date: datetime | None = None
    warranty_expiry_date: datetime | None = None
    status: Literal["active", "maintenance", "retired", "disposed", "spare"] = "active"
    specifications: dict | None = None
    documents: list[str] = Field(default_factory=list)


class EquipmentAssetResponse(BaseSchema):
    id: str
    organization_id: str
    facility_id: str | None
    asset_tag: str
    name: str
    category: str
    subcategory: str | None
    manufacturer: str | None
    model: str | None
    serial_number: str | None
    rated_capacity: Decimal | None
    rated_voltage: Decimal | None
    rated_current: Decimal | None
    installation_date: datetime | None
    purchase_cost: Decimal | None
    currency: str
    depreciation_method: str
    useful_life_years: int | None
    salvage_value: Decimal | None
    current_book_value: Decimal | None
    location: str | None
    criticality: str
    maintenance_interval_days: int | None
    last_maintenance_date: datetime | None
    next_maintenance_date: datetime | None
    warranty_expiry_date: datetime | None
    status: str
    specifications: dict | None
    documents: list[str]
    created_at: datetime
    updated_at: datetime


# =====================================================================
# LABOUR RATE CONFIG SCHEMAS
# =====================================================================

class LabourRateConfigCreate(BaseSchema):
    organization_id: str | None = None
    region: str | None = None
    role: str = Field(..., max_length=100)
    skill_level: Literal["apprentice", "junior", "senior", "expert", "supervisor", "manager"]
    base_rate_per_hour: Decimal
    currency: str = "INR"
    overtime_multiplier: Decimal = Decimal("1.5")
    holiday_multiplier: Decimal = Decimal("2.0")
    night_shift_allowance: Decimal = Decimal("0")
    travel_allowance_per_km: Decimal = Decimal("0")
    per_diem: Decimal = Decimal("0")
    effective_from: datetime
    effective_to: datetime | None = None
    source: str | None = None
    is_active: bool = True


class LabourRateConfigResponse(BaseSchema):
    id: str
    organization_id: str | None
    region: str | None
    role: str
    skill_level: str
    base_rate_per_hour: Decimal
    currency: str
    overtime_multiplier: Decimal
    holiday_multiplier: Decimal
    night_shift_allowance: Decimal
    travel_allowance_per_km: Decimal
    per_diem: Decimal
    effective_from: datetime
    effective_to: datetime | None
    source: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime


# =====================================================================
# TOOLING ASSET SCHEMAS
# =====================================================================

class ToolingAssetCreate(BaseSchema):
    organization_id: str
    facility_id: str | None = None
    tool_tag: str = Field(..., max_length=100)
    name: str = Field(..., max_length=255)
    category: Literal["mould", "die", "fixture", "jig", "gauge", "cutting_tool", "measuring_instrument", "test_equipment", "hand_tool", "power_tool", "other"]
    subcategory: str | None = None
    manufacturer: str | None = None
    model: str | None = None
    serial_number: str | None = None
    specification: str | None = None
    cavity_count: int | None = None
    rated_life_cycles: int | None = None
    current_cycles: int = 0
    purchase_cost: Decimal | None = None
    currency: str = "INR"
    depreciation_method: Literal["straight_line", "per_cycle", "hours_based"] = "straight_line"
    useful_life_cycles: int | None = None
    salvage_value: Decimal | None = None
    current_book_value: Decimal | None = None
    location: str | None = None
    criticality: Literal["low", "medium", "high", "critical"] = "medium"
    maintenance_interval_cycles: int | None = None
    last_maintenance_date: datetime | None = None
    next_maintenance_date: datetime | None = None
    status: Literal["active", "maintenance", "retired", "disposed", "spare"] = "active"
    associated_equipment: list[str] = Field(default_factory=list)
    documents: list[str] = Field(default_factory=list)


class ToolingAssetResponse(BaseSchema):
    id: str
    organization_id: str
    facility_id: str | None
    tool_tag: str
    name: str
    category: str
    subcategory: str | None
    manufacturer: str | None
    model: str | None
    serial_number: str | None
    specification: str | None
    cavity_count: int | None
    rated_life_cycles: int | None
    current_cycles: int
    purchase_cost: Decimal | None
    currency: str
    depreciation_method: str
    useful_life_cycles: int | None
    salvage_value: Decimal | None
    current_book_value: Decimal | None
    location: str | None
    criticality: str
    maintenance_interval_cycles: int | None
    last_maintenance_date: datetime | None
    next_maintenance_date: datetime | None
    status: str
    associated_equipment: list[str]
    documents: list[str]
    created_at: datetime
    updated_at: datetime


# =====================================================================
# MATERIAL PRICE CONFIG SCHEMAS
# =====================================================================

class MaterialPriceConfigCreate(BaseSchema):
    material_code: str = Field(..., max_length=50)
    material_name: str = Field(..., max_length=255)
    category: str | None = None
    grade: str | None = None
    unit: str = Field(..., max_length=20)
    base_price: Decimal
    currency: str = "INR"
    price_source: str | None = None
    region: str | None = None
    effective_from: datetime
    effective_to: datetime | None = None
    min_order_quantity: Decimal | None = None
    lead_time_days: int | None = None
    supplier_ids: list[str] = Field(default_factory=list)
    quality_specs: dict | None = None
    is_active: bool = True


class MaterialPriceConfigResponse(BaseSchema):
    id: str
    material_code: str
    material_name: str
    category: str | None
    grade: str | None
    unit: str
    base_price: Decimal
    currency: str
    price_source: str | None
    region: str | None
    effective_from: datetime
    effective_to: datetime | None
    min_order_quantity: Decimal | None
    lead_time_days: int | None
    supplier_ids: list[str]
    quality_specs: dict | None
    is_active: bool
    created_at: datetime
    updated_at: datetime


# =====================================================================
# PRODUCTION RATE CONFIG SCHEMAS
# =====================================================================

class ProductionRateConfigCreate(BaseSchema):
    industry_id: str
    product_code: str = Field(..., max_length=50)
    product_name: str = Field(..., max_length=255)
    category: str | None = None
    unit: str = Field(..., max_length=20)
    standard_rate_per_hour: Decimal
    setup_time_minutes: int = 0
    changeover_time_minutes: int = 0
    efficiency_factor: Decimal = Decimal("1.0")
    scrap_rate_percent: Decimal = Decimal("0")
    rework_rate_percent: Decimal = Decimal("0")
    labor_hours_per_unit: Decimal | None = None
    machine_hours_per_unit: Decimal | None = None
    material_kg_per_unit: Decimal | None = None
    energy_kwh_per_unit: Decimal | None = None
    effective_from: datetime
    effective_to: datetime | None = None
    shift_pattern: str | None = None
    is_active: bool = True


class ProductionRateConfigResponse(BaseSchema):
    id: str
    industry_id: str
    product_code: str
    product_name: str
    category: str | None
    unit: str
    standard_rate_per_hour: Decimal
    setup_time_minutes: int
    changeover_time_minutes: int
    efficiency_factor: Decimal
    scrap_rate_percent: Decimal
    rework_rate_percent: Decimal
    labor_hours_per_unit: Decimal | None
    machine_hours_per_unit: Decimal | None
    material_kg_per_unit: Decimal | None
    energy_kwh_per_unit: Decimal | None
    effective_from: datetime
    effective_to: datetime | None
    shift_pattern: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime


# =====================================================================
# VALUE HISTORY ENTRY SCHEMAS
# =====================================================================

class ValueHistoryEntryCreate(BaseSchema):
    entity_type: Literal["cost_item", "equipment_asset", "tooling_asset", "material_price", "production_rate", "labour_rate"]
    entity_id: str
    field_name: str
    old_value: str | None = None
    new_value: str
    changed_by: str
    change_reason: str | None = None
    approval_status: Literal["pending", "approved", "rejected"] = "pending"
    approved_by: str | None = None
    approved_at: datetime | None = None


class ValueHistoryEntryResponse(BaseSchema):
    id: str
    entity_type: str
    entity_id: str
    field_name: str
    old_value: str | None
    new_value: str
    changed_by: str
    change_reason: str | None
    approval_status: str
    approved_by: str | None
    approved_at: datetime | None
    created_at: datetime


# =====================================================================
# CALCULATION TRACE ITEM SCHEMAS
# =====================================================================

class CalculationTraceItemCreate(BaseSchema):
    calculation_id: str
    step_number: int
    step_name: str
    formula: str
    input_values: dict
    output_value: Decimal
    unit: str | None = None
    description: str | None = None
    references: list[str] = Field(default_factory=list)
    assumptions: list[str] = Field(default_factory=list)


class CalculationTraceItemResponse(BaseSchema):
    id: str
    calculation_id: str
    step_number: int
    step_name: str
    formula: str
    input_values: dict
    output_value: Decimal
    unit: str | None
    description: str | None
    references: list[str]
    assumptions: list[str]
    created_at: datetime


# =====================================================================
# NET ECONOMIC IMPACT SUMMARY SCHEMAS
# =====================================================================

class NetEconomicImpactSummaryCreate(BaseSchema):
    outage_report_id: str
    facility_id: str
    assessment_period_start: datetime
    assessment_period_end: datetime

    # Direct losses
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

    # Indirect/Consequential
    lost_profit: Decimal = Decimal("0")
    market_share_loss: Decimal = Decimal("0")
    customer_goodwill_loss: Decimal = Decimal("0")

    # Recoveries
    insurance_recovery: Decimal = Decimal("0")
    compensation_claimed: Decimal = Decimal("0")
    compensation_received: Decimal = Decimal("0")
    tax_benefits: Decimal = Decimal("0")

    # Totals
    total_direct_loss: Decimal = Decimal("0")
    total_indirect_loss: Decimal = Decimal("0")
    total_recoveries: Decimal = Decimal("0")
    net_economic_impact: Decimal = Decimal("0")

    currency: str = "INR"
    calculation_methodology: str | None = None
    confidence_level: Decimal | None = None
    prepared_by: str | None = None
    reviewed_by: str | None = None


class NetEconomicImpactSummaryResponse(BaseSchema):
    id: str
    outage_report_id: str
    facility_id: str
    assessment_period_start: datetime
    assessment_period_end: datetime

    production_loss: Decimal
    raw_material_loss: Decimal
    equipment_damage: Decimal
    labor_cost: Decimal
    quality_loss: Decimal
    penalty_charges: Decimal
    overtime_cost: Decimal
    expediting_cost: Decimal
    scrap_cost: Decimal
    rework_cost: Decimal
    tooling_damage: Decimal
    mold_damage: Decimal
    product_spoilage: Decimal
    regulatory_fines: Decimal
    reputation_impact: Decimal
    other_losses: Decimal

    lost_profit: Decimal
    market_share_loss: Decimal
    customer_goodwill_loss: Decimal

    insurance_recovery: Decimal
    compensation_claimed: Decimal
    compensation_received: Decimal
    tax_benefits: Decimal

    total_direct_loss: Decimal
    total_indirect_loss: Decimal
    total_recoveries: Decimal
    net_economic_impact: Decimal

    currency: str
    calculation_methodology: str | None
    confidence_level: Decimal | None
    prepared_by: str | None
    reviewed_by: str | None
    created_at: datetime
    updated_at: datetime