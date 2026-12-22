"""Add tool definition, asset validity, optimization name and impact facility."""

from alembic import op
import sqlalchemy as sa

revision = "8b41ce739a62"
down_revision = "76de9743978c"
branch_labels = None
depends_on = None

FACILITY_INDEX = "ix_carbon_environmental_impacts_facility_id"


def upgrade() -> None:
    op.add_column("ai_tool_executions", sa.Column("tool_definition_id", sa.String(36)))
    # Names are not unique. Never guess which definition ran.
    op.execute("""
        UPDATE ai_tool_executions AS e
        SET tool_definition_id = d.id
        FROM (
            SELECT name, min(id) AS id
            FROM ai_tool_definitions
            GROUP BY name
            HAVING count(*) = 1
        ) AS d
        WHERE e.tool_name = d.name
    """)
    if op.get_bind().scalar(sa.text(
        "SELECT EXISTS (SELECT 1 FROM ai_tool_executions WHERE tool_definition_id IS NULL)"
    )):
        raise RuntimeError(
            "Resolve missing or duplicate tool definitions for existing execution "
            "names before retrying the migration."
        )
    op.alter_column("ai_tool_executions", "tool_definition_id", nullable=False)
    op.add_column("equipment_assets", sa.Column("valid_from", sa.String(20)))
    op.add_column("backup_optimizations", sa.Column("optimization_name", sa.String(255)))
    op.add_column("carbon_environmental_impacts", sa.Column("facility_id", sa.String(36)))
    op.create_index(FACILITY_INDEX, "carbon_environmental_impacts", ["facility_id"])


def downgrade() -> None:
    op.drop_index(FACILITY_INDEX, table_name="carbon_environmental_impacts")
    op.drop_column("carbon_environmental_impacts", "facility_id")
    op.drop_column("backup_optimizations", "optimization_name")
    op.drop_column("equipment_assets", "valid_from")
    op.drop_column("ai_tool_executions", "tool_definition_id")
