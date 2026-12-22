"""
AI Router - Stage 5
===================
AI chat, RAG search, tool execution, and knowledge base endpoints
"""

import uuid
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, text

from app.core.database import get_db
from app.models.ai import (
    KnowledgeBaseEntry, AIProviderConfig, AIToolDefinition,
    AIToolExecution, ParsedNLIncident, AIChatSession, AIChatMessage
)
from app.models.core import User
from app.schemas import (
    KnowledgeBaseEntryCreate, KnowledgeBaseEntryResponse,
    KnowledgeSearchQuery, KnowledgeSearchResult, KnowledgeSearchResponse,
    AIProviderConfigCreate, AIProviderConfigResponse,
    AIToolDefinitionCreate, AIToolDefinitionResponse,
    AIToolExecutionCreate, AIToolExecutionResponse,
    ParsedNLIncidentCreate, ParsedNLIncidentResponse,
    AIChatSessionCreate, AIChatSessionResponse,
    AIChatMessageCreate, AIChatMessageResponse,
    ChatCompletionRequest, ChatCompletionResponse,
    EmbeddingRequest, EmbeddingResponse,
    PaginatedResponse, PaginationParams
)
from app.api.dependencies import get_current_active_user, get_pagination

router = APIRouter()


# Knowledge Base endpoints
@router.post("/knowledge", response_model=KnowledgeBaseEntryResponse, status_code=status.HTTP_201_CREATED)
async def create_knowledge_entry(
    entry_data: KnowledgeBaseEntryCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Add a new entry to the knowledge base."""
    # ORM columns: source_file, file_type, content, last_modified, chunk_index,
    # chunk_total, entry_metadata (+ id/created_at/updated_at). Request-only
    # fields (chunk_size, overlap_size, embedding_*, tags) have no ORM column
    # and are intentionally not persisted here.
    entry = KnowledgeBaseEntry(
        source_file=entry_data.source_file,
        file_type=entry_data.file_type,
        content=entry_data.content,
        chunk_index=entry_data.chunk_index,
        chunk_total=entry_data.chunk_count,
        entry_metadata=entry_data.metadata,
        last_modified=int(datetime.now(timezone.utc).timestamp()),
    )
    
    db.add(entry)
    await db.commit()
    await db.refresh(entry)
    
    return KnowledgeBaseEntryResponse.model_validate(entry)


@router.get("/knowledge", response_model=PaginatedResponse[KnowledgeBaseEntryResponse])
async def list_knowledge_entries(
    pagination: PaginationParams = Depends(get_pagination),
    file_type: Optional[str] = Query(None),
    tag: Optional[str] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List knowledge base entries."""
    query = select(KnowledgeBaseEntry)
    
    if file_type:
        query = query.where(KnowledgeBaseEntry.file_type == file_type)
    if tag:
        query = query.where(KnowledgeBaseEntry.tags.contains([tag]))
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(KnowledgeBaseEntry.created_at.desc())
    
    result = await db.execute(query)
    entries = result.scalars().all()
    
    return PaginatedResponse(
        items=[KnowledgeBaseEntryResponse.model_validate(e) for e in entries],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


@router.get("/knowledge/stats")
async def knowledge_stats(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get knowledge base statistics."""
    total_result = await db.execute(select(func.count(KnowledgeBaseEntry.id)))
    total = total_result.scalar() or 0
    
    file_types_result = await db.execute(
        select(KnowledgeBaseEntry.file_type, func.count(KnowledgeBaseEntry.id))
        .group_by(KnowledgeBaseEntry.file_type)
    )
    file_types = {row[0]: row[1] for row in file_types_result.all()}
    
    total_chars_result = await db.execute(
        select(func.sum(func.length(KnowledgeBaseEntry.content)))
    )
    total_chars = total_chars_result.scalar() or 0
    
    return {
        # CamelCase is the API-wide serialization contract; snake_case
        # aliases are kept for clients built against the raw stats keys.
        "totalEntries": total,
        "total_entries": total,
        "totalCharacters": total_chars,
        "total_characters": total_chars,
        "fileTypes": file_types,
        "file_types": file_types,
        "indexedAt": "2026-12-09T00:00:00Z",  # Placeholder
        "indexed_at": "2026-12-09T00:00:00Z",
    }


@router.get("/knowledge/{entry_id}", response_model=KnowledgeBaseEntryResponse)
async def get_knowledge_entry(
    entry_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get a specific knowledge base entry."""
    result = await db.execute(
        select(KnowledgeBaseEntry).where(KnowledgeBaseEntry.id == entry_id)
    )
    entry = result.scalar_one_or_none()
    
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Knowledge base entry not found"
        )
    
    return KnowledgeBaseEntryResponse.model_validate(entry)


@router.post("/rag/search", response_model=KnowledgeSearchResponse)
async def rag_search(
    search_query: KnowledgeSearchQuery,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Search the knowledge base using RAG (placeholder - uses simple text search)."""
    import time
    start_time = time.time()
    
    # Simple text search using SQLite FTS if available, otherwise LIKE
    query = select(KnowledgeBaseEntry).where(
        KnowledgeBaseEntry.content.contains(search_query.query)
    )
    
    if search_query.file_types:
        query = query.where(KnowledgeBaseEntry.file_type.in_(search_query.file_types))
    if search_query.tags:
        for tag in search_query.tags:
            query = query.where(KnowledgeBaseEntry.tags.contains([tag]))
    
    query = query.limit(search_query.top_k)
    
    result = await db.execute(query)
    entries = result.scalars().all()
    
    search_results = [
        KnowledgeSearchResult(
            id=e.id,
            source_file=e.source_file,
            file_type=e.file_type,
            content=e.content[:500] + "..." if len(e.content) > 500 else e.content,
            chunk_index=e.chunk_index,
            similarity_score=0.85,  # Placeholder score
            metadata=e.entry_metadata
        )
        for e in entries
    ]
    
    search_time_ms = (time.time() - start_time) * 1000
    
    return KnowledgeSearchResponse(
        results=search_results,
        query=search_query.query,
        total_results=len(search_results),
        search_time_ms=search_time_ms
    )


# AI Provider Config endpoints
@router.post("/providers", response_model=AIProviderConfigResponse, status_code=status.HTTP_201_CREATED)
async def create_provider_config(
    config_data: AIProviderConfigCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new AI provider configuration."""
    # ORM columns: id, provider_type, endpoint_url, model_identifier,
    # is_available, latency_ms, context_window_tokens (+ created_at/updated_at).
    # api_key is never stored here; name/default_parameters/timeout_seconds/
    # max_retries/is_default have no ORM column and are accepted for
    # forward-compat but not persisted.
    config = AIProviderConfig(
        id=str(uuid.uuid4()),
        provider_type=config_data.provider_type,
        endpoint_url=config_data.base_url,
        model_identifier=config_data.model_name,
        is_available=config_data.is_active,
        latency_ms=0,
        context_window_tokens=4096,
    )
    
    db.add(config)
    await db.commit()
    await db.refresh(config)
    
    return AIProviderConfigResponse.model_validate(config)


@router.get("/providers", response_model=PaginatedResponse[AIProviderConfigResponse])
async def list_provider_configs(
    pagination: PaginationParams = Depends(get_pagination),
    is_active: Optional[bool] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List AI provider configurations."""
    query = select(AIProviderConfig)
    
    if is_active is not None:
        query = query.where(AIProviderConfig.is_active == is_active)
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(AIProviderConfig.created_at.desc())
    
    result = await db.execute(query)
    configs = result.scalars().all()
    
    return PaginatedResponse(
        items=[AIProviderConfigResponse.model_validate(c) for c in configs],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


# AI Tool Definition endpoints
@router.post("/tools", response_model=AIToolDefinitionResponse, status_code=status.HTTP_201_CREATED)
async def create_tool_definition(
    tool_data: AIToolDefinitionCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new AI tool definition."""
    # ORM columns: id, name, description, parameters, is_active (+ created_at/
    # updated_at). function_name, requires_auth and rate_limit_per_minute have
    # no ORM column and are accepted for forward-compat only.
    tool = AIToolDefinition(
        id=str(uuid.uuid4()),
        name=tool_data.name,
        description=tool_data.description,
        parameters=tool_data.parameters_schema or {},
        is_active=tool_data.is_active,
    )
    
    db.add(tool)
    await db.commit()
    await db.refresh(tool)
    
    return AIToolDefinitionResponse.model_validate(tool)


@router.get("/tools", response_model=PaginatedResponse[AIToolDefinitionResponse])
async def list_tool_definitions(
    pagination: PaginationParams = Depends(get_pagination),
    is_active: Optional[bool] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List AI tool definitions."""
    query = select(AIToolDefinition)
    
    if is_active is not None:
        query = query.where(AIToolDefinition.is_active == is_active)
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(AIToolDefinition.created_at.desc())
    
    result = await db.execute(query)
    tools = result.scalars().all()
    
    return PaginatedResponse(
        items=[AIToolDefinitionResponse.model_validate(t) for t in tools],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


# AI Tool Execution endpoints
@router.post("/tools/execute", response_model=AIToolExecutionResponse, status_code=status.HTTP_201_CREATED)
async def execute_tool(
    execution_data: AIToolExecutionCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Execute an AI tool (placeholder)."""
    import time
    import uuid
    start_time = time.time()
    
    # Verify tool exists
    result = await db.execute(
        select(AIToolDefinition).where(AIToolDefinition.id == execution_data.tool_definition_id)
    )
    tool = result.scalar_one_or_none()
    if not tool:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tool definition not found"
        )
    
    # Placeholder execution - in real implementation, this would call the actual function
    execution = AIToolExecution(
        id=str(uuid.uuid4()),
        tool_definition_id=execution_data.tool_definition_id,
        tool_name=tool.name,
        arguments_passed=execution_data.input_parameters or {},
        structured_output={"status": "success", "message": "Tool executed (placeholder)"},
        formatted_explanation="Tool executed (placeholder).",
        execution_timestamp=datetime.now(timezone.utc),
        execution_time_ms=int((time.time() - start_time) * 1000),
        success=True,
        error_message=execution_data.error_message,
    )
    
    db.add(execution)
    await db.commit()
    await db.refresh(execution)
    
    return AIToolExecutionResponse.model_validate(execution)


@router.get("/tools/executions", response_model=PaginatedResponse[AIToolExecutionResponse])
async def list_tool_executions(
    pagination: PaginationParams = Depends(get_pagination),
    tool_id: Optional[str] = Query(None),
    session_id: Optional[str] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List AI tool executions."""
    query = select(AIToolExecution)
    
    if tool_id:
        query = query.where(AIToolExecution.tool_definition_id == tool_id)
    if session_id:
        query = query.where(AIToolExecution.session_id == session_id)
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(AIToolExecution.created_at.desc())
    
    result = await db.execute(query)
    executions = result.scalars().all()
    
    return PaginatedResponse(
        items=[AIToolExecutionResponse.model_validate(e) for e in executions],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


# Parsed NL Incident endpoints
@router.post("/parse-incident", response_model=ParsedNLIncidentResponse, status_code=status.HTTP_201_CREATED)
async def parse_nl_incident(
    incident_data: ParsedNLIncidentCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Parse natural language incident description."""
    # ORM columns: id, user_id, raw_prompt, extracted_date,
    # extracted_start_time, extracted_duration_minutes, extracted_facility_name,
    # extracted_production_line, extracted_event_type, confidence_score,
    # user_confirmed, parsed_outage_id (+ created_at/updated_at). The request
    # schema covers raw_prompt/confidence_score; required extraction columns
    # without a request source receive neutral defaults (the parse endpoint is
    # a placeholder; enrichment belongs in the NL pipeline).
    incident = ParsedNLIncident(
        id=str(uuid.uuid4()),
        user_id=current_user.id,
        raw_prompt=incident_data.raw_text,
        extracted_date=datetime.now(timezone.utc).date().isoformat(),
        extracted_start_time="00:00",
        extracted_duration_minutes=0,
        extracted_facility_name="",
        extracted_production_line="",
        extracted_event_type=incident_data.suggested_outage_type or "unscheduled",
        confidence_score=float(incident_data.confidence_score),
        user_confirmed=False,
    )
    
    db.add(incident)
    await db.commit()
    await db.refresh(incident)
    
    return ParsedNLIncidentResponse.model_validate(incident)


# AI Chat Session endpoints
@router.post("/chat/sessions", response_model=AIChatSessionResponse, status_code=status.HTTP_201_CREATED)
async def create_chat_session(
    session_data: AIChatSessionCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new AI chat session."""
    # Owner is always the authenticated user; title maps to ORM session_name.
    # provider_config_id/system_prompt/context have no ORM columns and are
    # accepted by the schema for compatibility but not persisted.
    session = AIChatSession(
        id=str(uuid.uuid4()),
        user_id=current_user.id,
        session_name=session_data.title,
        is_active=session_data.is_active
    )
    
    db.add(session)
    await db.commit()
    await db.refresh(session)
    
    return AIChatSessionResponse.model_validate(session)


@router.get("/chat/sessions", response_model=PaginatedResponse[AIChatSessionResponse])
async def list_chat_sessions(
    pagination: PaginationParams = Depends(get_pagination),
    is_active: Optional[bool] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List AI chat sessions for current user."""
    query = select(AIChatSession).where(AIChatSession.user_id == current_user.id)
    
    if is_active is not None:
        query = query.where(AIChatSession.is_active == is_active)
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(AIChatSession.created_at.desc())
    
    result = await db.execute(query)
    sessions = result.scalars().all()
    
    return PaginatedResponse(
        items=[AIChatSessionResponse.model_validate(s) for s in sessions],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


@router.get("/chat/sessions/{session_id}", response_model=AIChatSessionResponse)
async def get_chat_session(
    session_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get a specific AI chat session."""
    result = await db.execute(
        select(AIChatSession).where(
            AIChatSession.id == session_id,
            AIChatSession.user_id == current_user.id
        )
    )
    session = result.scalar_one_or_none()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat session not found"
        )
    
    return AIChatSessionResponse.model_validate(session)


@router.post("/chat/sessions/{session_id}/messages", response_model=AIChatMessageResponse, status_code=status.HTTP_201_CREATED)
async def add_chat_message(
    session_id: str,
    message_data: AIChatMessageCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Add a message to a chat session."""
    # Verify session ownership
    result = await db.execute(
        select(AIChatSession).where(
            AIChatSession.id == session_id,
            AIChatSession.user_id == current_user.id
        )
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat session not found"
        )
    
    count_result = await db.execute(
        select(func.count(AIChatMessage.id)).where(AIChatMessage.session_id == session_id)
    )
    next_sequence = (count_result.scalar() or 0) + 1

    message = AIChatMessage(
        id=str(uuid.uuid4()),
        session_id=session_id,
        role=message_data.role,
        content=message_data.content,
        tool_calls=message_data.tool_calls,
        tool_results=message_data.tool_results,
        sequence=next_sequence,
    )
    
    db.add(message)
    await db.commit()
    await db.refresh(message)
    
    return AIChatMessageResponse.model_validate(message)


@router.get("/chat/sessions/{session_id}/messages", response_model=PaginatedResponse[AIChatMessageResponse])
async def list_chat_messages(
    session_id: str,
    pagination: PaginationParams = Depends(get_pagination),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """List messages in a chat session."""
    # Verify session ownership
    result = await db.execute(
        select(AIChatSession).where(
            AIChatSession.id == session_id,
            AIChatSession.user_id == current_user.id
        )
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat session not found"
        )
    
    query = select(AIChatMessage).where(AIChatMessage.session_id == session_id)
    
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    query = query.offset(pagination.offset).limit(pagination.limit)
    query = query.order_by(AIChatMessage.created_at.asc())
    
    result = await db.execute(query)
    messages = result.scalars().all()
    
    return PaginatedResponse(
        items=[AIChatMessageResponse.model_validate(m) for m in messages],
        total=total or 0,
        page=pagination.page,
        page_size=pagination.page_size,
        total_pages=(total + pagination.page_size - 1) // pagination.page_size if total else 0
    )


# Chat Completion endpoint (OpenAI-compatible)
@router.post("/chat/completions", response_model=ChatCompletionResponse)
async def chat_completion(
    request: ChatCompletionRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """OpenAI-compatible chat completion endpoint (placeholder)."""
    import time
    
    # This is a placeholder - in real implementation, would call LM Studio or other LLM
    response = ChatCompletionResponse(
        id=f"chatcmpl-{int(time.time())}",
        object="chat.completion",
        created=int(time.time()),
        model=request.model or "local-model",
        choices=[
            {
                "index": 0,
                "message": {
                    "role": "assistant",
                    "content": "This is a placeholder response from the PowerGuard AI assistant."
                },
                "finish_reason": "stop"
            }
        ],
        usage={
            "prompt_tokens": 0,
            "completion_tokens": 0,
            "total_tokens": 0
        }
    )
    
    return response


# Embedding endpoint
@router.post("/embeddings", response_model=EmbeddingResponse)
async def create_embeddings(
    request: EmbeddingRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create embeddings for text (placeholder)."""
    texts = request.input if isinstance(request.input, list) else [request.input]
    
    # Placeholder - in real implementation, would call embedding model
    data = [
        {
            "object": "embedding",
            "index": i,
            "embedding": [0.0] * (request.dimensions or 1536)
        }
        for i in range(len(texts))
    ]
    
    return EmbeddingResponse(
        object="list",
        data=data,
        model=request.model or "text-embedding-ada-002",
        usage={
            "prompt_tokens": sum(len(t.split()) for t in texts),
            "total_tokens": sum(len(t.split()) for t in texts)
        }
    )