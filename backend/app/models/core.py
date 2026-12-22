from datetime import datetime, timezone
from typing import Optional, List
import uuid
from sqlalchemy import (
    String, Text, Integer, Float, Boolean, DateTime, ForeignKey, Enum, Index, UniqueConstraint, CheckConstraint
)
from sqlalchemy.orm import Mapped, mapped_column, relationship, declarative_mixin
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


class User(Base, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    mobile: Mapped[str] = mapped_column(String(50), nullable=False)
    role: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="business_owner"
    )
    state: Mapped[str] = mapped_column(String(100), nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    preferred_language: Mapped[str] = mapped_column(String(50), default="English")
    organization_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    password_hash: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    connections: Mapped[List["ElectricityConnection"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    facilities: Mapped[List["Facility"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    outages: Mapped[List["OutageReport"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    evidence: Mapped[List["OutageEvidence"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    claims: Mapped[List["ClaimAssessment"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    notifications: Mapped[List["NotificationItem"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    audit_logs: Mapped[List["AuditLogEntry"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("ix_users_role", "role"),
    )


class Organization(Base, TimestampMixin):
    __tablename__ = "organizations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    code: Mapped[str] = mapped_column(String(50), unique=True, nullable=False, index=True)
    industry_category: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    primary_contact: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    email: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    city: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    state: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    facilities: Mapped[List["Facility"]] = relationship(
        back_populates="organization", cascade="all, delete-orphan"
    )

    __table_args__ = (
    )


class ElectricityConnection(Base, TimestampMixin):
    __tablename__ = "electricity_connections"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    facility_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("facilities.id", ondelete="SET NULL"), nullable=True
    )
    consumer_name: Mapped[str] = mapped_column(String(255), nullable=False)
    consumer_number: Mapped[str] = mapped_column(String(100), nullable=False)
    meter_number: Mapped[str] = mapped_column(String(100), nullable=False)
    discom: Mapped[str] = mapped_column(String(255), nullable=False)
    state: Mapped[str] = mapped_column(String(100), nullable=False)
    district: Mapped[str] = mapped_column(String(100), nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    area: Mapped[str] = mapped_column(String(255), default="")
    address: Mapped[str] = mapped_column(Text, default="")
    connection_type: Mapped[str] = mapped_column(
        String(30), nullable=False, default="industrial"
    )
    tariff_category: Mapped[str] = mapped_column(String(100), nullable=False)
    sanctioned_load_kw: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    contract_demand_kva: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="active"
    )
    substation_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    feeder_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    user: Mapped["User"] = relationship(back_populates="connections")
    facility: Mapped[Optional["Facility"]] = relationship(back_populates="connections")
    outages: Mapped[List["OutageReport"]] = relationship(
        back_populates="connection", cascade="all, delete-orphan"
    )
    evidence: Mapped[List["OutageEvidence"]] = relationship(
        back_populates="connection", cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("ix_connections_user_id", "user_id"),
        Index("ix_connections_consumer_number", "consumer_number"),
        Index("ix_connections_facility_id", "facility_id"),
    )


class Facility(Base, TimestampMixin):
    __tablename__ = "facilities"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    organization_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("organizations.id", ondelete="SET NULL"), nullable=True
    )
    organization_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    industry_id: Mapped[Optional[str]] = mapped_column(
        String(50), ForeignKey("industry_profiles.id", ondelete="SET NULL"), nullable=True
    )
    type: Mapped[str] = mapped_column(String(50), nullable=False)
    address: Mapped[str] = mapped_column(Text, nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    state: Mapped[str] = mapped_column(String(100), nullable=False)
    connection_ids: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    primary_discom: Mapped[str] = mapped_column(String(255), nullable=False)
    sanctioned_load_kw: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    contract_demand_kva: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    tariff_category: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    consumer_number: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    feeder_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    substation: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    operating_shifts_per_day: Mapped[int] = mapped_column(Integer, default=3)
    operating_days_per_week: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    avg_employees_per_shift: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    typical_monthly_bill_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    has_backup_dg: Mapped[bool] = mapped_column(Boolean, default=False)
    dg_capacity_kva: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    backup_cutover_minutes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)

    user: Mapped["User"] = relationship(back_populates="facilities")
    organization: Mapped[Optional["Organization"]] = relationship(back_populates="facilities")
    industry: Mapped[Optional["IndustryProfile"]] = relationship(back_populates="facilities")
    connections: Mapped[List["ElectricityConnection"]] = relationship(
        back_populates="facility", cascade="all, delete-orphan"
    )
    production_lines: Mapped[List["ProductionLine"]] = relationship(
        back_populates="facility", cascade="all, delete-orphan"
    )
    outages: Mapped[List["OutageReport"]] = relationship(
        back_populates="facility", cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("ix_facilities_user_id", "user_id"),
        Index("ix_facilities_organization_id", "organization_id"),
        Index("ix_facilities_industry_id", "industry_id"),
    )


class ProductionLine(Base, TimestampMixin):
    __tablename__ = "production_lines"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    facility_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("facilities.id", ondelete="CASCADE"), nullable=False
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    products_per_hour: Mapped[float] = mapped_column(Float, nullable=False)
    product_unit_value_inr: Mapped[float] = mapped_column(Float, nullable=False)
    operating_hours_per_day: Mapped[int] = mapped_column(Integer, default=24)
    gross_margin_percent: Mapped[float] = mapped_column(Float, nullable=False)
    idled_labour_cost_per_hour: Mapped[float] = mapped_column(Float, nullable=False)
    spoilage_cost_per_hour: Mapped[float] = mapped_column(Float, nullable=False)
    restart_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    backup_generator_cost_per_hour: Mapped[float] = mapped_column(Float, nullable=False)

    facility: Mapped["Facility"] = relationship(back_populates="production_lines")
    outages: Mapped[List["OutageReport"]] = relationship(
        back_populates="production_line", cascade="all, delete-orphan"
    )
    financial_impacts: Mapped[List["FinancialImpact"]] = relationship(
        back_populates="production_line", cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("ix_production_lines_facility_id", "facility_id"),
    )


class OutageReport(Base, TimestampMixin):
    __tablename__ = "outage_reports"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    connection_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("electricity_connections.id", ondelete="CASCADE"), nullable=False
    )
    facility_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("facilities.id", ondelete="SET NULL"), nullable=True
    )
    production_line_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("production_lines.id", ondelete="SET NULL"), nullable=True
    )
    outage_type: Mapped[str] = mapped_column(
        String(30), nullable=False, default="complete_blackout"
    )
    start_time: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False
    )
    approximate_time_desc: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    restoration_time: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    duration_minutes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="reported"
    )
    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)
    estimated_restoration_time: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    corroborated_reports_count: Mapped[int] = mapped_column(Integer, default=1)
    incident_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    voltage_recorded_before_trip: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    substation_tripped: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    feeder_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    restoration_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    restoration_verified_by: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    user: Mapped["User"] = relationship(back_populates="outages")
    connection: Mapped["ElectricityConnection"] = relationship(back_populates="outages")
    facility: Mapped[Optional["Facility"]] = relationship(back_populates="outages")
    production_line: Mapped[Optional["ProductionLine"]] = relationship(back_populates="outages")
    evidence: Mapped[List["OutageEvidence"]] = relationship(
        back_populates="outage", cascade="all, delete-orphan"
    )
    financial_impacts: Mapped[List["FinancialImpact"]] = relationship(
        back_populates="outage", cascade="all, delete-orphan"
    )
    loss_inputs: Mapped[Optional["OutageLossInputs"]] = relationship(
        cascade="all, delete-orphan", lazy="selectin"
    )
    claims: Mapped[List["ClaimAssessment"]] = relationship(
        back_populates="outage", cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("ix_outage_reports_user_id", "user_id"),
        Index("ix_outage_reports_connection_id", "connection_id"),
        Index("ix_outage_reports_start_time", "start_time"),
        Index("ix_outage_reports_status", "status"),
        Index("ix_outage_reports_incident_id", "incident_id"),
    )


class OutageLossInputs(Base):
    __tablename__ = "outage_loss_inputs"

    outage_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("outage_reports.id", ondelete="CASCADE"), primary_key=True
    )
    inputs: Mapped[dict] = mapped_column(SQLiteJSON().with_variant(PostgresJSONB, "postgresql"))


class OutageEvidence(Base, TimestampMixin):
    __tablename__ = "outage_evidence"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    outage_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("outage_reports.id", ondelete="SET NULL"), nullable=True
    )
    connection_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("electricity_connections.id", ondelete="SET NULL"), nullable=True, index=True
    )
    claim_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("claim_assessments.id", ondelete="SET NULL"), nullable=True, index=True
    )
    policy_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("insurance_policies.id", ondelete="SET NULL"), nullable=True, index=True
    )
    category: Mapped[str] = mapped_column(
        String(30), nullable=False, default="outage_evidence"
    )
    evidence_type: Mapped[str] = mapped_column(String(100), nullable=False)
    file_name: Mapped[str] = mapped_column(String(255), nullable=False)
    file_size: Mapped[int] = mapped_column(Integer, nullable=False)
    file_type: Mapped[str] = mapped_column(String(100), nullable=False)
    file_url: Mapped[str] = mapped_column(Text, nullable=False)
    content_preview: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    verification_status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="pending"
    )
    timestamp: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    source: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    evidence_metadata: Mapped[Optional[dict]] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        nullable=True
    )

    user: Mapped["User"] = relationship(back_populates="evidence")
    outage: Mapped[Optional["OutageReport"]] = relationship(back_populates="evidence")
    connection: Mapped[Optional["ElectricityConnection"]] = relationship(back_populates="evidence")
    claim: Mapped[Optional["ClaimAssessment"]] = relationship(back_populates="evidence")
    policy: Mapped[Optional["InsurancePolicy"]] = relationship(back_populates="evidence")

    __table_args__ = (
        Index("ix_evidence_user_id", "user_id"),
        Index("ix_evidence_outage_id", "outage_id"),
        Index("ix_evidence_category", "category"),
    )


