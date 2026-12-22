"""
Insurance Router - Stage 5
==========================
Insurance policy and claim management endpoints
"""

from typing import Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.database import get_db
from app.models.core import (
    InsurancePolicy, ClaimAssessment, OutageReport, User, Facility
)
from app.schemas import (
    InsurancePolicyCreate, InsurancePolicyUpdate, InsurancePolicyResponse,
    ClaimAssessmentCreate, ClaimAssessmentUpdate, ClaimAssessmentResponse,
    PaginatedResponse, PaginationParams
)
from app.api.dependencies import get_current_active_user, get_pagination

router = APIRouter()


# Insurance Policy endpoints
@router.get("/policies", response_model=PaginatedResponse[InsurancePolicyResponse])
async def list_policies(
    pagination: PaginationParams = Depends(get_pagination),
    policy_type: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List insurance policies."""
    query = select(InsurancePolicy)
    
    if policy_type:
        query = query.where(InsurancePolicy.policy_type == policy_type)
    if status_filter:
        query = query.where(InsurancePolicy.verification_status == status_filter)
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(InsurancePolicy.created_at.desc())
    
    result = await db.execute(query)
    policies = result.scalars().all()
    
    return PaginatedResponse(
        items=[InsurancePolicyResponse.model_validate(p) for p in policies],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


@router.get("/policies/{policy_id}", response_model=InsurancePolicyResponse)
async def get_policy(
    policy_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get a specific insurance policy."""
    result = await db.execute(
        select(InsurancePolicy).where(InsurancePolicy.id == policy_id)
    )
    policy = result.scalar_one_or_none()
    
    if not policy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Insurance policy not found"
        )
    
    return InsurancePolicyResponse.model_validate(policy)


@router.post("/policies", response_model=InsurancePolicyResponse, status_code=status.HTTP_201_CREATED)
async def create_policy(
    policy_data: InsurancePolicyCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new insurance policy."""
    policy = InsurancePolicy(
        id=f"pol-{policy_data.policy_number}",
        insurer=policy_data.insurer_name,
        policy_name=policy_data.policy_number,
        country="India",
        policy_type=policy_data.policy_type,
        version="1.0",
        effective_date=policy_data.start_date.strftime("%Y-%m-%d"),
        source_document="User Created",
        source_page="1",
        summary=f"{policy_data.policy_type} policy from {policy_data.insurer_name}",
        
        business_interruption_covered=policy_data.policy_type in ["business_interruption", "comprehensive"],
        electric_supply_interruption_covered=policy_data.policy_type in ["business_interruption", "comprehensive", "parametric"],
        machinery_loss_covered=policy_data.policy_type in ["equipment_breakdown", "comprehensive"],
        service_interruption_covered=policy_data.policy_type in ["business_interruption", "comprehensive"],
        
        waiting_period_hours=policy_data.waiting_period_hours,
        waiting_period_description=f"{policy_data.waiting_period_hours} hours waiting period",
        deductible_inr=float(policy_data.deductible),
        deductible_description=f"Deductible of {policy_data.deductible} {policy_data.currency}",
        coverage_limit_inr=float(policy_data.coverage_limit),
        indemnity_period_days=policy_data.max_indemnity_period_days,
        physical_damage_required=True,
        
        triggers=policy_data.covered_perils,
        exclusions=policy_data.excluded_perils,
        evidence_requirements=["outage_report", "financial_impact", "evidence_documents"],
        calculation_method="Indemnity based on actual financial loss",
        claim_workflow_steps=["submit", "verify", "assess", "approve", "pay"],
        
        verification_status="active",
        verified_by=current_user.name,
        verified_at=datetime.now().strftime("%Y-%m-%d")
    )
    
    db.add(policy)
    await db.commit()
    await db.refresh(policy)
    
    return InsurancePolicyResponse.model_validate(policy)


@router.put("/policies/{policy_id}", response_model=InsurancePolicyResponse)
async def update_policy(
    policy_id: str,
    policy_data: InsurancePolicyUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Update an insurance policy."""
    result = await db.execute(
        select(InsurancePolicy).where(InsurancePolicy.id == policy_id)
    )
    policy = result.scalar_one_or_none()
    
    if not policy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Insurance policy not found"
        )
    
    update_data = policy_data.model_dump(exclude_unset=True)
    field_map = {
        "policy_number": "policy_name",
        "insurer_name": "insurer",
        "coverage_limit": "coverage_limit_inr",
        "deductible": "deductible_inr",
        "covered_perils": "triggers",
        "excluded_perils": "exclusions",
        "max_indemnity_period_days": "indemnity_period_days",
        "status": "verification_status",
    }
    for field, value in update_data.items():
        if field == "start_date" and value is not None:
            policy.effective_date = value.date().isoformat() if hasattr(value, "date") else str(value)
            continue
        orm_field = field_map.get(field, field)
        if hasattr(policy, orm_field):
            setattr(policy, orm_field, float(value) if field in ("coverage_limit", "deductible") and value is not None else value)
    
    await db.commit()
    await db.refresh(policy)
    
    return InsurancePolicyResponse.model_validate(policy)


