from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import (
    String, Text, Integer, Float, Boolean, DateTime, ForeignKey, Index, UniqueConstraint
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.sqlite import JSON as SQLiteJSON
from sqlalchemy.dialects.postgresql import JSONB as PostgresJSONB

from app.core.database import Base


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )


class EvidenceDocument(Base, TimestampMixin):
    __tablename__ = "evidence_documents"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False)
    facility_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)

    file_name: Mapped[str] = mapped_column(String(255), nullable=False)
    file_type: Mapped[str] = mapped_column(String(50), nullable=False)
    file_size_kb: Mapped[int] = mapped_column(Integer, nullable=False)
    file_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    document_type: Mapped[str] = mapped_column(String(50), nullable=False)
    vendor_or_issuer: Mapped[str] = mapped_column(String(255), nullable=False)
    document_number: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    document_date: Mapped[str] = mapped_column(String(20), nullable=False)
    expiry_date: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    uploaded_by: Mapped[str] = mapped_column(String(36), nullable=False)
    verification_status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="requires_review"
    )
    verified_by: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    verified_at: Mapped[Optional[str]] = mapped_column(String(30), nullable=True)

    ocr_extracted_data: Mapped[Optional[dict]] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        nullable=True
    )

    __table_args__ = (
        Index("ix_evidence_documents_org_id", "organization_id"),
        Index("ix_evidence_documents_facility_id", "facility_id"),
        Index("ix_evidence_documents_doc_type", "document_type"),
        Index("ix_evidence_documents_verification", "verification_status"),
    )


class SupplierQuoteItem(Base, TimestampMixin):
    __tablename__ = "supplier_quote_items"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    supplier_name: Mapped[str] = mapped_column(String(255), nullable=False)
    price: Mapped[float] = mapped_column(Float, nullable=False)
    unit: Mapped[str] = mapped_column(String(50), nullable=False)
    quote_date: Mapped[str] = mapped_column(String(20), nullable=False)
    po_number: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    is_default: Mapped[bool] = mapped_column(Boolean, default=False)
    evidence_document_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("evidence_documents.id", ondelete="SET NULL"), nullable=True, index=True
    )