class InsurancePolicy(Base, TimestampMixin):
    __tablename__ = "insurance_policies"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    insurer: Mapped[str] = mapped_column(String(255), nullable=False)
    policy_name: Mapped[str] = mapped_column(String(255), nullable=False)
    country: Mapped[str] = mapped_column(String(50), nullable=False)
    policy_type: Mapped[str] = mapped_column(
        String(50), nullable=False, index=True
    )
    version: Mapped[str] = mapped_column(String(100), nullable=False)
    effective_date: Mapped[str] = mapped_column(String(20), nullable=False)
    source_document: Mapped[str] = mapped_column(Text, nullable=False)
    source_page: Mapped[str] = mapped_column(String(100), nullable=False)
    summary: Mapped[str] = mapped_column(Text, nullable=False)

    business_interruption_covered: Mapped[bool] = mapped_column(Boolean, default=True)
    electric_supply_interruption_covered: Mapped[bool] = mapped_column(Boolean, default=True)
    machinery_loss_covered: Mapped[bool] = mapped_column(Boolean, default=False)
    service_interruption_covered: Mapped[bool] = mapped_column(Boolean, default=True)

    waiting_period_hours: Mapped[int] = mapped_column(Integer, nullable=False)
    waiting_period_description: Mapped[str] = mapped_column(Text, nullable=False)
    deductible_inr: Mapped[float] = mapped_column(Float, nullable=False)
    deductible_description: Mapped[str] = mapped_column(Text, nullable=False)
    coverage_limit_inr: Mapped[float] = mapped_column(Float, nullable=False)
    indemnity_period_days: Mapped[int] = mapped_column(Integer, nullable=False)
    physical_damage_required: Mapped[bool] = mapped_column(Boolean, default=True)

    triggers: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    exclusions: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    evidence_requirements: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    calculation_method: Mapped[str] = mapped_column(Text, nullable=False)
    claim_workflow_steps: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )

    verification_status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="ai_extracted"
    )
    verified_by: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    verified_at: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)

    claims: Mapped[List["ClaimAssessment"]] = relationship(
        back_populates="policy", cascade="all, delete-orphan"
    )
    evidence: Mapped[List["OutageEvidence"]] = relationship(
        back_populates="policy", cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("ix_insurance_policies_insurer", "insurer"),
    )


