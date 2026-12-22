from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import (
    String, Text, Integer, Float, Boolean, DateTime, ForeignKey, Enum, Index, UniqueConstraint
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


class IndustryProfile(Base, TimestampMixin):
    __tablename__ = "industry_profiles"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    code: Mapped[str] = mapped_column(String(20), unique=True, nullable=False, index=True)
    category: Mapped[str] = mapped_column(
        String(30), nullable=False, default="heavy_manufacturing"
    )
    description: Mapped[str] = mapped_column(Text, nullable=False)
    icon_name: Mapped[str] = mapped_column(String(50), nullable=False)
    processes: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    critical_equipment: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    equipment_specs: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    dependencies: Mapped[dict] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=dict, nullable=False
    )
    risk_factors: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    restart_requirements: Mapped[str] = mapped_column(Text, nullable=False)
    cleaning_requirements: Mapped[str] = mapped_column(Text, nullable=False)
    scrap_risk: Mapped[str] = mapped_column(String(20), nullable=False)
    spoilage_risk: Mapped[str] = mapped_column(String(20), nullable=False)
    equipment_damage_risk: Mapped[str] = mapped_column(String(20), nullable=False)
    sla_exposure: Mapped[bool] = mapped_column(Boolean, default=True)
    typical_insurance_exposures: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    recommended_evidence: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    default_downtime_cost_per_hour: Mapped[float] = mapped_column(Float, nullable=False)
    default_restart_hours: Mapped[float] = mapped_column(Float, nullable=False)
    default_scrap_rate_percent: Mapped[float] = mapped_column(Float, nullable=False)
    is_custom: Mapped[bool] = mapped_column(Boolean, default=False)

    facilities: Mapped[List["Facility"]] = relationship(back_populates="industry")
    branches: Mapped[List["IndustryBranch"]] = relationship(
        back_populates="industry", cascade="all, delete-orphan"
    )
    cost_configs: Mapped[List["CostConfiguration"]] = relationship(
        back_populates="industry", cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("ix_industry_profiles_category", "category"),
        Index("ix_industry_profiles_is_custom", "is_custom"),
    )


class IndustryBranch(Base, TimestampMixin):
    __tablename__ = "industry_branches"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    industry_id: Mapped[str] = mapped_column(
        String(50), ForeignKey("industry_profiles.id", ondelete="CASCADE"), nullable=False
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0)

    industry: Mapped["IndustryProfile"] = relationship(back_populates="branches")
    cost_configs: Mapped[List["CostConfiguration"]] = relationship(
        back_populates="branch", cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("ix_industry_branches_industry_id", "industry_id"),
        Index("ix_industry_branches_is_active", "is_active"),
    )


class CostConfiguration(Base, TimestampMixin):
    __tablename__ = "cost_configurations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    industry_id: Mapped[Optional[str]] = mapped_column(
        String(50), ForeignKey("industry_profiles.id", ondelete="SET NULL"), nullable=True
    )
    branch_id: Mapped[Optional[str]] = mapped_column(
        String(50), ForeignKey("industry_branches.id", ondelete="SET NULL"), nullable=True
    )
    section: Mapped[str] = mapped_column(String(20), nullable=False)
    field_name: Mapped[str] = mapped_column(String(100), nullable=False)
    field_label: Mapped[str] = mapped_column(String(255), nullable=False)
    field_type: Mapped[str] = mapped_column(String(30), nullable=False)
    default_value: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    unit: Mapped[str] = mapped_column(String(50), nullable=False)
    min_value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    max_value: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    step: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    is_required: Mapped[bool] = mapped_column(Boolean, default=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    validation_rules: Mapped[Optional[dict]] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        nullable=True
    )
    depends_on: Mapped[Optional[dict]] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        nullable=True
    )

    industry: Mapped[Optional["IndustryProfile"]] = relationship(back_populates="cost_configs")
    branch: Mapped[Optional["IndustryBranch"]] = relationship(back_populates="cost_configs")

    __table_args__ = (
        Index("ix_cost_configurations_industry_id", "industry_id"),
        Index("ix_cost_configurations_branch_id", "branch_id"),
        Index("ix_cost_configurations_section", "section"),
        UniqueConstraint("industry_id", "branch_id", "section", "field_name", name="uq_cost_config_field"),
    )


