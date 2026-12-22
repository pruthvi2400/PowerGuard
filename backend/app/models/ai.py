from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import (
    String, Text, Integer, Float, Boolean, DateTime, ForeignKey, Index, event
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


class KnowledgeBaseEntry(Base, TimestampMixin):
    """
    Represents the knowledge base for RAG.
    This mirrors the SQLite FTS5 structure from the original implementation.
    For PostgreSQL, we use a regular table with GIN index for full-text search.
    For SQLite, we'll use FTS5 virtual table via raw SQL in migrations.
    """
    __tablename__ = "knowledge_base"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    source_file: Mapped[str] = mapped_column(String(500), nullable=False)
    file_type: Mapped[str] = mapped_column(String(50), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    last_modified: Mapped[int] = mapped_column(Integer, nullable=False)

    chunk_index: Mapped[int] = mapped_column(Integer, default=0)
    chunk_total: Mapped[int] = mapped_column(Integer, default=1)
    entry_metadata: Mapped[Optional[dict]] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        nullable=True
    )

    __table_args__ = (
        Index("ix_knowledge_base_source_file", "source_file"),
        Index("ix_knowledge_base_file_type", "file_type"),
    )


class KnowledgeFTSEntry(Base):
    """
    FTS5 virtual table for full-text search.
    This is created via raw SQL in the migration, not via ORM.
    The ORM model is just for reference/type hints.
    """
    __tablename__ = "knowledge_fts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    source_file: Mapped[str] = mapped_column(String(500), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)

    __table_args__ = {"sqlite_autoincrement": True}


class AIProviderConfig(Base, TimestampMixin):
    __tablename__ = "ai_provider_configs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    provider_type: Mapped[str] = mapped_column(String(30), nullable=False)
    endpoint_url: Mapped[str] = mapped_column(String(500), nullable=False)
    model_identifier: Mapped[str] = mapped_column(String(255), nullable=False)
    is_available: Mapped[bool] = mapped_column(Boolean, default=True)
    latency_ms: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    context_window_tokens: Mapped[int] = mapped_column(Integer, default=4096)

    __table_args__ = (
        Index("ix_ai_provider_configs_provider_type", "provider_type"),
    )


class AIToolDefinition(Base, TimestampMixin):
    __tablename__ = "ai_tool_definitions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False, unique=True, index=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    parameters: Mapped[dict] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=dict, nullable=False
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    __table_args__ = (
    )


class AIToolExecution(Base, TimestampMixin):
    __tablename__ = "ai_tool_executions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    tool_definition_id: Mapped[str] = mapped_column(String(36), nullable=False)
    tool_name: Mapped[str] = mapped_column(String(100), nullable=False)
    arguments_passed: Mapped[dict] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=dict, nullable=False
    )
    execution_timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False
    )
    structured_output: Mapped[dict] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        default=dict, nullable=False
    )
    formatted_explanation: Mapped[str] = mapped_column(Text, nullable=False)
    execution_time_ms: Mapped[int] = mapped_column(Integer, default=0)
    success: Mapped[bool] = mapped_column(Boolean, default=True)
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    __table_args__ = (
        Index("ix_ai_tool_executions_tool_name", "tool_name"),
        Index("ix_ai_tool_executions_timestamp", "execution_timestamp"),
    )


class ParsedNLIncident(Base, TimestampMixin):
    __tablename__ = "parsed_nl_incidents"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    user_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)

    raw_prompt: Mapped[str] = mapped_column(Text, nullable=False)
    extracted_date: Mapped[str] = mapped_column(String(20), nullable=False)
    extracted_start_time: Mapped[str] = mapped_column(String(20), nullable=False)
    extracted_duration_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    extracted_facility_name: Mapped[str] = mapped_column(String(255), nullable=False)
    extracted_feeder_or_substation: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    extracted_production_line: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    extracted_event_type: Mapped[str] = mapped_column(String(50), nullable=False)
    confidence_score: Mapped[float] = mapped_column(Float, nullable=False)
    user_confirmed: Mapped[bool] = mapped_column(Boolean, default=False)

    parsed_outage_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)

    __table_args__ = (
        Index("ix_parsed_nl_incidents_user_id", "user_id"),
    )


class AIChatSession(Base, TimestampMixin):
    __tablename__ = "ai_chat_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    user_id: Mapped[str] = mapped_column(String(36), nullable=False)
    session_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    __table_args__ = (
        Index("ix_ai_chat_sessions_user_id", "user_id"),
    )


class AIChatMessage(Base, TimestampMixin):
    __tablename__ = "ai_chat_messages"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    session_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("ai_chat_sessions.id", ondelete="CASCADE"), nullable=False
    )
    role: Mapped[str] = mapped_column(String(20), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    tool_calls: Mapped[Optional[list]] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        nullable=True
    )
    tool_results: Mapped[Optional[list]] = mapped_column(
        SQLiteJSON().with_variant(PostgresJSONB, "postgresql"),
        nullable=True
    )
    sequence: Mapped[int] = mapped_column(Integer, nullable=False)

    session: Mapped["AIChatSession"] = relationship()

    __table_args__ = (
        Index("ix_ai_chat_messages_session_id", "session_id"),
        Index("ix_ai_chat_messages_sequence", "session_id", "sequence"),
    )