class CostItem(Base, TimestampMixin):
    __tablename__ = "cost_items"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False)
    facility_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    industry_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True, index=True)

    category: Mapped[str] = mapped_column(String(20), nullable=False)
    sub_category: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    value: Mapped[float] = mapped_column(Float, nullable=False)
    currency: Mapped[str] = mapped_column(String(3), default="INR")
    unit: Mapped[str] = mapped_column(String(50), nullable=False)

    valid_from: Mapped[str] = mapped_column(String(20), nullable=False)
    valid_until: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)

    source_type: Mapped[str] = mapped_column(String(50), nullable=False)
    source_document_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    invoice_or_po_number: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    document_date: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    supplier_or_vendor: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    evidence_document_ids: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    evidence_strength_score: Mapped[int] = mapped_column(Integer, default=0)

    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="requires_review"
    )
    entered_by: Mapped[str] = mapped_column(String(36), nullable=False)
    verified_by: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    verified_at: Mapped[Optional[str]] = mapped_column(String(30), nullable=True)
    review_due_date: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)

    supplier_quotes: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )

    is_custom: Mapped[bool] = mapped_column(Boolean, default=False)
    template_suggested_value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    is_manual_override: Mapped[bool] = mapped_column(Boolean, default=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    __table_args__ = (
        Index("ix_cost_items_org_id", "organization_id"),
        Index("ix_cost_items_facility_id", "facility_id"),
        Index("ix_cost_items_category", "category"),
        Index("ix_cost_items_status", "status"),
        Index("ix_cost_items_valid_from", "valid_from"),
    )


class EquipmentAsset(Base, TimestampMixin):
    __tablename__ = "equipment_assets"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    facility_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    industry_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True, index=True)

    asset_tag: Mapped[str] = mapped_column(String(100), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    equipment_type: Mapped[str] = mapped_column(String(100), nullable=False)
    manufacturer: Mapped[str] = mapped_column(String(255), nullable=False)
    model: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    category: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    equipment_tag: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    purchase_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    current_replacement_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    replacement_cost_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    book_value_inr: Mapped[float] = mapped_column(Float, nullable=False)
    insured_value_inr: Mapped[float] = mapped_column(Float, nullable=False)
    typical_repair_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    maintenance_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    downtime_cost_per_hour_inr: Mapped[float] = mapped_column(Float, nullable=False)
    hourly_downtime_cost_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    restart_hours_required: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    criticality: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    damage_risk_on_trip: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    has_backup: Mapped[Optional[bool]] = mapped_column(Boolean, nullable=True)
    rental_cost_per_day_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    depreciation_percent_per_year: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    estimated_useful_life_years: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    annual_depreciation_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="requires_review"
    )
    source_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    source_document: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    evidence_document_ids: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    valid_from: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    is_manual_override: Mapped[bool] = mapped_column(Boolean, default=False)
    is_template_overridden: Mapped[bool] = mapped_column(Boolean, default=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    __table_args__ = (
        Index("ix_equipment_assets_org_id", "organization_id"),
        Index("ix_equipment_assets_facility_id", "facility_id"),
        Index("ix_equipment_assets_asset_tag", "asset_tag"),
        Index("ix_equipment_assets_status", "status"),
    )


class LabourRateConfig(Base, TimestampMixin):
    __tablename__ = "labour_rate_configs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    facility_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    industry_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True, index=True)

    role_name: Mapped[str] = mapped_column(String(255), nullable=False)
    role_code: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    department: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    shift_allowance_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    source_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    is_default_role: Mapped[bool] = mapped_column(Boolean, default=False)
    employment_type: Mapped[Optional[str]] = mapped_column(String(30), nullable=True)
    hourly_rate_inr: Mapped[float] = mapped_column(Float, nullable=False)
    overtime_multiplier: Mapped[float] = mapped_column(Float, nullable=False)
    overtime_hourly_rate_inr: Mapped[float] = mapped_column(Float, nullable=False)
    shift_hours: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="requires_review"
    )
    source_document: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    evidence_document_ids: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    valid_from: Mapped[str] = mapped_column(String(20), nullable=False)
    valid_until: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    template_suggested_value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    is_manual_override: Mapped[bool] = mapped_column(Boolean, default=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    __table_args__ = (
        Index("ix_labour_rates_org_id", "organization_id"),
        Index("ix_labour_rates_facility_id", "facility_id"),
        Index("ix_labour_rates_role_name", "role_name"),
        Index("ix_labour_rates_status", "status"),
    )


class ToolingAsset(Base, TimestampMixin):
    __tablename__ = "tooling_assets"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    facility_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    industry_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True, index=True)

    tool_id: Mapped[str] = mapped_column(String(100), nullable=False)
    tooling_code: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    tool_type: Mapped[str] = mapped_column(String(50), nullable=False)
    tooling_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    damage_risk_on_interruption: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    vendor_or_manufacturer: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    manufacturer: Mapped[str] = mapped_column(String(255), nullable=False)
    model: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    material: Mapped[str] = mapped_column(String(100), nullable=False)
    cavity_count: Mapped[int] = mapped_column(Integer, nullable=False)
    purchase_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    current_replacement_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    replacement_cost_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    typical_repair_cost_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    repair_cost_estimate_inr: Mapped[float] = mapped_column(Float, nullable=False)
    maintenance_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    cleaning_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    cleaning_labour_hours: Mapped[float] = mapped_column(Float, nullable=False)
    cleaning_cycle_hours: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    restart_purge_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    expected_lifespan_shots: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    current_usage_shots: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    amortization_per_unit_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    supplier: Mapped[str] = mapped_column(String(255), nullable=False)
    purchase_date: Mapped[str] = mapped_column(String(20), nullable=False)
    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="requires_review"
    )
    source_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    source_document: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    evidence_document_ids: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    valid_from: Mapped[str] = mapped_column(String(20), nullable=False)
    is_manual_override: Mapped[bool] = mapped_column(Boolean, default=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    __table_args__ = (
        Index("ix_tooling_assets_org_id", "organization_id"),
        Index("ix_tooling_assets_facility_id", "facility_id"),
        Index("ix_tooling_assets_tool_id", "tool_id"),
        Index("ix_tooling_assets_status", "status"),
    )


class MaterialPriceConfig(Base, TimestampMixin):
    __tablename__ = "material_price_configs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    facility_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    industry_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True, index=True)

    material_name: Mapped[str] = mapped_column(String(255), nullable=False)
    material_grade_or_spec: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    category: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    current_price_per_unit_inr: Mapped[float] = mapped_column(Float, nullable=False)
    contract_price_per_unit_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    scrap_salvage_price_per_unit_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    normal_scrap_rate_percent: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    is_primary_raw_material: Mapped[bool] = mapped_column(Boolean, default=False)
    supplier_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    invoice_number: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    invoice_date: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    source_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    source_document: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    unit: Mapped[str] = mapped_column(String(20), nullable=False)
    suppliers: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    preferred_supplier_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="requires_review"
    )
    evidence_document_ids: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    valid_from: Mapped[str] = mapped_column(String(20), nullable=False)
    valid_until: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    template_suggested_value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    is_manual_override: Mapped[bool] = mapped_column(Boolean, default=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    __table_args__ = (
        Index("ix_material_prices_org_id", "organization_id"),
        Index("ix_material_prices_facility_id", "facility_id"),
        Index("ix_material_prices_material_name", "material_name"),
        Index("ix_material_prices_status", "status"),
    )


class ProductionRateConfig(Base, TimestampMixin):
    __tablename__ = "production_rate_configs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    industry_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True, index=True)
    product_name: Mapped[str] = mapped_column(String(255), nullable=False)
    product_code: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    line_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    production_line_id: Mapped[str] = mapped_column(String(36), nullable=False)
    facility_id: Mapped[str] = mapped_column(String(36), nullable=False)

    units_per_hour: Mapped[float] = mapped_column(Float, nullable=False)
    units_per_shift: Mapped[float] = mapped_column(Float, nullable=False)
    working_days_per_month: Mapped[int] = mapped_column(Integer, nullable=False)
    cycle_time_seconds: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    typical_hourly_gross_revenue_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    typical_hourly_margin_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    selling_price_per_unit_inr: Mapped[float] = mapped_column(Float, nullable=False)
    variable_production_cost_per_unit_inr: Mapped[float] = mapped_column(Float, nullable=False)
    contribution_margin_per_unit_inr: Mapped[float] = mapped_column(Float, nullable=False)
    contribution_margin_percent: Mapped[float] = mapped_column(Float, nullable=False)
    normal_scrap_rate_percent: Mapped[float] = mapped_column(Float, nullable=False)
    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="requires_review"
    )
    source_document: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    template_suggested_value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    is_manual_override: Mapped[bool] = mapped_column(Boolean, default=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    __table_args__ = (
        Index("ix_production_rates_org_id", "organization_id"),
        Index("ix_production_rates_facility_id", "facility_id"),
        Index("ix_production_rates_line_id", "production_line_id"),
        Index("ix_production_rates_status", "status"),
    )


class ValueHistoryEntry(Base, TimestampMixin):
    __tablename__ = "value_history_entries"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    facility_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    cost_item_id: Mapped[str] = mapped_column(String(36), nullable=False)
    cost_item_name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(20), nullable=False)
    previous_value: Mapped[float] = mapped_column(Float, nullable=False)
    new_value: Mapped[float] = mapped_column(Float, nullable=False)
    unit: Mapped[str] = mapped_column(String(50), nullable=False)
    valid_from: Mapped[str] = mapped_column(String(20), nullable=False)
    valid_until: Mapped[str] = mapped_column(String(20), nullable=False)
    change_reason: Mapped[str] = mapped_column(Text, nullable=False)
    source_document: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    evidence_document_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    changed_by: Mapped[str] = mapped_column(String(36), nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False
    )

    __table_args__ = (
        Index("ix_value_history_org_id", "organization_id"),
        Index("ix_value_history_cost_item_id", "cost_item_id"),
        Index("ix_value_history_recorded_at", "recorded_at"),
    )