class DynamicIndustryOutageData(Base, TimestampMixin):
    __tablename__ = "dynamic_industry_outage_data"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    outage_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("outage_reports.id", ondelete="CASCADE"), nullable=False
    )
    industry_id: Mapped[str] = mapped_column(String(50), nullable=False)

    plastic_resin_type: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    plastic_resin_cost_per_kg_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    plastic_molten_material_in_machine_kg: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    plastic_mould_count_affected: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    plastic_cleaning_time_hours: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    plastic_machine_purge_restart_hours: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    plastic_scrap_generated_kg: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    plastic_reheating_energy_kwh: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    cold_storage_chamber_initial_temp_celsius: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    cold_storage_chamber_peak_temp_celsius: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    cold_storage_acceptable_excursion_threshold_hours: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    cold_storage_product_type: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    cold_storage_inventory_quantity_tons: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    cold_storage_inventory_total_value_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    cold_storage_spoilage_loss_percentage: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    cold_storage_emergency_refrigeration_cost_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    pharma_batch_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    pharma_batch_estimated_value_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    pharma_target_temp_celsius: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    pharma_actual_max_temp_celsius: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    pharma_excursion_duration_minutes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    pharma_cleanroom_class: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    pharma_batch_status: Mapped[Optional[str]] = mapped_column(String(30), nullable=True)
    pharma_quarantine_testing_cost_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    pharma_reprocessing_cost_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    pharma_disposal_cost_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    data_centre_it_load_kw: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    data_centre_ups_discharge_duration_minutes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    data_centre_generator_transfer_success: Mapped[Optional[bool]] = mapped_column(Boolean, nullable=True)
    data_centre_cooling_chiller_interruption_minutes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    data_centre_server_downtime_minutes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    data_centre_customer_sla_breached_count: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    data_centre_sla_penalty_per_minute_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    data_centre_hourly_revenue_loss_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    automotive_wip_units_affected: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    automotive_wip_unit_value_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    automotive_cnc_tooling_restart_hours: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    automotive_rejection_inspection_rate_percent: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    automotive_overtime_hours_scheduled: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    automotive_delayed_order_penalty_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    custom_details: Mapped[Optional[dict]] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        nullable=True
    )

    __table_args__ = (
        Index("ix_dynamic_outage_data_outage_id", "outage_id"),
        Index("ix_dynamic_outage_data_industry_id", "industry_id"),
    )


class ComprehensiveOutageImpact(Base, TimestampMixin):
    __tablename__ = "comprehensive_outage_impacts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    outage_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("outage_reports.id", ondelete="CASCADE"), nullable=False
    )
    facility_id: Mapped[str] = mapped_column(String(36), nullable=False)
    industry_id: Mapped[str] = mapped_column(String(50), nullable=False)
    duration_hours: Mapped[float] = mapped_column(Float, nullable=False)

    production_loss_inr: Mapped[float] = mapped_column(Float, nullable=False)
    material_loss_inr: Mapped[float] = mapped_column(Float, nullable=False)
    scrap_loss_inr: Mapped[float] = mapped_column(Float, nullable=False)
    spoilage_loss_inr: Mapped[float] = mapped_column(Float, nullable=False)
    equipment_damage_inr: Mapped[float] = mapped_column(Float, nullable=False)
    repair_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    labour_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    restart_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    cleaning_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    energy_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    generator_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    emergency_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    transportation_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    overtime_inr: Mapped[float] = mapped_column(Float, nullable=False)
    delayed_revenue_inr: Mapped[float] = mapped_column(Float, nullable=False)
    contribution_margin_impact_inr: Mapped[float] = mapped_column(Float, nullable=False)

    estimated_total_economic_impact_inr: Mapped[float] = mapped_column(Float, nullable=False)
    potentially_eligible_insurance_loss_inr: Mapped[float] = mapped_column(Float, nullable=False)

    calculation_log: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )

    __table_args__ = (
        Index("ix_comprehensive_impacts_outage_id", "outage_id"),
        Index("ix_comprehensive_impacts_industry_id", "industry_id"),
    )


class EquipmentSpec(Base, TimestampMixin):
    __tablename__ = "equipment_specs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    industry_id: Mapped[str] = mapped_column(
        String(50), ForeignKey("industry_profiles.id", ondelete="CASCADE"), nullable=False
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False)
    typical_purchase_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    typical_replacement_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    average_restart_hours: Mapped[float] = mapped_column(Float, nullable=False)
    criticality: Mapped[str] = mapped_column(String(20), nullable=False)
    damage_risk_on_sudden_trip: Mapped[str] = mapped_column(String(20), nullable=False)
    backup_availability: Mapped[bool] = mapped_column(Boolean, default=False)

    __table_args__ = (
        Index("ix_equipment_specs_industry_id", "industry_id"),
    )


class IndustryRiskFactor(Base, TimestampMixin):
    __tablename__ = "industry_risk_factors"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    industry_id: Mapped[str] = mapped_column(
        String(50), ForeignKey("industry_profiles.id", ondelete="CASCADE"), nullable=False
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(30), nullable=False)
    severity: Mapped[str] = mapped_column(String(20), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    mitigation_strategy: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    __table_args__ = (
        Index("ix_industry_risk_factors_industry_id", "industry_id"),
    )