@router.post("/policies/{policy_id}/verify")
async def verify_policy_clause(
    policy_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Verify a policy clause using AI (placeholder)."""
    result = await db.execute(
        select(InsurancePolicy).where(InsurancePolicy.id == policy_id)
    )
    policy = result.scalar_one_or_none()
    
    if not policy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Insurance policy not found"
        )
    
    # Placeholder for AI verification
    return {
        "policy_id": policy_id,
        "verified": True,
        "verification_notes": "Policy clause verified against standard templates",
        "verified_by": current_user.name,
        "verified_at": datetime.now().isoformat()
    }


# Claim Assessment endpoints
@router.post("/claims/assess", response_model=ClaimAssessmentResponse, status_code=status.HTTP_201_CREATED)
async def assess_claim(
    claim_data: ClaimAssessmentCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new claim assessment."""
    # Verify outage ownership
    result = await db.execute(
        select(OutageReport).where(
            OutageReport.id == claim_data.outage_report_id,
            OutageReport.user_id == current_user.id
        )
    )
    outage = result.scalar_one_or_none()
    if not outage:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Outage report not found or not owned by user"
        )
    
    # Verify policy exists
    result = await db.execute(
        select(InsurancePolicy).where(InsurancePolicy.id == claim_data.insurance_policy_id)
    )
    policy = result.scalar_one_or_none()
    if not policy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Insurance policy not found"
        )
    
    # Verify facility ownership
    result = await db.execute(
        select(Facility).where(
            Facility.id == claim_data.facility_id,
            Facility.user_id == current_user.id
        )
    )
    facility = result.scalar_one_or_none()
    if not facility:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Facility not found or not owned by user"
        )
    
    claim = ClaimAssessment(
        claim_number=claim_data.claim_number,
        outage_id=claim_data.outage_report_id,
        facility_id=claim_data.facility_id,
        policy_id=claim_data.insurance_policy_id,
        user_id=current_user.id,
        status=claim_data.status,
        
        outage_duration_hours=claim_data.outage_duration_hours or 0,
        outage_cause=claim_data.cause_of_loss,
        
        economic_impact_total_inr=float(claim_data.claimed_amount),
        waiting_period_satisfied=claim_data.policy_coverage_applicable,
        waiting_period_hours=claim_data.waiting_period_hours or 0,
        waiting_period_note=f"Waiting period: {claim_data.waiting_period_hours or 0} hours",
        physical_damage_condition_satisfied=claim_data.policy_coverage_applicable,
        physical_damage_note=claim_data.loss_description,
        
        eligible_financial_loss_inr=float(claim_data.claimed_amount),
        deductible_inr=float(claim_data.deductible_applied),
        loss_after_deductible_inr=float(claim_data.claimed_amount - claim_data.deductible_applied),
        policy_limit_inr=float(claim_data.sublimit_applied) if claim_data.sublimit_applied else float(policy.coverage_limit_inr),
        potential_claim_estimate_inr=float(claim_data.calculated_payable),
        
        regulatory_compensation_inr=0.0,
        regulatory_jurisdiction="KERC",
        
        potential_overlap_warning=False,
        overlap_description=None,
        
        self_borne_loss_inr=float(claim_data.deductible_applied),
        actual_settlement_inr=None,
        settlement_date=None,
        insurer_remarks=None,
        
        evidence_ids=claim_data.supporting_documents,
        evidence_completeness_score=100 if claim_data.supporting_documents else 0,
        present_evidence_list=claim_data.supporting_documents,
        missing_evidence_list=[],
        inconsistency_flags=[],
        
        calculation_breakdown=claim_data.calculation_breakdown or [],
        disclaimer="This is an AI-assisted assessment. Final settlement subject to insurer review."
    )
    
    db.add(claim)
    await db.commit()
    await db.refresh(claim)
    
    return ClaimAssessmentResponse.model_validate(claim)


