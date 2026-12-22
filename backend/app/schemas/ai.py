"""
AI & RAG Schemas - Stage 4
==========================
Matches frontend AI/ML types and API contracts
"""

from datetime import datetime
from decimal import Decimal
from typing import Literal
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
# KNOWLEDGE BASE SCHEMAS
# =====================================================================

class KnowledgeBaseEntryCreate(BaseSchema):
    source_file: str = Field(..., max_length=500)
    file_type: Literal["pdf", "txt", "md", "docx", "xlsx", "csv", "json", "html"]
    content: str
    chunk_index: int = 0
    chunk_count: int = 1
    chunk_size: int | None = None
    overlap_size: int | None = None
    embedding_model: str | None = None
    embedding_vector: list[float] | None = None
    tags: list[str] = Field(default_factory=list)
    metadata: dict | None = None


class KnowledgeBaseEntryResponse(BaseSchema):
    id: int
    source_file: str
    file_type: str
    content: str
    chunk_index: int
    chunk_count: int = 0
    chunk_size: int | None = None
    overlap_size: int | None = None
    embedding_model: str | None = None
    embedding_vector: list[float] | None = None
    tags: list[str] = Field(default_factory=list)
    metadata: dict | None = None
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
            if mapped.get("metadata") is None:
                mapped["metadata"] = mapped.get("entry_metadata")
            if mapped.get("chunk_count", 0) == 0:
                mapped["chunk_count"] = mapped.get("chunk_total") or 0
        else:
            return data
        mapped.setdefault("chunk_size", None)
        mapped.setdefault("overlap_size", None)
        mapped.setdefault("embedding_model", None)
        mapped.setdefault("embedding_vector", None)
        mapped.setdefault("tags", [])
        return mapped


class KnowledgeSearchQuery(BaseSchema):
    query: str = Field(..., min_length=1, max_length=1000)
    top_k: int = Field(5, ge=1, le=50)
    similarity_threshold: Decimal = Field(Decimal("0.7"), ge=0, le=1)
    file_types: list[str] | None = None
    tags: list[str] | None = None


class KnowledgeSearchResult(BaseSchema):
    id: int
    source_file: str
    file_type: str
    content: str
    chunk_index: int
    similarity_score: Decimal
    metadata: dict | None


class KnowledgeSearchResponse(BaseSchema):
    results: list[KnowledgeSearchResult]
    query: str
    total_results: int
    search_time_ms: float


# =====================================================================
# AI PROVIDER CONFIG SCHEMAS
# =====================================================================

class AIProviderConfigCreate(BaseSchema):
    name: str = Field(..., max_length=100)
    provider_type: Literal["lm_studio", "openai", "anthropic", "ollama", "huggingface", "custom"]
    base_url: str | None = None
    api_key: str | None = None
    model_name: str | None = None
    default_parameters: dict = Field(default_factory=dict)
    is_active: bool = True
    is_default: bool = False
    timeout_seconds: int = 30
    max_retries: int = 3


class AIProviderConfigResponse(BaseSchema):
    id: str
    name: str | None = None
    provider_type: str
    base_url: str | None = None
    api_key: str | None = None  # never exposed
    model_name: str | None = None
    default_parameters: dict = Field(default_factory=dict)
    is_active: bool = True
    is_default: bool = False
    timeout_seconds: int = 30
    max_retries: int = 3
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
            mapped["base_url"] = mapped.get("endpoint_url")
            mapped["model_name"] = mapped.get("model_identifier")
            mapped["is_active"] = mapped.get("is_available", True)
        else:
            return data
        mapped.setdefault("name", None)
        mapped.setdefault("api_key", None)
        mapped.setdefault("default_parameters", {})
        mapped.setdefault("is_default", False)
        mapped.setdefault("timeout_seconds", 30)
        mapped.setdefault("max_retries", 3)
        return mapped


# =====================================================================
# AI TOOL DEFINITION SCHEMAS
# =====================================================================

class AIToolDefinitionCreate(BaseSchema):
    name: str = Field(..., max_length=100)
    description: str
    parameters_schema: dict  # JSON Schema
    function_name: str | None = None
    requires_auth: bool = False
    rate_limit_per_minute: int = 60
    is_active: bool = True


class AIToolDefinitionResponse(BaseSchema):
    id: str
    name: str
    description: str
    parameters_schema: dict
    function_name: str | None = None
    requires_auth: bool = False
    rate_limit_per_minute: int = 60
    is_active: bool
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
            mapped["parameters_schema"] = mapped.get("parameters") or {}
        else:
            return data
        mapped.setdefault("function_name", None)
        mapped.setdefault("requires_auth", False)
        mapped.setdefault("rate_limit_per_minute", 60)
        return mapped


# =====================================================================
# AI TOOL EXECUTION SCHEMAS
# =====================================================================

class AIToolExecutionCreate(BaseSchema):
    tool_definition_id: str
    session_id: str | None = None
    input_parameters: dict
    execution_status: Literal["pending", "running", "completed", "failed", "timeout"] = "pending"
    output_result: dict | None = None
    error_message: str | None = None
    execution_time_ms: int | None = None
    tokens_used: int | None = None