class CalculationTraceItem(Base, TimestampMixin):
    __tablename__ = "calculation_trace_items"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    label: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(20), nullable=False)
    quantity_or_factor: Mapped[str] = mapped_column(Text, nullable=False)
    unit_price_or_rate: Mapped[float] = mapped_column(Float, nullable=False)
    unit: Mapped[str] = mapped_column(String(50), nullable=False)
    total_inr: Mapped[float] = mapped_column(Float, nullable=False)
    status: Mapped[str] = mapped_column(String(30), nullable=False)
    source_type: Mapped[str] = mapped_column(String(50), nullable=False)
    source_document_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    document_date: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    supplier_or_vendor: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    evidence_document_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_subtraction: Mapped[bool] = mapped_column(Boolean, default=False)

    __table_args__ = (
        Index("ix_calculation_trace_category", "category"),
    )


class NetEconomicImpactSummary(Base, TimestampMixin):
    __tablename__ = "net_economic_impact_summaries"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    incident_id: Mapped[str] = mapped_column(String(36), nullable=False)
    facility_id: Mapped[str] = mapped_column(String(36), nullable=False)
    outage_duration_hours: Mapped[float] = mapped_column(Float, nullable=False)

    gross_economic_impact_inr: Mapped[float] = mapped_column(Float, nullable=False)
    documented_actual_impact_inr: Mapped[float] = mapped_column(Float, nullable=False)
    estimated_impact_inr: Mapped[float] = mapped_column(Float, nullable=False)
    evidence_coverage_percent: Mapped[float] = mapped_column(Float, nullable=False)

    trace_items: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )

    avoided_variable_costs_inr: Mapped[float] = mapped_column(Float, nullable=False)
    additional_mitigation_costs_inr: Mapped[float] = mapped_column(Float, nullable=False)
    potential_insurance_recovery_inr: Mapped[float] = mapped_column(Float, nullable=False)
    actual_settled_inr: Mapped[float] = mapped_column(Float, nullable=False)
    unrecovered_self_borne_loss_inr: Mapped[float] = mapped_column(Float, nullable=False)

    is_final: Mapped[bool] = mapped_column(Boolean, default=False)

    __table_args__ = (
        Index("ix_net_economic_impact_incident_id", "incident_id"),
        Index("ix_net_economic_impact_facility_id", "facility_id"),
    )


