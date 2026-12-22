from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import (
    String, Text, Integer, Float, Boolean, DateTime, ForeignKey, Index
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


class ResilienceAssessment(Base, TimestampMixin):
    __tablename__ = "resilience_assessments"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    facility_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    user_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)

    overall_score: Mapped[int] = mapped_column(Integer, nullable=False)
    electrical_resilience: Mapped[int] = mapped_column(Integer, nullable=False)
    production_resilience: Mapped[int] = mapped_column(Integer, nullable=False)
    backup_power_readiness: Mapped[int] = mapped_column(Integer, nullable=False)
    equipment_resilience: Mapped[int] = mapped_column(Integer, nullable=False)
    power_quality_readiness: Mapped[int] = mapped_column(Integer, nullable=False)
    insurance_readiness: Mapped[int] = mapped_column(Integer, nullable=False)
    recovery_speed_readiness: Mapped[int] = mapped_column(Integer, nullable=False)
    evidence_vault_readiness: Mapped[int] = mapped_column(Integer, nullable=False)

    last_assessed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False
    )
    key_vulnerabilities: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    recommended_improvements: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )

    input_params: Mapped[dict] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=dict, nullable=False
    )

    __table_args__ = (
        Index("ix_resilience_assessments_facility_id", "facility_id"),
        Index("ix_resilience_assessments_user_id", "user_id"),
    )


class WhatIfScenario(Base, TimestampMixin):
    __tablename__ = "what_if_scenarios"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    assessment_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("resilience_assessments.id", ondelete="SET NULL"), nullable=True
    )
    facility_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    user_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)

    scenario_id: Mapped[str] = mapped_column(String(20), nullable=False, index=True)
    scenario_name: Mapped[str] = mapped_column(String(100), nullable=False)
    backup_type: Mapped[str] = mapped_column(
        String(30), nullable=False
    )
    duration_hours: Mapped[float] = mapped_column(Float, nullable=False)

    downtime_hours: Mapped[float] = mapped_column(Float, nullable=False)
    production_units_lost: Mapped[int] = mapped_column(Integer, nullable=False)
    material_scrap_kg: Mapped[int] = mapped_column(Integer, nullable=False)
    labour_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    fuel_or_energy_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    repair_risk_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    gross_economic_loss_inr: Mapped[float] = mapped_column(Float, nullable=False)
    net_economic_loss_inr: Mapped[float] = mapped_column(Float, nullable=False)
    potential_insurance_recovery_inr: Mapped[float] = mapped_column(Float, nullable=False)
    resilience_score: Mapped[int] = mapped_column(Integer, nullable=False)
    carbon_emission_kg_co2: Mapped[int] = mapped_column(Integer, nullable=False)

    __table_args__ = (
        Index("ix_what_if_scenarios_assessment_id", "assessment_id"),
        Index("ix_what_if_scenarios_backup_type", "backup_type"),
    )


class DigitalTwinSimulation(Base, TimestampMixin):
    __tablename__ = "digital_twin_simulations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    facility_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    user_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)

    line_id: Mapped[str] = mapped_column(String(36), nullable=False)
    nominal_units_per_hour: Mapped[float] = mapped_column(Float, nullable=False)
    active_machines: Mapped[int] = mapped_column(Integer, nullable=False)
    outage_duration_hours: Mapped[float] = mapped_column(Float, nullable=False)
    backup_capacity_kva: Mapped[float] = mapped_column(Float, nullable=False)
    restart_purge_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    scrap_per_machine_kg: Mapped[float] = mapped_column(Float, nullable=False)
    shift_hours: Mapped[float] = mapped_column(Float, nullable=False)
    operators_per_machine: Mapped[int] = mapped_column(Integer, nullable=False)
    selling_price_per_unit_inr: Mapped[float] = mapped_column(Float, nullable=False)
    variable_cost_per_unit_inr: Mapped[float] = mapped_column(Float, nullable=False)

    actual_output_units: Mapped[int] = mapped_column(Integer, nullable=False)
    expected_nominal_units: Mapped[int] = mapped_column(Integer, nullable=False)
    output_deficit_units: Mapped[int] = mapped_column(Integer, nullable=False)
    scrap_incurred_kg: Mapped[int] = mapped_column(Integer, nullable=False)
    labour_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    net_margin_lost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    restart_recovery_minutes: Mapped[int] = mapped_column(Integer, nullable=False)

    __table_args__ = (
        Index("ix_digital_twin_simulations_facility_id", "facility_id"),
    )


