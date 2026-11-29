"""Citizen wallet: Rs 500 demo reward for the first reporter of a genuine complaint.

wallets (one per citizen), wallet_transactions (append-only ledger, at most one REWARD per complaint),
complaints.reward_status / reward_note / reward_decided_at.

Revision ID: 0007_wallet
Revises: 0006_escalations
Create Date: 2026-11-29
"""
import sqlalchemy as sa
from alembic import op

revision = "0007_wallet"
down_revision = "0006_escalations"
branch_labels = None
depends_on = None

TZ = sa.DateTime(timezone=True)


def upgrade():
    op.add_column("complaints", sa.Column("reward_status", sa.String(15), nullable=True))
    op.add_column("complaints", sa.Column("reward_note", sa.Text, nullable=True))
    op.add_column("complaints", sa.Column("reward_decided_at", TZ, nullable=True))
    op.create_index("ix_complaints_reward_status", "complaints", ["reward_status"])
    # Complaints already checked (or linked as duplicates) before wallets existed are not rewarded afterwards.
    # Ones still waiting for their first check stay undecided: the reward is decided when they are marked genuine.
    op.execute("""UPDATE complaints SET reward_status = 'NOT_ELIGIBLE', reward_decided_at = now(),
                  reward_note = 'Checked before wallet rewards started.'
                  WHERE is_duplicate OR status <> 'REGISTERED'""")
    op.create_table(
        "wallets",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("citizen_id", sa.Integer, sa.ForeignKey("citizens.id"), nullable=False, unique=True),
        sa.Column("balance_inr", sa.Integer, nullable=False, server_default="0"),
        sa.Column("created_at", TZ, nullable=False),
        sa.Column("updated_at", TZ, nullable=False),
    )
    op.create_table(
        "wallet_transactions",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("wallet_id", sa.Integer, sa.ForeignKey("wallets.id"), nullable=False),
        sa.Column("complaint_pk", sa.Integer, sa.ForeignKey("complaints.id"), nullable=True),
        sa.Column("kind", sa.String(12), nullable=False),
        sa.Column("amount_inr", sa.Integer, nullable=False),
        sa.Column("balance_after", sa.Integer, nullable=False),
        sa.Column("note", sa.Text, nullable=False),
        sa.Column("created_by", sa.String(40), nullable=False),
        sa.Column("created_at", TZ, nullable=False),
        sa.CheckConstraint("kind IN ('REWARD', 'REVERSAL')", name="ck_wallet_tx_kind"),
    )
    op.create_index("ix_wallet_transactions_wallet_id", "wallet_transactions", ["wallet_id"])
    op.create_index("ix_wallet_transactions_complaint_pk", "wallet_transactions", ["complaint_pk"])
    op.create_index("uq_wallet_one_reward_per_complaint", "wallet_transactions", ["complaint_pk"], unique=True,
                    postgresql_where=sa.text("kind = 'REWARD'"))


def downgrade():
    op.drop_table("wallet_transactions")
    op.drop_table("wallets")
    op.drop_index("ix_complaints_reward_status", table_name="complaints")
    for col in ("reward_decided_at", "reward_note", "reward_status"):
        op.drop_column("complaints", col)