class FinancialImpact(Base, TimestampMixin):
    __tablename__ = "financial_impacts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    outage_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("outage_reports.id", ondelete="CASCADE"), nullable=False
    )
    production_line_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("production_lines.id", ondelete="CASCADE"), nullable=False
    )
    duration_hours: Mapped[float] = mapped_column(Float, nullable=False)

    gross_production_units_lost: Mapped[float] = mapped_column(Float, nullable=False)
    gross_production_impact_inr: Mapped[float] = mapped_column(Float, nullable=False)
    estimated_revenue_impact_inr: Mapped[float] = mapped_column(Float, nullable=False)
    estimated_profit_impact_inr: Mapped[float] = mapped_column(Float, nullable=False)
    standing_charges_inr: Mapped[float] = mapped_column(Float, nullable=False)
    spoilage_loss_inr: Mapped[float] = mapped_column(Float, nullable=False)
    increased_cost_of_working_inr: Mapped[float] = mapped_column(Float, nullable=False)
    restart_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    generator_fuel_cost_inr: Mapped[float] = mapped_column(Float, nullable=False)
    total_economic_impact_inr: Mapped[float] = mapped_column(Float, nullable=False)

    outage: Mapped["OutageReport"] = relationship(back_populates="financial_impacts")
    production_line: Mapped["ProductionLine"] = relationship(back_populates="financial_impacts")

    __table_args__ = (
        Index("ix_financial_impacts_outage_id", "outage_id"),
        Index("ix_financial_impacts_production_line_id", "production_line_id"),
    )