class BackupOptimization(Base, TimestampMixin):
    __tablename__ = "backup_optimizations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    facility_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    user_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)

    optimization_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    total_generator_capacity_kva: Mapped[float] = mapped_column(Float, nullable=False)
    critical_load_preserved_kw: Mapped[float] = mapped_column(Float, nullable=False)
    backup_duration_hours_at_full_tank: Mapped[float] = mapped_column(Float, nullable=False)
    hourly_fuel_burn_liters: Mapped[float] = mapped_column(Float, nullable=False)
    load_allocations: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )

    __table_args__ = (
        Index("ix_backup_optimizations_facility_id", "facility_id"),
    )


class CarbonEnvironmentalImpact(Base, TimestampMixin):
    __tablename__ = "carbon_environmental_impacts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    facility_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    incident_id: Mapped[str] = mapped_column(String(36), nullable=False)
    outage_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)

    generator_fuel_liters: Mapped[int] = mapped_column(Integer, nullable=False)
    generator_carbon_emission_kg_co2: Mapped[int] = mapped_column(Integer, nullable=False)
    wasted_material_kg: Mapped[int] = mapped_column(Integer, nullable=False)
    material_scrap_embodied_co2_kg: Mapped[int] = mapped_column(Integer, nullable=False)
    avoided_grid_energy_kwh: Mapped[int] = mapped_column(Integer, nullable=False)
    avoided_grid_carbon_kg_co2: Mapped[int] = mapped_column(Integer, nullable=False)
    net_additional_carbon_kg_co2: Mapped[int] = mapped_column(Integer, nullable=False)
    equivalent_trees_offset_needed: Mapped[int] = mapped_column(Integer, nullable=False)

    __table_args__ = (
        Index("ix_carbon_impacts_incident_id", "incident_id"),
        Index("ix_carbon_impacts_outage_id", "outage_id"),
    )


class PowerQualityReading(Base, TimestampMixin):
    __tablename__ = "power_quality_readings"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    facility_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    connection_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)

    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, index=True
    )
    voltage_l1: Mapped[float] = mapped_column(Float, nullable=False)
    voltage_l2: Mapped[float] = mapped_column(Float, nullable=False)
    voltage_l3: Mapped[float] = mapped_column(Float, nullable=False)
    current_l1: Mapped[float] = mapped_column(Float, nullable=False)
    current_l2: Mapped[float] = mapped_column(Float, nullable=False)
    current_l3: Mapped[float] = mapped_column(Float, nullable=False)
    frequency_hz: Mapped[float] = mapped_column(Float, nullable=False)
    power_factor: Mapped[float] = mapped_column(Float, nullable=False)
    active_power_kw: Mapped[float] = mapped_column(Float, nullable=False)
    reactive_power_kvar: Mapped[float] = mapped_column(Float, nullable=False)
    apparent_power_kva: Mapped[float] = mapped_column(Float, nullable=False)
    total_harmonic_distortion_percent: Mapped[float] = mapped_column(Float, nullable=False)
    phase_imbalance_percent: Mapped[float] = mapped_column(Float, nullable=False)
    status: Mapped[str] = mapped_column(String(30), nullable=False, default="normal")

    __table_args__ = (
        Index("ix_power_quality_readings_facility_timestamp", "facility_id", "timestamp"),
    )


class PowerQualityIndices(Base, TimestampMixin):
    __tablename__ = "power_quality_indices"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    facility_id: Mapped[str] = mapped_column(String(36), nullable=False)

    power_quality_score: Mapped[int] = mapped_column(Integer, nullable=False)
    power_stability_score: Mapped[int] = mapped_column(Integer, nullable=False)
    power_reliability_score: Mapped[int] = mapped_column(Integer, nullable=False)
    total_sags_last_30_days: Mapped[int] = mapped_column(Integer, nullable=False)
    total_swells_last_30_days: Mapped[int] = mapped_column(Integer, nullable=False)
    avg_frequency_hz: Mapped[float] = mapped_column(Float, nullable=False)
    avg_power_factor: Mapped[float] = mapped_column(Float, nullable=False)
    thd_status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="compliant"
    )

    __table_args__ = (
        Index("ix_power_quality_indices_facility_id", "facility_id"),
    )


class OutageSeverityBreakdown(Base, TimestampMixin):
    __tablename__ = "outage_severity_breakdowns"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    outage_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("outage_reports.id", ondelete="CASCADE"), nullable=False
    )

    total_score: Mapped[int] = mapped_column(Integer, nullable=False)
    duration_factor: Mapped[int] = mapped_column(Integer, nullable=False)
    production_loss_factor: Mapped[int] = mapped_column(Integer, nullable=False)
    equipment_criticality_factor: Mapped[int] = mapped_column(Integer, nullable=False)
    financial_impact_factor: Mapped[int] = mapped_column(Integer, nullable=False)
    safety_environmental_factor: Mapped[int] = mapped_column(Integer, nullable=False)
    systems_affected_factor: Mapped[int] = mapped_column(Integer, nullable=False)
    severity_tier: Mapped[str] = mapped_column(
        String(20), nullable=False, default="low"
    )

    __table_args__ = (
        Index("ix_outage_severity_outage_id", "outage_id"),
    )