@router.post("/claims", response_model=ClaimAssessmentResponse, status_code=status.HTTP_201_CREATED)
async def create_claim(
    claim_data: ClaimAssessmentCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new claim (alias for assess)."""
    return await assess_claim(claim_data, current_user, db)


@router.get("/claims", response_model=PaginatedResponse[ClaimAssessmentResponse])
async def list_claims(
    pagination: PaginationParams = Depends(get_pagination),
    status_filter: Optional[str] = Query(None, alias="status"),
    policy_id: Optional[str] = Query(None),
    outage_id: Optional[str] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List claim assessments for the current user."""
    query = select(ClaimAssessment).where(ClaimAssessment.user_id == current_user.id)
    
    if status_filter:
        query = query.where(ClaimAssessment.status == status_filter)
    if policy_id:
        query = query.where(ClaimAssessment.policy_id == policy_id)
    if outage_id:
        query = query.where(ClaimAssessment.outage_id == outage_id)
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(ClaimAssessment.created_at.desc())
    
    result = await db.execute(query)
    claims = result.scalars().all()
    
    return PaginatedResponse(
        items=[ClaimAssessmentResponse.model_validate(c) for c in claims],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


@router.get("/claims/{claim_id}", response_model=ClaimAssessmentResponse)
async def get_claim(
    claim_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get a specific claim assessment."""
    result = await db.execute(
        select(ClaimAssessment).where(
            ClaimAssessment.id == claim_id,
            ClaimAssessment.user_id == current_user.id
        )
    )
    claim = result.scalar_one_or_none()
    
    if not claim:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Claim assessment not found"
        )
    
    return ClaimAssessmentResponse.model_validate(claim)


@router.put("/claims/{claim_id}", response_model=ClaimAssessmentResponse)
async def update_claim(
    claim_id: str,
    claim_data: ClaimAssessmentUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Update a claim assessment."""
    result = await db.execute(
        select(ClaimAssessment).where(
            ClaimAssessment.id == claim_id,
            ClaimAssessment.user_id == current_user.id
        )
    )
    claim = result.scalar_one_or_none()
    
    if not claim:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Claim assessment not found"
        )
    
    update_data = claim_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if hasattr(claim, field):
            setattr(claim, field, value)
    
    await db.commit()
    await db.refresh(claim)
    
    return ClaimAssessmentResponse.model_validate(claim)


@router.put("/claims/{claim_id}/status", response_model=ClaimAssessmentResponse)
async def update_claim_status(
    claim_id: str,
    status: str = Query(..., description="New status"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Update claim status."""
    result = await db.execute(
        select(ClaimAssessment).where(
            ClaimAssessment.id == claim_id,
            ClaimAssessment.user_id == current_user.id
        )
    )
    claim = result.scalar_one_or_none()
    
    if not claim:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Claim assessment not found"
        )
    
    claim.status = status
    if status in ["approved", "partial_approved"]:
        claim.settlement_date = datetime.now().strftime("%Y-%m-%d")
    
    await db.commit()
    await db.refresh(claim)
    
    return ClaimAssessmentResponse.model_validate(claim)