class OrganizationBusinessProfile(Base, TimestampMixin):
    __tablename__ = "organization_business_profiles"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    user_id: Mapped[str] = mapped_column(String(36), nullable=False)

    section_a_org_name: Mapped[str] = mapped_column(String(255), nullable=False)
    section_a_industry: Mapped[str] = mapped_column(String(50), nullable=False)
    section_a_sub_industry: Mapped[str] = mapped_column(String(100), nullable=False)
    section_a_facility_count: Mapped[int] = mapped_column(Integer, nullable=False)
    section_a_employee_count: Mapped[int] = mapped_column(Integer, nullable=False)
    section_a_shift_count: Mapped[int] = mapped_column(Integer, nullable=False)
    section_a_operating_hours_per_day: Mapped[int] = mapped_column(Integer, nullable=False)
    section_a_working_days_per_month: Mapped[int] = mapped_column(Integer, nullable=False)

    section_b_electricity_provider: Mapped[str] = mapped_column(String(255), nullable=False)
    section_b_connection_type: Mapped[str] = mapped_column(String(30), nullable=False)
    section_b_sanctioned_load_kw: Mapped[float] = mapped_column(Float, nullable=False)
    section_b_contract_demand_kva: Mapped[float] = mapped_column(Float, nullable=False)
    section_b_avg_electricity_cost_per_kwh: Mapped[float] = mapped_column(Float, nullable=False)
    section_b_peak_electricity_cost_per_kwh: Mapped[float] = mapped_column(Float, nullable=False)
    section_b_monthly_electricity_bill_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_b_generator_available: Mapped[bool] = mapped_column(Boolean, default=False)
    section_b_generator_capacity_kva: Mapped[float] = mapped_column(Float, nullable=False)
    section_b_generator_fuel_cost_per_hour: Mapped[float] = mapped_column(Float, nullable=False)
    section_b_ups_available: Mapped[bool] = mapped_column(Boolean, default=False)
    section_b_ups_capacity_kva: Mapped[float] = mapped_column(Float, nullable=False)
    section_b_backup_duration_minutes: Mapped[int] = mapped_column(Integer, nullable=False)

    section_c_production_lines_count: Mapped[int] = mapped_column(Integer, nullable=False)
    section_c_primary_product_name: Mapped[str] = mapped_column(String(255), nullable=False)
    section_c_units_per_hour: Mapped[float] = mapped_column(Float, nullable=False)
    section_c_units_per_shift: Mapped[float] = mapped_column(Float, nullable=False)
    section_c_product_selling_price_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_c_production_cost_per_unit_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_c_raw_material_cost_per_unit_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_c_direct_labour_cost_per_unit_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_c_energy_cost_per_unit_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_c_contribution_margin_percent: Mapped[float] = mapped_column(Float, nullable=False)

    section_d_worker_count: Mapped[int] = mapped_column(Integer, nullable=False)
    section_d_avg_hourly_wage_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_d_shift_labour_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_d_overtime_rate_multiplier: Mapped[float] = mapped_column(Float, nullable=False)
    section_d_contract_labour_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_d_idle_labour_cost_per_hour_inr: Mapped[float] = mapped_column(Float, nullable=False)

    section_e_equipment_list: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )

    section_f_average_restart_hours: Mapped[float] = mapped_column(Float, nullable=False)
    section_f_average_cleaning_hours: Mapped[float] = mapped_column(Float, nullable=False)
    section_f_average_setup_hours: Mapped[float] = mapped_column(Float, nullable=False)
    section_f_scrap_percentage: Mapped[float] = mapped_column(Float, nullable=False)
    section_f_spoilage_percentage: Mapped[float] = mapped_column(Float, nullable=False)
    section_f_emergency_operating_cost_per_hour: Mapped[float] = mapped_column(Float, nullable=False)
    section_f_alternative_production_cost_per_hour: Mapped[float] = mapped_column(Float, nullable=False)
    section_f_emergency_repair_reserve_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_f_additional_transportation_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)

    section_g_monthly_rent_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_g_monthly_salaries_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_g_monthly_maintenance_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_g_security_expense_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_g_cleaning_and_facility_maintenance_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_g_insurance_premium_monthly_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_g_administrative_overhead_inr: Mapped[float] = mapped_column(Float, nullable=False)
    section_g_other_operating_costs_inr: Mapped[float] = mapped_column(Float, nullable=False)

    __table_args__ = (
        Index("ix_business_profile_user_id", "user_id"),
    )