class IncidentTimelineEvent(Base, TimestampMixin):
    __tablename__ = "incident_timeline_events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    outage_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("outage_reports.id", ondelete="CASCADE"), nullable=False
    )

    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, index=True
    )
    stage: Mapped[str] = mapped_column(String(50), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    actor: Mapped[str] = mapped_column(String(255), nullable=False)
    is_automatic: Mapped[bool] = mapped_column(Boolean, default=False)
    evidence_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)

    __table_args__ = (
        Index("ix_incident_timeline_outage_id", "outage_id"),
    )


class RootCauseSignal(Base, TimestampMixin):
    __tablename__ = "root_cause_signals"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    outage_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("outage_reports.id", ondelete="CASCADE"), nullable=False
    )

    cause_name: Mapped[str] = mapped_column(String(255), nullable=False)
    probability: Mapped[int] = mapped_column(Integer, nullable=False)
    supporting_signals: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    observed_evidence: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    verification_requirement: Mapped[str] = mapped_column(Text, nullable=False)
    is_confirmed: Mapped[bool] = mapped_column(Boolean, default=False)

    __table_args__ = (
        Index("ix_root_cause_outage_id", "outage_id"),
    )


class EquipmentHealthProfile(Base, TimestampMixin):
    __tablename__ = "equipment_health_profiles"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    facility_id: Mapped[str] = mapped_column(String(36), nullable=False)

    asset_id: Mapped[str] = mapped_column(String(100), nullable=False)
    asset_tag: Mapped[str] = mapped_column(String(100), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False)
    installation_date: Mapped[str] = mapped_column(String(20), nullable=False)
    age_years: Mapped[float] = mapped_column(Float, nullable=False)
    total_outages_exposed: Mapped[int] = mapped_column(Integer, nullable=False)
    total_thermal_shocks: Mapped[int] = mapped_column(Integer, nullable=False)
    health_score: Mapped[int] = mapped_column(Integer, nullable=False)
    failure_risk_percent: Mapped[int] = mapped_column(Integer, nullable=False)
    mtbf_hours: Mapped[float] = mapped_column(Float, nullable=False)
    mttr_hours: Mapped[float] = mapped_column(Float, nullable=False)
    recommended_inspection_date: Mapped[str] = mapped_column(String(20), nullable=False)
    recommended_action: Mapped[str] = mapped_column(Text, nullable=False)
    anomalies_detected: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    lifecycle_stage: Mapped[str] = mapped_column(
        String(20), nullable=False, default="early"
    )

    __table_args__ = (
        Index("ix_equipment_health_facility_id", "facility_id"),
        Index("ix_equipment_health_asset_id", "asset_id"),
    )


class SparePartItem(Base, TimestampMixin):
    __tablename__ = "spare_part_items"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    facility_id: Mapped[str] = mapped_column(String(36), nullable=False)

    part_number: Mapped[str] = mapped_column(String(100), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    criticality: Mapped[str] = mapped_column(String(20), nullable=False)
    current_stock: Mapped[int] = mapped_column(Integer, nullable=False)
    minimum_stock: Mapped[int] = mapped_column(Integer, nullable=False)
    lead_time_days: Mapped[int] = mapped_column(Integer, nullable=False)
    unit_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    supplier_name: Mapped[str] = mapped_column(String(255), nullable=False)
    associated_asset_tags: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    stock_status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="optimal"
    )

    __table_args__ = (
        Index("ix_spare_parts_facility_id", "facility_id"),
        Index("ix_spare_parts_part_number", "part_number"),
    )


class VendorRiskScorecard(Base, TimestampMixin):
    __tablename__ = "vendor_risk_scorecards"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    facility_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)

    vendor_id: Mapped[str] = mapped_column(String(100), nullable=False)
    vendor_name: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False)
    reliability_score: Mapped[int] = mapped_column(Integer, nullable=False)
    lead_time_variance_days: Mapped[float] = mapped_column(Float, nullable=False)
    emergency_procurement_available: Mapped[bool] = mapped_column(Boolean, default=False)
    emergency_surcharge_percent: Mapped[float] = mapped_column(Float, nullable=False)
    historical_outages_caused: Mapped[int] = mapped_column(Integer, nullable=False)
    risk_rating: Mapped[str] = mapped_column(String(20), nullable=False, default="low")

    __table_args__ = (
        Index("ix_vendor_risk_vendor_id", "vendor_id"),
        Index("ix_vendor_risk_facility_id", "facility_id"),
    )