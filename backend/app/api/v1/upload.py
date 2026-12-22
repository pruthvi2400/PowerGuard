"""
Upload Router - Stage 5
=======================
File upload endpoints for evidence and documents
"""

import os
import uuid
from datetime import datetime
from pathlib import Path
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.config import settings
from app.core.database import get_db
from app.models.core import OutageEvidence, ClaimAssessment, OutageReport, User
from app.models.cost import EvidenceDocument
from app.schemas import (
    EvidenceDocumentResponse,
    PaginatedResponse,
    PaginationParams
)
from app.api.dependencies import get_current_active_user, get_pagination

router = APIRouter()

# Allowed file types and max size
ALLOWED_MIME_TYPES = {
    "image/jpeg", "image/png", "image/gif", "image/webp",
    "application/pdf",
    "text/plain", "text/csv",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "video/mp4", "video/quicktime"
}
MAX_FILE_SIZE = settings.MAX_FILE_SIZE_MB * 1024 * 1024  # Convert to bytes

# Ensure upload directory exists
UPLOAD_DIR = Path(settings.UPLOAD_DIR)
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def validate_file(file: UploadFile) -> None:
    """Validate uploaded file."""
    if file.size and file.size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File size exceeds maximum allowed size of {settings.MAX_FILE_SIZE_MB}MB"
        )
    
    if file.content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"File type {file.content_type} not allowed. Allowed types: {', '.join(ALLOWED_MIME_TYPES)}"
        )


def generate_safe_filename(original_filename: str) -> str:
    """Generate a safe filename with UUID prefix."""
    ext = Path(original_filename).suffix.lower()
    safe_name = f"{uuid.uuid4().hex}{ext}"
    return safe_name


def _parse_dt(value):
    if not value:
        return None
    if isinstance(value, datetime):
        return value
    try:
        return datetime.fromisoformat(str(value))
    except ValueError:
        return None


def _evidence_document_response(document: EvidenceDocument) -> EvidenceDocumentResponse:
    """Map the cost.EvidenceDocument ORM row to the API response schema."""
    return EvidenceDocumentResponse(
        id=document.id,
        claim_assessment_id=None,
        outage_report_id=None,
        document_type=document.document_type,
        title=document.file_name,
        description=document.notes,
        file_url=document.file_url or "",
        file_name=document.file_name,
        file_size=(document.file_size_kb or 0) * 1024,
        mime_type=document.file_type,
        captured_at=_parse_dt(document.document_date),
        captured_by=document.uploaded_by,
        verified=document.verification_status in ("verified", "user_verified"),
        verified_by=document.verified_by,
        verified_at=_parse_dt(document.verified_at),
        tags=[],
        metadata=document.ocr_extracted_data,
        uploaded_at=document.created_at,
    )


