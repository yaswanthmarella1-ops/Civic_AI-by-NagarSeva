"""Central tracker and escalations.

complaints.stage_since: when the complaint reached its current stage (for "where is it stuck").
complaints.escalated_at / escalation_count and the escalations table: a central official tells the owner
department that a complaint is taking too long; it stays marked until the department acts.

Revision ID: 0006_escalations
Revises: 0005_google_only
Create Date: 2026-11-29
"""
import sqlalchemy as sa
from alembic import op

revision = "0006_escalations"
down_revision = "0005_google_only"
branch_labels = None
depends_on = None

TZ = sa.DateTime(timezone=True)


def upgrade():
    op.add_column("complaints", sa.Column("stage_since", TZ, nullable=True))
    op.add_column("complaints", sa.Column("escalated_at", TZ, nullable=True))
    op.add_column("complaints", sa.Column("escalation_count", sa.Integer, nullable=False, server_default="0"))
    op.create_index("ix_complaints_escalated_at", "complaints", ["escalated_at"])
    # Existing complaints: the stage started at their last history entry (or when they were filed).
    op.execute("""
        UPDATE complaints c SET stage_since = COALESCE(
            (SELECT max(h.at) FROM status_history h WHERE h.complaint_pk = c.id AND h.status = c.status),
            c.routed_at, c.created_at)
    """)
    op.create_table(
        "escalations",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("complaint_pk", sa.Integer, sa.ForeignKey("complaints.id"), nullable=False),
        sa.Column("department", sa.String(20), nullable=False),
        sa.Column("status_at_raise", sa.String(20), nullable=False),
        sa.Column("reason", sa.Text, nullable=False),
        sa.Column("raised_by", sa.String(40), nullable=False),
        sa.Column("created_at", TZ, nullable=False),
        sa.Column("cleared_at", TZ, nullable=True),
        sa.Column("cleared_by", sa.String(40), nullable=True),
        sa.Column("cleared_how", sa.String(120), nullable=True),
    )
    op.create_index("ix_escalations_complaint_pk", "escalations", ["complaint_pk"])


def downgrade():
    op.drop_table("escalations")
    op.drop_index("ix_complaints_escalated_at", table_name="complaints")
    for col in ("escalation_count", "escalated_at", "stage_since"):
        op.drop_column("complaints", col)
