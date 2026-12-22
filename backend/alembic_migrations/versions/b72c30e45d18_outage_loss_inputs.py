"""Store loss calculation inputs per outage, including those without production lines."""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB

revision = "b72c30e45d18"
down_revision = "8b41ce739a62"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "outage_loss_inputs",
        sa.Column("outage_id", sa.String(36),
                  sa.ForeignKey("outage_reports.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("inputs", sa.JSON().with_variant(JSONB, "postgresql"), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("outage_loss_inputs")