class AIToolExecutionResponse(BaseSchema):
    id: str
    tool_definition_id: str
    session_id: str | None = None
    input_parameters: dict = Field(default_factory=dict)
    execution_status: str = "completed"
    output_result: dict | None = None
    error_message: str | None = None
    execution_time_ms: int | None = None
    tokens_used: int | None = None
    created_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _map_orm_fields(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
            mapped["input_parameters"] = mapped.get("arguments_passed") or {}
            mapped["output_result"] = mapped.get("structured_output")
            mapped["execution_status"] = "completed" if mapped.get("success") else "pending"
        else:
            return data
        mapped.setdefault("session_id", None)
        mapped.setdefault("tokens_used", None)
        return mapped


# =====================================================================
# PARSED NL INCIDENT SCHEMAS
# =====================================================================

class ParsedNLIncidentCreate(BaseSchema):
    raw_text: str
    parsed_incident: dict
    confidence_score: Decimal
    extracted_entities: dict
    suggested_outage_type: str | None = None
    suggested_cause: str | None = None
    suggested_severity: str | None = None
    required_fields_missing: list[str] = Field(default_factory=list)
    validation_errors: list[str] = Field(default_factory=list)
    processing_time_ms: int | None = None
    model_used: str | None = None


class ParsedNLIncidentResponse(BaseSchema):
    id: str
    raw_text: str | None = None
    parsed_incident: dict = Field(default_factory=dict)
    confidence_score: float
    extracted_entities: dict = Field(default_factory=dict)
    suggested_outage_type: str | None = None
    suggested_cause: str | None = None
    suggested_severity: str | None = None
    required_fields_missing: list[str] = Field(default_factory=list)
    validation_errors: list[str] = Field(default_factory=list)
    processing_time_ms: int | None = None
    model_used: str | None = None
    created_at: datetime

    @model_validator(mode="before")
    @classmethod
    def _map_orm_fields(cls, data):
        if isinstance(data, dict):
            mapped = dict(data)
        elif isinstance(data, BaseModel):
            mapped = data.model_dump()
        elif hasattr(data, "__table__"):
            mapped = {col.key: getattr(data, col.key, None) for col in data.__table__.columns}
            mapped["raw_text"] = mapped.get("raw_prompt")
        else:
            return data
        mapped.setdefault("parsed_incident", {})
        mapped.setdefault("suggested_outage_type", None)
        mapped.setdefault("suggested_cause", None)
        mapped.setdefault("suggested_severity", None)
        mapped.setdefault("required_fields_missing", [])
        mapped.setdefault("validation_errors", [])
        mapped.setdefault("processing_time_ms", None)
        mapped.setdefault("model_used", None)
        return mapped


# =====================================================================
# AI CHAT SESSION SCHEMAS
# =====================================================================

class AIChatSessionCreate(BaseSchema):
    # Optional and ignored: the session owner is always the authenticated
    # user from the access token, never a client-supplied user id.
    user_id: str | None = None
    title: str | None = None
    provider_config_id: str | None = None
    system_prompt: str | None = None
    context: dict | None = None
    is_active: bool = True


class AIChatSessionResponse(BaseSchema):
    id: str
    user_id: str
    title: str | None
    provider_config_id: str | None
    system_prompt: str | None
    context: dict | None
    is_active: bool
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
            mapped["title"] = mapped.get("session_name")
            mapped["provider_config_id"] = None
            mapped["system_prompt"] = None
            mapped["context"] = None
        else:
            return data
        if mapped.get("title") is None and mapped.get("session_name") is not None:
            mapped["title"] = mapped["session_name"]
        for k in ("provider_config_id", "system_prompt", "context"):
            mapped.setdefault(k, None)
        return mapped


class AIChatMessageCreate(BaseSchema):
    # Optional and ignored: the path session id is authoritative.
    session_id: str | None = None
    role: Literal["user", "assistant", "system", "tool"]
    content: str
    tool_calls: list[dict] | None = None
    tool_results: list[dict] | None = None
    tokens_used: int | None = None
    model_used: str | None = None
    processing_time_ms: int | None = None
    metadata: dict | None = None


class AIChatMessageResponse(BaseSchema):
    id: str
    session_id: str
    role: str
    content: str
    tool_calls: list[dict] | None
    tool_results: list[dict] | None
    tokens_used: int | None
    model_used: str | None
    processing_time_ms: int | None
    metadata: dict | None
    sequence: int = 0
    created_at: datetime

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
        if mapped.get("metadata") is None:
            mapped["metadata"] = mapped.get("message_metadata")
        for k in ("tokens_used", "model_used", "processing_time_ms", "tool_calls", "tool_results"):
            if k not in mapped:
                mapped[k] = None
        if mapped.get("sequence") is None:
            mapped["sequence"] = 0
        return mapped


# =====================================================================
# AI CHAT COMPLETION REQUEST/RESPONSE
# =====================================================================

class ChatCompletionRequest(BaseSchema):
    messages: list[dict]  # [{role, content}]
    model: str | None = None
    temperature: Decimal = Field(Decimal("0.7"), ge=0, le=2)
    max_tokens: int | None = None
    top_p: Decimal = Field(Decimal("1"), ge=0, le=1)
    frequency_penalty: Decimal = Field(Decimal("0"), ge=-2, le=2)
    presence_penalty: Decimal = Field(Decimal("0"), ge=-2, le=2)
    stream: bool = False
    tools: list[dict] | None = None
    tool_choice: str | dict | None = None


class ChatCompletionResponse(BaseSchema):
    id: str
    object: str = "chat.completion"
    created: int
    model: str
    choices: list[dict]
    usage: dict | None = None


# =====================================================================
# EMBEDDING REQUEST/RESPONSE
# =====================================================================

class EmbeddingRequest(BaseSchema):
    input: str | list[str]
    model: str | None = None
    encoding_format: Literal["float", "base64"] = "float"
    dimensions: int | None = None
    user: str | None = None


class EmbeddingResponse(BaseSchema):
    object: str = "list"
    data: list[dict]
    model: str
    usage: dict