class ClaimAssessment(Base, TimestampMixin):
    __tablename__ = "claim_assessments"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    claim_number: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    outage_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("outage_reports.id", ondelete="CASCADE"), nullable=False
    )
    facility_id: Mapped[str] = mapped_column(String(36), nullable=False)
    policy_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("insurance_policies.id", ondelete="CASCADE"), nullable=False
    )
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="draft"
    )

    outage_duration_hours: Mapped[float] = mapped_column(Float, nullable=False)
    outage_cause: Mapped[str] = mapped_column(Text, nullable=False)

    economic_impact_total_inr: Mapped[float] = mapped_column(Float, nullable=False)
    waiting_period_satisfied: Mapped[bool] = mapped_column(Boolean, default=False)
    waiting_period_hours: Mapped[int] = mapped_column(Integer, nullable=False)
    waiting_period_note: Mapped[str] = mapped_column(Text, nullable=False)
    physical_damage_condition_satisfied: Mapped[bool] = mapped_column(Boolean, default=False)
    physical_damage_note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    eligible_financial_loss_inr: Mapped[float] = mapped_column(Float, nullable=False)
    deductible_inr: Mapped[float] = mapped_column(Float, nullable=False)
    loss_after_deductible_inr: Mapped[float] = mapped_column(Float, nullable=False)
    policy_limit_inr: Mapped[float] = mapped_column(Float, nullable=False)
    potential_claim_estimate_inr: Mapped[float] = mapped_column(Float, nullable=False)

    regulatory_compensation_inr: Mapped[float] = mapped_column(Float, nullable=False)
    regulatory_jurisdiction: Mapped[str] = mapped_column(String(100), nullable=False)

    potential_overlap_warning: Mapped[bool] = mapped_column(Boolean, default=False)
    overlap_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    self_borne_loss_inr: Mapped[float] = mapped_column(Float, nullable=False)
    actual_settlement_inr: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    settlement_date: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    insurer_remarks: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    evidence_ids: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    evidence_completeness_score: Mapped[int] = mapped_column(Integer, nullable=False)
    present_evidence_list: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    missing_evidence_list: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    inconsistency_flags: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )

    calculation_breakdown: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    disclaimer: Mapped[str] = mapped_column(Text, nullable=False)

    outage: Mapped["OutageReport"] = relationship(back_populates="claims")
    policy: Mapped["InsurancePolicy"] = relationship(back_populates="claims")
    user: Mapped["User"] = relationship(back_populates="claims")
    evidence: Mapped[List["OutageEvidence"]] = relationship(
        back_populates="claim", cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("ix_claim_assessments_outage_id", "outage_id"),
        Index("ix_claim_assessments_policy_id", "policy_id"),
        Index("ix_claim_assessments_user_id", "user_id"),
        Index("ix_claim_assessments_status", "status"),
    )