@router.post("/evidence", response_model=EvidenceDocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_evidence(
    file: UploadFile = File(...),
    outage_report_id: str = Form(...),
    category: str = Form("outage_evidence"),
    description: str = Form(""),
    captured_at: Optional[str] = Form(None),
    captured_by: Optional[str] = Form(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Upload evidence file for an outage report."""
    validate_file(file)
    
    # Verify outage ownership
    result = await db.execute(
        select(OutageReport).where(
            OutageReport.id == outage_report_id,
            OutageReport.user_id == current_user.id
        )
    )
    outage = result.scalar_one_or_none()
    if not outage:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Outage report not found or not owned by user"
        )
    
    # Save file
    safe_filename = generate_safe_filename(file.filename)
    file_path = UPLOAD_DIR / "evidence" / safe_filename
    file_path.parent.mkdir(parents=True, exist_ok=True)
    
    content = await file.read()
    file_path.write_bytes(content)
    
    # Create evidence record
    evidence = OutageEvidence(
        id=f"ev-{uuid.uuid4().hex[:12]}",
        user_id=current_user.id,
        outage_id=outage_report_id,
        connection_id=outage.connection_id,
        category=category,
        evidence_type=file.content_type or "unknown",
        file_name=file.filename,
        file_size=len(content),
        file_type=file.content_type or "application/octet-stream",
        file_url=f"/uploads/evidence/{safe_filename}",
        description=description or f"Evidence for outage {outage_report_id}",
        verification_status="pending",
        timestamp=captured_at or datetime.now().isoformat(),
        source=captured_by or current_user.name,
        evidence_metadata={
            "original_filename": file.filename,
            "uploaded_by": current_user.id,
            "uploaded_at": datetime.now().isoformat()
        }
    )
    
    db.add(evidence)
    await db.commit()
    await db.refresh(evidence)
    
    return EvidenceDocumentResponse(
        id=evidence.id,
        claim_assessment_id=None,
        outage_report_id=evidence.outage_id,
        document_type=category,
        title=evidence.file_name,
        description=evidence.description,
        file_url=evidence.file_url,
        file_name=evidence.file_name,
        file_size=evidence.file_size,
        mime_type=evidence.file_type,
        captured_at=datetime.fromisoformat(evidence.timestamp) if evidence.timestamp else None,
        captured_by=evidence.source,
        verified=False,
        verified_by=None,
        verified_at=None,
        tags=[],
        metadata=evidence.evidence_metadata,
        uploaded_at=evidence.created_at
    )


@router.post("/document", response_model=EvidenceDocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    claim_assessment_id: Optional[str] = Form(None),
    outage_report_id: Optional[str] = Form(None),
    document_type: str = Form("other"),
    title: str = Form(""),
    description: str = Form(""),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Upload a document for a claim or outage."""
    validate_file(file)
    
    # Verify claim ownership if provided
    if claim_assessment_id:
        result = await db.execute(
            select(ClaimAssessment).where(
                ClaimAssessment.id == claim_assessment_id,
                ClaimAssessment.user_id == current_user.id
            )
        )
        claim = result.scalar_one_or_none()
        if not claim:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Claim assessment not found or not owned by user"
            )
    
    # Verify outage ownership if provided
    if outage_report_id:
        result = await db.execute(
            select(OutageReport).where(
                OutageReport.id == outage_report_id,
                OutageReport.user_id == current_user.id
            )
        )
        outage = result.scalar_one_or_none()
        if not outage:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Outage report not found or not owned by user"
            )
    
    # Save file
    safe_filename = generate_safe_filename(file.filename)
    file_path = UPLOAD_DIR / "documents" / safe_filename
    file_path.parent.mkdir(parents=True, exist_ok=True)
    
    content = await file.read()
    file_path.write_bytes(content)
    
    # Create document record (app.models.cost.EvidenceDocument columns)
    document = EvidenceDocument(
        id=f"doc-{uuid.uuid4().hex[:12]}",
        organization_id=current_user.organization_name or current_user.id,
        facility_id=None,
        file_name=file.filename,
        file_type=file.content_type or "application/octet-stream",
        file_size_kb=max(1, (len(content) + 1023) // 1024),
        file_url=f"/uploads/documents/{safe_filename}",
        document_type=document_type,
        vendor_or_issuer=current_user.name,
        document_number=None,
        document_date=datetime.now().date().isoformat(),
        expiry_date=None,
        notes=description or None,
        uploaded_by=current_user.id,
        verification_status="requires_review",
        verified_by=None,
        verified_at=None,
        ocr_extracted_data={
            "original_filename": file.filename,
            "title": title or file.filename,
            "claim_assessment_id": claim_assessment_id,
            "outage_report_id": outage_report_id,
            "uploaded_by": current_user.id,
        },
    )
    
    db.add(document)
    await db.commit()
    await db.refresh(document)
    
    return _evidence_document_response(document)


@router.get("/evidence", response_model=PaginatedResponse[EvidenceDocumentResponse])
async def list_evidence(
    pagination: PaginationParams = Depends(get_pagination),
    outage_report_id: Optional[str] = Query(None),
    claim_assessment_id: Optional[str] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List uploaded evidence/documents for the current user."""
    # OutageEvidence is defined in app.models.core (imported at module level).
    
    # Get user's outage IDs
    outage_result = await db.execute(
        select(OutageReport.id).where(OutageReport.user_id == current_user.id)
    )
    outage_ids = [row[0] for row in outage_result.all()]
    
    if not outage_ids:
        return PaginatedResponse(items=[], total=0, page=1, page_size=pagination.page_size, total_pages=0)
    
    # Query evidence
    query = select(OutageEvidence).where(OutageEvidence.outage_id.in_(outage_ids))
    
    if outage_report_id:
        query = query.where(OutageEvidence.outage_id == outage_report_id)
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(OutageEvidence.created_at.desc())
    
    result = await db.execute(query)
    evidence_list = result.scalars().all()
    
    items = [
        EvidenceDocumentResponse(
            id=e.id,
            claim_assessment_id=e.claim_id,
            outage_report_id=e.outage_id,
            document_type=e.category,
            title=e.file_name,
            description=e.description,
            file_url=e.file_url,
            file_name=e.file_name,
            file_size=e.file_size,
            mime_type=e.file_type,
            captured_at=datetime.fromisoformat(e.timestamp) if e.timestamp else None,
            captured_by=e.source,
            verified=e.verification_status == "verified",
            verified_by=None,
            verified_at=None,
            tags=[],
            metadata=e.evidence_metadata,
            uploaded_at=e.created_at
        )
        for e in evidence_list
    ]
    
    return PaginatedResponse(
        items=items,
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


@router.get("/documents", response_model=PaginatedResponse[EvidenceDocumentResponse])
async def list_documents(
    pagination: PaginationParams = Depends(get_pagination),
    claim_assessment_id: Optional[str] = Query(None),
    outage_report_id: Optional[str] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List uploaded documents for the current user."""
    # app.models.cost.EvidenceDocument rows are owned via uploaded_by; any
    # claim/outage association supplied at upload time lives in
    # ocr_extracted_data, so those filters are applied after fetching.
    query = (
        select(EvidenceDocument)
        .where(EvidenceDocument.uploaded_by == current_user.id)
        .order_by(EvidenceDocument.created_at.desc())
    )
    result = await db.execute(query)
    documents = list(result.scalars().all())

    if claim_assessment_id:
        documents = [
            d for d in documents
            if (d.ocr_extracted_data or {}).get("claim_assessment_id") == claim_assessment_id
        ]
    if outage_report_id:
        documents = [
            d for d in documents
            if (d.ocr_extracted_data or {}).get("outage_report_id") == outage_report_id
        ]

    total = len(documents)
    page_items = documents[pagination.offset:pagination.offset + pagination.limit]
    items = [_evidence_document_response(d) for d in page_items]

    return PaginatedResponse(
        items=items,
        total=total,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


@router.delete("/evidence/{evidence_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_evidence(
    evidence_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Delete an evidence file."""
    from app.models.core import OutageEvidence
    
    result = await db.execute(
        select(OutageEvidence)
        .join(OutageReport, OutageEvidence.outage_id == OutageReport.id)
        .where(
            OutageEvidence.id == evidence_id,
            OutageReport.user_id == current_user.id
        )
    )
    evidence = result.scalar_one_or_none()
    
    if not evidence:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evidence not found"
        )
    
    # Delete file from filesystem
    try:
        file_path = UPLOAD_DIR / evidence.file_url.lstrip("/uploads/")
        if file_path.exists():
            file_path.unlink()
    except Exception:
        pass  # Ignore file deletion errors
    
    await db.delete(evidence)
    await db.commit()


@router.delete("/documents/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(
    document_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Delete a document."""
    # EvidenceDocument is defined in app.models.cost (imported at module level).
    
    # Verify ownership through claim or outage
    result = await db.execute(
        select(EvidenceDocument).where(EvidenceDocument.id == document_id)
    )
    document = result.scalar_one_or_none()
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    # cost.EvidenceDocument ownership is recorded in uploaded_by.
    if document.uploaded_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this document"
        )
    
    # Delete file from filesystem
    try:
        file_path = UPLOAD_DIR / document.file_url.lstrip("/uploads/")
        if file_path.exists():
            file_path.unlink()
    except Exception:
        pass
    
    await db.delete(document)
    await db.commit()