"""
Pydantic Schemas for FastAPI - Stage 4
=======================================
Matches existing frontend API contracts from Express backend.
All schemas use snake_case fields matching SQLAlchemy models.
Frontend expects camelCase - handled by alias_generator in FastAPI.
"""

from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP
from typing import Generic, List, Literal, TypeVar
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
# AUTH SCHEMAS
# =====================================================================

class UserCreate(BaseSchema):
    email: str = Field(..., max_length=255)
    full_name: str = Field(..., max_length=255)
    password: str = Field(..., min_length=8, max_length=128)
    mobile: str | None = Field(None, max_length=50)
    role: Literal["admin", "engineer", "viewer"] = "engineer"
    organization_id: str | None = None


class UserLogin(BaseSchema):
    email: str
    password: str


class UserResponse(BaseSchema):
    id: str
    email: str
    full_name: str
    role: str
    organization_id: str | None = None
    preferred_language: str | None = None
    is_active: bool = True
    last_login: datetime | None = None
    # Canonical ORM / frontend fields (User in src/types)
    name: str = ""
    mobile: str | None = None
    state: str | None = None
    city: str | None = None
    organization_name: str | None = None
    created_at: datetime
    updated_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _map_canonical_fields(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
        else:
            return data
        if mapped.get("full_name") is None and mapped.get("name") is not None:
            mapped["full_name"] = mapped["name"]
        if not mapped.get("name") and mapped.get("full_name") is not None:
            mapped["name"] = mapped["full_name"]
        if mapped.get("organization_id") is None and mapped.get("organization_name") is not None:
            mapped["organization_id"] = mapped["organization_name"]
        if mapped.get("organization_name") is None and mapped.get("organization_id") is not None:
            mapped["organization_name"] = mapped["organization_id"]
        return mapped


class TokenResponse(BaseSchema):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# =====================================================================
# ORGANIZATION SCHEMAS
# =====================================================================

class OrganizationCreate(BaseSchema):
    name: str = Field(..., max_length=255)
    code: str = Field(..., max_length=50)
    address: str | None = None
    city: str | None = None
    state: str | None = None
    country: str | None = "India"
    gst_number: str | None = None
    contact_email: str | None = None
    contact_phone: str | None = None
    industry_type: str | None = None
    annual_revenue: Decimal | None = None
    employee_count: int | None = None


class OrganizationUpdate(BaseSchema):
    name: str | None = None
    address: str | None = None
    city: str | None = None
    state: str | None = None
    country: str | None = None
    gst_number: str | None = None
    contact_email: str | None = None
    contact_phone: str | None = None
    industry_type: str | None = None
    annual_revenue: Decimal | None = None
    employee_count: int | None = None


class OrganizationResponse(BaseSchema):
    id: str
    name: str
    code: str
    address: str | None = None
    city: str | None = None
    state: str | None = None
    country: str = "India"
    gst_number: str | None = None
    contact_email: str | None = None
    contact_phone: str | None = None
    industry_type: str | None = None
    annual_revenue: Decimal | None = None
    employee_count: int | None = None
    # Canonical ORM / frontend fields (Organization in src/types)
    industry_category: str | None = None
    primary_contact: str | None = None
    email: str | None = None
    created_at: datetime
    updated_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _map_canonical_fields(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
        else:
            return data
        if mapped.get("contact_email") is None and mapped.get("email") is not None:
            mapped["contact_email"] = mapped["email"]
        if mapped.get("email") is None and mapped.get("contact_email") is not None:
            mapped["email"] = mapped["contact_email"]
        if mapped.get("industry_type") is None and mapped.get("industry_category") is not None:
            mapped["industry_type"] = mapped["industry_category"]
        if mapped.get("industry_category") is None and mapped.get("industry_type") is not None:
            mapped["industry_category"] = mapped["industry_type"]
        return mapped


# =====================================================================
# ELECTRICITY CONNECTION SCHEMAS
# =====================================================================

class ElectricityConnectionCreate(BaseSchema):
    consumer_number: str = Field(..., max_length=100)
    consumer_name: str | None = None
    discom: str = Field(..., max_length=100)
    division: str | None = None
    sub_division: str | None = None
    connection_type: Literal["HT", "LT", "EHT", "residential", "commercial", "industrial", "agricultural", "other"] = "industrial"
    sanctioned_load_kw: Decimal | None = None
    contract_demand_kva: Decimal | None = None
    voltage_level: str | None = None
    tariff_category: str | None = None
    meter_number: str | None = None
    facility_id: str | None = None
    state: str = ""
    district: str = ""
    city: str = ""
    area: str = ""
    address: str = ""
    status: str = "active"
    substation_id: str | None = None
    feeder_id: str | None = None


class ElectricityConnectionUpdate(BaseSchema):
    consumer_number: str | None = None
    consumer_name: str | None = None
    discom: str | None = None
    division: str | None = None
    sub_division: str | None = None
    connection_type: Literal["HT", "LT", "EHT", "residential", "commercial", "industrial", "agricultural", "other"] | None = None
    sanctioned_load_kw: Decimal | None = None
    contract_demand_kva: Decimal | None = None
    voltage_level: str | None = None
    tariff_category: str | None = None
    meter_number: str | None = None
    facility_id: str | None = None
    state: str | None = None
    district: str | None = None
    city: str | None = None
    area: str | None = None
    address: str | None = None
    status: str | None = None
    substation_id: str | None = None
    feeder_id: str | None = None


class ElectricityConnectionResponse(BaseSchema):
    id: str
    consumer_number: str
    discom: str
    division: str | None = None
    sub_division: str | None = None
    connection_type: str
    sanctioned_load_kw: float | None
    contract_demand_kva: float | None
    voltage_level: str | None = None
    tariff_category: str | None
    meter_number: str | None
    facility_id: str | None
    user_id: str
    # Canonical ORM / frontend fields (ElectricityConnection in src/types)
    consumer_name: str = ""
    state: str = ""
    district: str = ""
    city: str = ""
    area: str = ""
    address: str = ""
    status: str = "active"
    substation_id: str | None = None
    feeder_id: str | None = None
    created_at: datetime
    updated_at: datetime


# =====================================================================
# FACILITY SCHEMAS
# =====================================================================

class FacilityCreate(BaseSchema):
    name: str = Field(..., max_length=255)
    code: str | None = Field(None, max_length=50)
    address: str | None = None
    city: str | None = None
    state: str | None = None
    country: str = "India"
    type: str = "industrial"
    primary_discom: str | None = None
    latitude: Decimal | None = None
    longitude: Decimal | None = None
    industry_id: str | None = None
    organization_id: str | None = None
    connection_ids: list[str] = Field(default_factory=list)


class FacilityUpdate(BaseSchema):
    name: str | None = None
    code: str | None = None
    address: str | None = None
    city: str | None = None
    state: str | None = None
    country: str | None = None
    latitude: Decimal | None = None
    longitude: Decimal | None = None
    industry_id: str | None = None
    organization_id: str | None = None
    connection_ids: list[str] | None = None


class FacilityResponse(BaseSchema):
    id: str
    name: str
    code: str | None = None
    address: str | None = None
    city: str | None = None
    state: str | None = None
    country: str = "India"
    latitude: Decimal | None = None
    longitude: Decimal | None = None
    industry_id: str | None = None
    organization_id: str | None = None
    connection_ids: list[str] = Field(default_factory=list)
    # Canonical ORM / frontend fields (Facility in src/types)
    user_id: str | None = None
    organization_name: str | None = None
    type: str | None = None
    primary_discom: str | None = None
    sanctioned_load_kw: float = 0.0
    contract_demand_kva: float | None = None
    tariff_category: str | None = None
    consumer_number: str | None = None
    feeder_name: str | None = None
    substation: str | None = None
    operating_shifts_per_day: int = 3
    operating_days_per_week: int | None = None
    avg_employees_per_shift: int | None = None
    typical_monthly_bill_inr: float | None = None
    has_backup_dg: bool = False
    dg_capacity_kva: float | None = None
    backup_cutover_minutes: float | None = None
    created_at: datetime
    updated_at: datetime


# =====================================================================
# PRODUCTION LINE SCHEMAS
# =====================================================================

class ProductionLineCreate(BaseSchema):
    name: str = Field(..., max_length=255)
    code: str | None = Field(None, max_length=50)
    facility_id: str
    industry_type: str | None = None
    equipment_details: dict | None = None
    capacity_per_hour: Decimal | None = None
    shifts_per_day: int = 1
    operating_hours_per_day: Decimal | None = None


class ProductionLineUpdate(BaseSchema):
    name: str | None = None
    code: str | None = None
    industry_type: str | None = None
    equipment_details: dict | None = None
    capacity_per_hour: Decimal | None = None
    shifts_per_day: int | None = None
    operating_hours_per_day: Decimal | None = None


class ProductionLineResponse(BaseSchema):
    id: str
    name: str
    code: str | None
    facility_id: str
    industry_type: str | None
    equipment_details: dict | None
    capacity_per_hour: Decimal | None
    shifts_per_day: int
    operating_hours_per_day: Decimal | None
    created_at: datetime
    updated_at: datetime


# =====================================================================
# OUTAGE REPORT SCHEMAS
# =====================================================================

class OutageReportCreate(BaseSchema):
    connection_id: str
    facility_id: str | None = None
    production_line_id: str | None = None
    outage_type: Literal["scheduled", "unscheduled", "momentary", "voltage_sag", "voltage_swell", "transient", "harmonics", "frequency_deviation"]
    start_time: datetime
    end_time: datetime | None = None
    duration_minutes: int | None = None
    reported_by: str
    description: str | None = None
    cause: str | None = None
    affected_load_kw: Decimal | None = None
    affected_equipment: list[str] = Field(default_factory=list)
    weather_conditions: str | None = None
    grid_frequency_hz: Decimal | None = None
    voltage_pre_outage: Decimal | None = None
    voltage_post_restoration: Decimal | None = None
    evidence_files: list[str] = Field(default_factory=list)


class OutageReportUpdate(BaseSchema):
    connection_id: str | None = None
    facility_id: str | None = None
    production_line_id: str | None = None
    outage_type: Literal["scheduled", "unscheduled", "momentary", "voltage_sag", "voltage_swell", "transient", "harmonics", "frequency_deviation"] | None = None
    start_time: datetime | None = None
    end_time: datetime | None = None
    duration_minutes: int | None = None
    reported_by: str | None = None
    description: str | None = None
    cause: str | None = None
    affected_load_kw: Decimal | None = None
    affected_equipment: list[str] | None = None
    weather_conditions: str | None = None
    grid_frequency_hz: Decimal | None = None
    voltage_pre_outage: Decimal | None = None
    voltage_post_restoration: Decimal | None = None
    evidence_files: list[str] | None = None
    status: Literal["reported", "under_verification", "confirmed", "in_progress", "restored", "closed", "disputed"] | None = None
    restored_verified_by: str | None = None
    restoration_time: datetime | None = None


class LossInputs(BaseSchema):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    lost_units_per_hour: Decimal = Field(ge=0, le=1000000, decimal_places=2)
    contribution_per_unit: Decimal = Field(ge=0, le=10000000, decimal_places=2)
    idle_labour_per_hour: Decimal = Field(ge=0, le=100000000, decimal_places=2)
    equipment_cost: Decimal = Field(ge=0, le=10000000000, decimal_places=2)
    fuel_litres: Decimal = Field(ge=0, le=1000000, decimal_places=2)
    price_per_litre: Decimal = Field(ge=0, le=100000, decimal_places=2)


class AssessmentTerms(BaseSchema):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False, str_strip_whitespace=True)
    policy_label: str = Field(min_length=1, max_length=100)
    valid_from: date
    valid_until: date
    trigger: Literal["confirmed", "excluded", "unknown"]
    damage: Literal["not_required", "confirmed", "absent", "unknown"]
    categories: list[Literal["production", "labour", "equipment", "generator"]] = Field(max_length=4)
    waiting_minutes: int = Field(ge=0, le=525600)
    deductible: Decimal = Field(ge=0, le=1000000000000, decimal_places=2)
    limit: Decimal = Field(ge=0, le=1000000000000, decimal_places=2)

    @model_validator(mode="after")
    def check_terms(self):
        if self.valid_until < self.valid_from:
            raise ValueError("Policy end date must be on or after the start date.")
        if len(set(self.categories)) != len(self.categories):
            raise ValueError("Choose each cost category only once.")
        return self


class RecoveryEstimate(BaseSchema):
    terms: AssessmentTerms
    event_date: date
    status: Literal["review", "blocked", "estimated"]
    reasons: list[str]
    selected_loss: Decimal
    deductible_applied: Decimal | None
    above_limit: Decimal | None
    recovery: Decimal | None
    remaining: Decimal | None

    @classmethod
    def assess(cls, terms: AssessmentTerms, loss: "LossEstimate", start: datetime, minutes: int):
        # SQLite returns UTC values without the timezone offset.
        if start.tzinfo is None:
            start = start.replace(tzinfo=timezone.utc)
        event_date = start.astimezone(timezone(timedelta(hours=5, minutes=30))).date()
        zero = Decimal("0.00")
        selected = sum((getattr(loss, key) for key in terms.categories), zero)
        blocked = []
        review = []
        if not terms.valid_from <= event_date <= terms.valid_until:
            blocked.append("The outage started outside the policy dates.")
        if terms.trigger == "excluded":
            blocked.append("The outage cause was marked as excluded.")
        elif terms.trigger == "unknown":
            review.append("Confirm that the policy covers this outage cause.")
        if terms.damage == "absent":
            blocked.append("Required physical damage was marked as absent.")
        elif terms.damage == "unknown":
            review.append("Check the physical damage requirement.")
        if minutes < terms.waiting_minutes:
            blocked.append("Outage duration was below the minimum duration.")
        if not selected:
            blocked.append("No loss was included in the selected categories.")
        status = "blocked" if blocked else "review" if review else "estimated"
        applied = excess = recovery = zero
        if status == "estimated":
            applied = min(selected, terms.deductible).quantize(zero)
            recovery = min(selected - applied, terms.limit).quantize(zero)
            excess = selected - applied - recovery
        return cls(
            terms=terms, event_date=event_date, status=status, reasons=blocked + review,
            selected_loss=selected, deductible_applied=None if status == "review" else applied,
            above_limit=None if status == "review" else excess,
            recovery=None if status == "review" else recovery,
            remaining=None if status == "review" else loss.total - recovery,
        )


class LossEstimate(BaseSchema):
    insurance: RecoveryEstimate | None = None
    inputs: LossInputs
    production: Decimal
    labour: Decimal
    equipment: Decimal
    generator: Decimal
    total: Decimal

    @classmethod
    def calculate(cls, inputs: LossInputs, minutes: int):
        def money(value: Decimal):
            return value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

        production = money(inputs.lost_units_per_hour * inputs.contribution_per_unit * minutes / 60)
        labour = money(inputs.idle_labour_per_hour * minutes / 60)
        equipment = money(inputs.equipment_cost)
        generator = money(inputs.fuel_litres * inputs.price_per_litre)
        return cls(
            inputs=inputs, production=production, labour=labour,
            equipment=equipment, generator=generator,
            total=production + labour + equipment + generator,
        )


    @classmethod
    def from_saved(cls, saved: dict, minutes: int, start: datetime):
        # Pre-assessment records contain only the original loss fields.
        values = saved.copy()
        terms = values.pop("insurance_terms", None)
        loss = cls.calculate(LossInputs.model_validate(values), minutes)
        if terms is not None:
            loss.insurance = RecoveryEstimate.assess(
                AssessmentTerms.model_validate(terms), loss, start, minutes
            )
        return loss


class OutageReportResponse(BaseSchema):
    loss_estimate: LossEstimate | None = None
    id: str
    connection_id: str
    facility_id: str | None
    production_line_id: str | None
    outage_type: str
    start_time: datetime
    end_time: datetime | None = None
    duration_minutes: int | None
    reported_by: str | None = None
    description: str | None
    cause: str | None = None
    affected_load_kw: Decimal | None = None
    affected_equipment: list[str] = []
    weather_conditions: str | None = None
    grid_frequency_hz: Decimal | None = None
    voltage_pre_outage: Decimal | None = None
    voltage_post_restoration: Decimal | None = None
    evidence_files: list[str] = []
    status: str
    restored_verified_by: str | None = None
    restoration_time: datetime | None
    # Canonical ORM / frontend fields (OutageReport in src/types)
    user_id: str | None = None
    approximate_time_desc: str | None = None
    latitude: float = 0.0
    longitude: float = 0.0
    estimated_restoration_time: datetime | None = None
    corroborated_reports_count: int = 1
    incident_id: str | None = None
    restoration_notes: str | None = None
    voltage_recorded_before_trip: float | None = None
    substation_tripped: str | None = None
    feeder_name: str | None = None
    created_at: datetime
    updated_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _map_restoration_time(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
        else:
            return data
        # Derive the estimate from the current report so duration edits cannot leave stale totals.
        saved = getattr(data, "loss_inputs", None)
        minutes = mapped.get("duration_minutes")
        if saved and mapped.get("restoration_time") and minutes is not None and minutes >= 0:
            mapped["loss_estimate"] = LossEstimate.from_saved(saved.inputs, minutes, mapped["start_time"])
        if mapped.get("end_time") is None:
            mapped["end_time"] = mapped.get("restoration_time") or mapped.get("endTime")
        if mapped.get("restoration_time") is None:
            mapped["restoration_time"] = mapped.get("end_time")
        return mapped
# OUTAGE EVIDENCE SCHEMAS
# =====================================================================

class OutageEvidenceCreate(BaseSchema):
    outage_report_id: str
    category: Literal["meter_reading", "scada_screenshot", "protection_log", "discom_notification", "field_photo", "video", "maintenance_record", "witness_statement", "other"]
    file_url: str
    file_name: str
    file_size: int | None = None
    mime_type: str | None = None
    description: str | None = None
    captured_at: datetime | None = None
    captured_by: str | None = None
    evidence_metadata: dict | None = None


class OutageEvidenceResponse(BaseSchema):
    id: str
    outage_report_id: str
    category: str
    file_url: str
    file_name: str
    file_size: int | None
    mime_type: str | None
    description: str | None
    captured_at: datetime | None
    captured_by: str | None
    evidence_metadata: dict | None
    uploaded_at: datetime


# =====================================================================
# INSURANCE POLICY SCHEMAS
# =====================================================================

class InsurancePolicyCreate(BaseSchema):
    policy_number: str = Field(..., max_length=100)
    insurer_name: str = Field(..., max_length=255)
    policy_type: Literal["business_interruption", "equipment_breakdown", "property_damage", "comprehensive", "parametric"]
    coverage_limit: Decimal
    deductible: Decimal
    premium_amount: Decimal
    currency: str = "INR"
    start_date: datetime
    end_date: datetime
    connection_ids: list[str] = Field(default_factory=list)
    facility_ids: list[str] = Field(default_factory=list)
    covered_perils: list[str] = Field(default_factory=list)
    excluded_perils: list[str] = Field(default_factory=list)
    waiting_period_hours: int = 0
    max_indemnity_period_days: int = 365
    coinsurance_percentage: Decimal = Decimal("100")
    sublimits: dict | None = None
    conditions: list[str] = Field(default_factory=list)
    endorsements: list[str] = Field(default_factory=list)


class InsurancePolicyUpdate(BaseSchema):
    policy_number: str | None = None
    insurer_name: str | None = None
    policy_type: Literal["business_interruption", "equipment_breakdown", "property_damage", "comprehensive", "parametric"] | None = None
    coverage_limit: Decimal | None = None
    deductible: Decimal | None = None
    premium_amount: Decimal | None = None
    currency: str | None = None
    start_date: datetime | None = None
    end_date: datetime | None = None
    connection_ids: list[str] | None = None
    facility_ids: list[str] | None = None
    covered_perils: list[str] | None = None
    excluded_perils: list[str] | None = None
    waiting_period_hours: int | None = None
    max_indemnity_period_days: int | None = None
    coinsurance_percentage: Decimal | None = None
    sublimits: dict | None = None
    conditions: list[str] | None = None
    endorsements: list[str] | None = None
    status: Literal["active", "expired", "cancelled", "pending_renewal"] | None = None


class InsurancePolicyResponse(BaseSchema):
    id: str
    # Legacy schema fields
    policy_number: str
    insurer_name: str
    policy_type: str
    coverage_limit: float
    deductible: float
    premium_amount: float
    currency: str
    start_date: datetime
    end_date: datetime
    connection_ids: list[str]
    facility_ids: list[str]
    covered_perils: list[str]
    excluded_perils: list[str]
    waiting_period_hours: int
    max_indemnity_period_days: int
    coinsurance_percentage: float
    sublimits: dict | None = None
    conditions: list[str]
    endorsements: list[str]
    status: str
    # Canonical ORM / frontend fields (InsurancePolicy in src/types)
    insurer: str = ""
    policy_name: str = ""
    country: str = "India"
    version: str = ""
    effective_date: str = ""
    source_document: str = ""
    source_page: str = ""
    summary: str = ""
    business_interruption_covered: bool = False
    electric_supply_interruption_covered: bool = False
    machinery_loss_covered: bool = False
    service_interruption_covered: bool = False
    waiting_period_description: str = ""
    deductible_inr: float = 0.0
    deductible_description: str = ""
    coverage_limit_inr: float = 0.0
    indemnity_period_days: int = 0
    physical_damage_required: bool = False
    triggers: list[str] = Field(default_factory=list)
    exclusions: list[str] = Field(default_factory=list)
    evidence_requirements: list[str] = Field(default_factory=list)
    calculation_method: str = ""
    claim_workflow_steps: list[str] = Field(default_factory=list)
    verification_status: str = ""
    verified_by: str | None = None
    verified_at: str | None = None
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
        else:
            return data

        def pick(*names):
            for n in names:
                v = mapped.get(n)
                if v is not None and v != "":
                    return v
            return None

        def parse_start(value):
            if isinstance(value, datetime):
                return value
            if isinstance(value, str) and value:
                try:
                    return datetime.fromisoformat(value)
                except ValueError:
                    return None
            return None

        # Legacy <- canonical
        if not mapped.get("policy_number"):
            mapped["policy_number"] = pick("policy_name", "id") or ""
        if not mapped.get("insurer_name"):
            mapped["insurer_name"] = pick("insurer") or ""
        if mapped.get("coverage_limit") is None:
            v = pick("coverage_limit_inr", "coverage_limit")
            mapped["coverage_limit"] = float(v) if v is not None else 0.0
        if mapped.get("deductible") is None:
            v = pick("deductible_inr", "deductible")
            mapped["deductible"] = float(v) if v is not None else 0.0
        if mapped.get("premium_amount") is None:
            mapped["premium_amount"] = float(mapped.get("premium_amount") or 0)
        if not mapped.get("currency"):
            mapped["currency"] = "INR"
        start = parse_start(mapped.get("start_date")) or parse_start(mapped.get("effective_date")) or mapped.get("created_at")
        if start is not None:
            mapped["start_date"] = start
            if mapped.get("end_date") is None:
                days = int(pick("max_indemnity_period_days", "indemnity_period_days") or 0)
                from datetime import timedelta
                mapped["end_date"] = start + timedelta(days=days)
        if mapped.get("connection_ids") is None:
            mapped["connection_ids"] = []
        if mapped.get("facility_ids") is None:
            mapped["facility_ids"] = []
        if mapped.get("covered_perils") is None:
            mapped["covered_perils"] = list(mapped.get("triggers") or [])
        if mapped.get("excluded_perils") is None:
            mapped["excluded_perils"] = list(mapped.get("exclusions") or [])
        if mapped.get("waiting_period_hours") is None:
            mapped["waiting_period_hours"] = 0
        if mapped.get("max_indemnity_period_days") is None:
            mapped["max_indemnity_period_days"] = int(pick("indemnity_period_days") or 0)
        if mapped.get("coinsurance_percentage") is None:
            mapped["coinsurance_percentage"] = 100.0
        if mapped.get("conditions") is None:
            mapped["conditions"] = []
        if mapped.get("endorsements") is None:
            mapped["endorsements"] = []
        if not mapped.get("status"):
            mapped["status"] = pick("verification_status") or ""

        # Canonical <- legacy
        if not mapped.get("insurer"):
            mapped["insurer"] = pick("insurer_name") or ""
        if not mapped.get("policy_name"):
            mapped["policy_name"] = pick("policy_number", "id") or ""
        if not mapped.get("effective_date"):
            sd = parse_start(mapped.get("start_date"))
            mapped["effective_date"] = sd.date().isoformat() if sd is not None else ""
        if mapped.get("coverage_limit_inr") is None:
            mapped["coverage_limit_inr"] = float(mapped.get("coverage_limit") or 0)
        if mapped.get("deductible_inr") is None:
            mapped["deductible_inr"] = float(mapped.get("deductible") or 0)
        if not mapped.get("indemnity_period_days"):
            mapped["indemnity_period_days"] = int(mapped.get("max_indemnity_period_days") or 0)
        if not mapped.get("triggers"):
            mapped["triggers"] = list(mapped.get("covered_perils") or [])
        if not mapped.get("exclusions"):
            mapped["exclusions"] = list(mapped.get("excluded_perils") or [])
        if not mapped.get("verification_status"):
            mapped["verification_status"] = mapped.get("status") or ""
        for lst in ("evidence_requirements", "claim_workflow_steps"):
            if mapped.get(lst) is None:
                mapped[lst] = []
        return mapped


# =====================================================================
# FINANCIAL IMPACT SCHEMAS
# =====================================================================

class FinancialImpactCreate(BaseSchema):
    outage_report_id: str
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
    calculation_details: dict | None = None


class FinancialImpactResponse(BaseSchema):
    id: str
    outage_report_id: str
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
    total_direct_loss: Decimal
    total_indirect_loss: Decimal
    total_loss: Decimal
    calculation_details: dict | None
    created_at: datetime
    updated_at: datetime


# =====================================================================
# CLAIM ASSESSMENT SCHEMAS
# =====================================================================

class ClaimAssessmentCreate(BaseSchema):
    insurance_policy_id: str
    outage_report_id: str
    claim_number: str = Field(..., max_length=100)
    incident_date: datetime
    reported_date: datetime
    claimed_amount: Decimal
    loss_description: str
    cause_of_loss: str
    policy_coverage_applicable: bool = True
    deductible_applied: Decimal = Decimal("0")
    coinsurance_applied: Decimal = Decimal("100")
    sublimit_applied: Decimal | None = None
    depreciation_applied: Decimal = Decimal("0")
    salvage_value: Decimal = Decimal("0")
    calculated_payable: Decimal = Decimal("0")
    status: Literal["submitted", "under_review", "additional_info_required", "approved", "partial_approved", "rejected", "closed"] = "submitted"
    adjuster_name: str | None = None
    adjuster_notes: str | None = None
    supporting_documents: list[str] = Field(default_factory=list)
    calculation_breakdown: dict | None = None


class ClaimAssessmentUpdate(BaseSchema):
    claimed_amount: Decimal | None = None
    loss_description: str | None = None
    cause_of_loss: str | None = None
    policy_coverage_applicable: bool | None = None
    deductible_applied: Decimal | None = None
    coinsurance_applied: Decimal | None = None
    sublimit_applied: Decimal | None = None
    depreciation_applied: Decimal | None = None
    salvage_value: Decimal | None = None
    calculated_payable: Decimal | None = None
    status: Literal["submitted", "under_review", "additional_info_required", "approved", "partial_approved", "rejected", "closed"] | None = None
    adjuster_name: str | None = None
    adjuster_notes: str | None = None
    supporting_documents: list[str] | None = None
    calculation_breakdown: dict | None = None
    approved_date: datetime | None = None
    paid_date: datetime | None = None


class ClaimAssessmentResponse(BaseSchema):
    id: str
    insurance_policy_id: str
    outage_report_id: str
    claim_number: str
    incident_date: datetime
    reported_date: datetime
    claimed_amount: Decimal
    loss_description: str
    cause_of_loss: str
    policy_coverage_applicable: bool
    deductible_applied: Decimal
    coinsurance_applied: Decimal
    sublimit_applied: Decimal | None
    depreciation_applied: Decimal
    salvage_value: Decimal
    calculated_payable: Decimal
    status: str
    adjuster_name: str | None
    adjuster_notes: str | None
    supporting_documents: list[str]
    calculation_breakdown: dict | None
    approved_date: datetime | None
    paid_date: datetime | None
    created_at: datetime
    updated_at: datetime


# =====================================================================
# NOTIFICATION SCHEMAS
# =====================================================================

class NotificationCreate(BaseSchema):
    user_id: str
    title: str = Field(..., max_length=255)
    message: str
    type: Literal["info", "warning", "error", "success", "outage_alert", "claim_update", "system"]
    reference_id: str | None = None
    reference_type: str | None = None
    action_url: str | None = None


class NotificationResponse(BaseSchema):
    id: str
    user_id: str
    title: str
    message: str
    type: str
    reference_id: str | None
    reference_type: str | None
    action_url: str | None
    is_read: bool
    read_at: datetime | None
    created_at: datetime


# =====================================================================
# AUDIT LOG SCHEMAS
# =====================================================================

class AuditLogResponse(BaseSchema):
    id: str
    user_id: str | None
    action: str
    entity_type: str
    entity_id: str
    old_values: dict | None
    new_values: dict | None
    ip_address: str | None
    user_agent: str | None
    audit_metadata: dict | None
    created_at: datetime


# =====================================================================
# COMPENSATION RULE SCHEMAS
# =====================================================================

class CompensationRuleCreate(BaseSchema):
    discom: str
    state: str
    connection_type: Literal["HT", "LT", "EHT"]
    outage_type: str
    min_duration_minutes: int
    compensation_per_kva: Decimal
    max_compensation: Decimal | None = None
    conditions: dict | None = None
    effective_from: datetime
    effective_to: datetime | None = None
    regulation_reference: str | None = None


class CompensationRuleResponse(BaseSchema):
    id: str
    discom: str
    state: str
    connection_type: str
    outage_type: str
    min_duration_minutes: int
    compensation_per_kva: Decimal
    max_compensation: Decimal | None
    conditions: dict | None
    effective_from: datetime
    effective_to: datetime | None
    regulation_reference: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime


# =====================================================================
# RELIABILITY METRIC SCHEMAS
# =====================================================================

class ReliabilityMetricCreate(BaseSchema):
    connection_id: str
    period_start: datetime
    period_end: datetime
    saidi: Decimal | None = None
    saifi: Decimal | None = None
    caidi: Decimal | None = None
    maifi: Decimal | None = None
    asai: Decimal | None = None
    total_outages: int = 0
    total_duration_minutes: int = 0
    planned_outages: int = 0
    unplanned_outages: int = 0
    momentary_outages: int = 0


class ReliabilityMetricResponse(BaseSchema):
    id: str
    connection_id: str
    period_start: datetime
    period_end: datetime
    saidi: Decimal | None
    saifi: Decimal | None
    caidi: Decimal | None
    maifi: Decimal | None
    asai: Decimal | None
    total_outages: int
    total_duration_minutes: int
    planned_outages: int
    unplanned_outages: int
    momentary_outages: int
    created_at: datetime
    updated_at: datetime


# =====================================================================
# DATASET REGISTRY SCHEMAS
# =====================================================================

class DatasetRegistryCreate(BaseSchema):
    name: str = Field(..., max_length=255)
    description: str | None = None
    source: str | None = None
    file_path: str | None = None
    file_size: int | None = None
    row_count: int | None = None
    column_schema: dict | None = None
    tags: list[str] = Field(default_factory=list)
    version: str = "1.0"
    status: Literal["draft", "active", "archived", "deprecated"] = "draft"


class DatasetRegistryResponse(BaseSchema):
    id: str
    name: str
    description: str | None
    source: str | None
    file_path: str | None
    file_size: int | None
    row_count: int | None
    column_schema: dict | None
    tags: list[str]
    version: str
    status: str
    uploaded_by: str | None
    created_at: datetime
    updated_at: datetime


T = TypeVar('T')


# =====================================================================
# PAGINATION
# =====================================================================

class PaginationParams(BaseSchema):
    page: int = Field(1, ge=1)
    page_size: int = Field(20, ge=1, le=100)
    sort_by: str | None = None
    sort_order: Literal["asc", "desc"] = "desc"


class PaginatedResponse(BaseSchema, Generic[T]):
    items: List[T]
    total: int
    page: int
    page_size: int
    total_pages: int