class NotificationItem(Base, TimestampMixin):
    __tablename__ = "notifications"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    type: Mapped[str] = mapped_column(String(50), nullable=False)
    read: Mapped[bool] = mapped_column(Boolean, default=False)
    link: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    related_entity_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)

    user: Mapped["User"] = relationship(back_populates="notifications")

    __table_args__ = (
        Index("ix_notifications_user_id", "user_id"),
        Index("ix_notifications_read", "read"),
    )


class AuditLogEntry(Base, TimestampMixin):
    __tablename__ = "audit_logs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    action: Mapped[str] = mapped_column(String(100), nullable=False)
    entity_type: Mapped[str] = mapped_column(String(50), nullable=False)
    entity_id: Mapped[str] = mapped_column(String(36), nullable=False)
    audit_metadata: Mapped[Optional[dict]] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        nullable=True
    )

    user: Mapped["User"] = relationship(back_populates="audit_logs")

    __table_args__ = (
        Index("ix_audit_logs_user_id", "user_id"),
        Index("ix_audit_logs_entity_type_id", "entity_type", "entity_id"),
    )


class CompensationRule(Base, TimestampMixin):
    __tablename__ = "compensation_rules"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    serc_jurisdiction: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    regulation_ref: Mapped[str] = mapped_column(Text, nullable=False)
    min_outage_hours_for_compensation: Mapped[float] = mapped_column(Float, nullable=False)
    rate_per_hour_inr: Mapped[float] = mapped_column(Float, nullable=False)
    daily_maximum_inr: Mapped[float] = mapped_column(Float, nullable=False)
    effective_date: Mapped[str] = mapped_column(String(20), nullable=False)
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="active"
    )

    __table_args__ = (
    )


class ReliabilityMetric(Base, TimestampMixin):
    __tablename__ = "reliability_metrics"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    discom: Mapped[str] = mapped_column(String(255), nullable=False)
    period: Mapped[str] = mapped_column(String(20), nullable=False)
    saidi_hours: Mapped[float] = mapped_column(Float, nullable=False)
    saifi_count: Mapped[float] = mapped_column(Float, nullable=False)
    caidi_hours: Mapped[float] = mapped_column(Float, nullable=False)
    benchmark_target_saidi: Mapped[float] = mapped_column(Float, nullable=False)
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="compliant"
    )

    __table_args__ = (
        Index("ix_reliability_metrics_discom", "discom"),
        Index("ix_reliability_metrics_period", "period"),
    )


class DatasetRegistryItem(Base, TimestampMixin):
    __tablename__ = "dataset_registry"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    dataset_name: Mapped[str] = mapped_column(String(255), nullable=False)
    source: Mapped[str] = mapped_column(String(255), nullable=False)
    license: Mapped[str] = mapped_column(String(100), nullable=False)
    format: Mapped[str] = mapped_column(String(50), nullable=False)
    columns: Mapped[list] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=list, nullable=False
    )
    purpose: Mapped[str] = mapped_column(Text, nullable=False)
    record_count_estimate: Mapped[int] = mapped_column(Integer, nullable=False)
    preprocessing_status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="planned"
    )
    intended_module: Mapped[str] = mapped_column(
        String(50), nullable=False
    )