"""Only the question goes to the local classifier. Saved records supply all facts."""
import re

import httpx
from pydantic import BaseModel, Field

from app.core.config import settings
from app.services.recommendations import local_base


class Question(BaseModel):
    question: str = Field(min_length=1, max_length=400, pattern=r"\S")


TOPICS = {
    "insurance": r"insurance|claim|recover\w*|cover\w*|policy|deductible|eligible",
    "loss": r"loss\w*|cost\w*|lost|financial|money|fuel|labour",
    "actions": r"actions?|next|prevent\w*|recommend\w*|advice|reduce",
    "status": r"status|duration|long|restor\w*|downtime|summary|happened",
}


async def classify(question: str):
    hint = next((topic for topic, pattern in TOPICS.items()
                 if re.search(r"\b(?:" + pattern + r")\b", question, re.I)), None)
    try:
        async with httpx.AsyncClient(trust_env=False, timeout=8, follow_redirects=False) as client:
            response = await client.post(local_base() + "/chat/completions", json={
                "model": settings.LM_STUDIO_MODEL, "temperature": 0, "max_tokens": 8,
                "messages": [
                    {"role": "system", "content": "Classify a power outage question. Reply with one "
                     "word only: status (duration or restoration), loss (expenses), insurance "
                     "(claims or coverage), actions (prevention or next steps), other (unrelated)."},
                    {"role": "user", "content": question},
                ],
            })
            response.raise_for_status()
            content = response.json()["choices"][0]["message"]["content"]
            if isinstance(content, str):
                topic = content.strip().lower().rstrip(".")
                if topic in TOPICS and (not hint or hint == topic):
                    return topic, "local_model"
    except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError):
        pass
    return hint or "other", "rules"


def answer(topic, report, actions):
    if topic == "actions":
        return "\n".join(f"{a.title} — {a.reason}" for a in actions) or "No actions recorded."
    if topic == "other":
        return "Ask about this outage’s status, loss, insurance estimate or next steps."
    if not report.restoration_time:
        return "This outage is still open. Record restoration before estimating loss or insurance recovery."
    if topic == "status":
        if report.duration_minutes is None:
            return "Power was restored. Duration is unavailable."
        return f"Power was restored after {report.duration_minutes} minutes."
    loss = report.loss_estimate
    if not loss:
        return "Save a loss estimate for this outage first."
    if topic == "loss":
        return (f"Estimated loss is INR {loss.total:,.2f}. Production INR {loss.production:,.2f}, "
                f"idle labour INR {loss.labour:,.2f}, equipment INR {loss.equipment:,.2f}, "
                f"generator fuel INR {loss.generator:,.2f}.")
    assessment = loss.insurance
    if not assessment:
        return "No insurance assessment is saved. Add policy terms to the loss estimate."
    if assessment.status != "estimated":
        return f"Assessment status is {assessment.status}. " + " ".join(assessment.reasons)
    return (f"Estimated recovery is INR {assessment.recovery:,.2f}. "
            "Your insurer must confirm coverage and payment.")
