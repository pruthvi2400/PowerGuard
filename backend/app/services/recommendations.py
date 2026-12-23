"""Account-local outage recommendations. A model may rank actions, never write them."""

import json
from collections import Counter
from statistics import median
from typing import Literal
from urllib.parse import urlsplit

import httpx
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.core import OutageReport
from app.schemas.core import BaseSchema, LossEstimate, OutageReportResponse


class Action(BaseSchema):
    key: str
    title: str
    reason: str


class Recommendations(BaseSchema):
    actions: list[Action]
    comparable_count: int
    ranking: Literal["rules", "local_model", "fallback"] = "rules"


COSTS = {
    "production": ("Review missed output", "Compare the production log with units recovered after restart."),
    "labour": ("Check idle hours", "Compare shift records with paid idle time and remove any duplicate costs."),
    "equipment": ("Document equipment repairs", "Match each repair invoice to the affected asset and outage."),
    "generator": ("Check generator costs", "Compare the fuel log and receipts with the recorded generator runtime."),
}


async def similar_losses(db: AsyncSession, report: OutageReport) -> list[LossEstimate]:
    """Three nearest prior durations within a factor of two, on the same connection."""
    minutes = report.duration_minutes
    if not report.restoration_time or not minutes or minutes < 0:
        return []
    previous = await db.scalars(
        select(OutageReport).where(
            OutageReport.user_id == report.user_id,
            OutageReport.connection_id == report.connection_id,
            OutageReport.outage_type == report.outage_type,
            OutageReport.id != report.id,
            OutageReport.start_time < report.start_time,
            OutageReport.restoration_time <= report.start_time,
            OutageReport.duration_minutes.between((minutes + 1) // 2, minutes * 2),
            OutageReport.loss_inputs.has(),
        ).order_by(OutageReport.start_time.desc(), OutageReport.id).limit(100)
    )
    nearest = sorted(previous, key=lambda row: abs(row.duration_minutes - minutes))[:3]
    return [LossEstimate.from_saved(row.loss_inputs.inputs, row.duration_minutes, row.start_time)
            for row in nearest]


def build_actions(report: OutageReportResponse, history: list[LossEstimate]) -> list[Action]:
    actions = []

    def add(key, title, reason):
        actions.append(Action(key=key, title=title, reason=reason))

    if not report.restoration_time:
        add("active", "Record updates from the electricity provider",
            "This outage is still open. Keep the reference number and record when supply returns.")
        add("records", "Start a downtime log",
            "Record missed output, staff idle time and generator fuel use while the outage is ongoing.")
        return actions

    loss = report.loss_estimate
    if loss is None:
        add("estimate", "Estimate the outage loss",
            "Use the saved duration and enter your production, labour, repair and fuel figures.")
    else:
        largest = max(COSTS, key=lambda key: getattr(loss, key))
        amount = getattr(loss, largest)
        if amount:
            title, detail = COSTS[largest]
            add(largest, title, f"INR {amount:,.2f} of INR {loss.total:,.2f} in estimated losses. {detail}")
        else:
            add("zero", "Confirm the zero loss estimate",
                "All four cost categories are zero. Check whether any costs are still missing.")

        insurance = loss.insurance
        if insurance is None and amount:
            add("assess", "Check insurance terms",
                "No assessment is saved. If you have a policy, compare its terms with this outage.")
        elif insurance and insurance.status != "estimated":
            add(insurance.status, "Review the assessment conditions", " ".join(insurance.reasons))
        elif insurance:
            if insurance.above_limit:
                add("limit", "Verify the available limit",
                    f"INR {insurance.above_limit:,.2f} exceeds the entered limit after the deductible.")
            add("evidence", "Organize supporting records",
                "Keep the outage timeline, cost records and policy terms together for insurer review. "
                "The assessment is an estimate only.")

    if len(history) == 3:
        totals = [item.total for item in history]
        typical = median(totals)
        add("history", "Compare three similar outages",
            f"Median estimated loss was INR {typical:,.2f} for the three closest durations. "
            "Compare their downtime logs for recurring costs. This is a historical comparison, not a forecast.")
        # A majority vote only counts a unique, positive leading cost per neighbour.
        votes = Counter()
        for item in history:
            peak = max(getattr(item, key) for key in COSTS)
            leaders = [key for key in COSTS if getattr(item, key) == peak]
            if peak and len(leaders) == 1:
                votes[leaders[0]] += 1
        for key, count in votes.items():
            if count >= 2:
                title, detail = COSTS[key]
                add("pattern", title + " across outages",
                    f"This was the largest cost in {count} of 3 similar reports. {detail}")
    if not report.duration_minutes:
        add("duration", "Verify the timestamps",
            "The recorded duration is zero whole minutes. Hourly costs will be zero.")
    return actions


def local_base():
    base = settings.LM_STUDIO_BASE_URL.rstrip("/")
    url = urlsplit(base)
    if (url.scheme != "http" or url.hostname not in {"localhost", "127.0.0.1", "::1"}
            or url.username or url.password or url.query or url.fragment or url.path != "/v1"):
        raise ValueError("Expected a loopback model endpoint")
    return base


async def rank_locally(actions: list[Action]) -> list[Action] | None:
    # No descriptions, identifiers, exact costs or policy details leave PowerGuard.
    try:
        base = local_base()
        choices = {a.key: a for a in actions}
        prompt = {a.key: a.title for a in actions}
        async with httpx.AsyncClient(trust_env=False, timeout=8, follow_redirects=False) as client:
            response = await client.post(base + "/chat/completions", json={
                "model": settings.LM_STUDIO_MODEL,
                "temperature": 0, "max_tokens": 128,
                "messages": [
                    {"role": "system", "content": "Prioritize outage follow-up tasks by urgency. "
                     "Return only a JSON array containing every supplied key exactly once."},
                    {"role": "user", "content": json.dumps(prompt)},
                ],
            })
            response.raise_for_status()
            keys = json.loads(response.json()["choices"][0]["message"]["content"])
        if (isinstance(keys, list) and len(keys) == len(choices)
                and all(isinstance(k, str) for k in keys) and set(keys) == set(choices)):
            return [choices[k] for k in keys]
    except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError):
        pass
    return None
