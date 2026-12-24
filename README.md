# ⚡ PowerGuard

### Intelligent Industrial Power Resilience, Loss Assessment & Insurance Recovery

**Turn power interruptions into actionable operational and financial
intelligence.**

[![Final Year
Project](https://img.shields.io/badge/Project-Final%20Year%20Project-0877c9?style=for-the-badge)](https://github.com/GarlicDeveloper/Final-Year-Project)
[![AI & Data
Science](https://img.shields.io/badge/Domain-AI%20%26%20Data%20Science-0a9f88?style=for-the-badge)](https://github.com/GarlicDeveloper/Final-Year-Project)
[![Industrial
Resilience](https://img.shields.io/badge/Focus-Industrial%20Resilience-6842c2?style=for-the-badge)](https://github.com/GarlicDeveloper/Final-Year-Project)

*Monitor outages. Understand impact. Organize evidence. Make better
decisions.*

------------------------------------------------------------------------

## 🌐 Overview

**PowerGuard** is an industrial power-outage intelligence platform
designed to help organizations understand how electricity interruptions
affect facilities, production processes, operating costs, and potential
insurance recovery.

Rather than treating an outage as just a downtime event, PowerGuard
brings operational context, financial impact assessment, evidence
management, and resilience insights together in one workspace.

The platform is designed for multiple industries. Industry-specific
profiles help represent different risks, dependencies, operating
parameters, and consequences when power is interrupted.

> **Core idea:** Make the impact of an outage easier to understand,
> quantify, document, and act on.

## ✨ Key Capabilities

### ⚡ Outage & Power Operations

- Record and review power interruption events.
- Track outage duration, restoration information, and facility context.
- Organize incident information for operational review.
- Present power availability and reliability indicators where data is
  available.

### 🏭 Industry-Aware Facility Profiles

- Work with industry- and facility-specific context.
- Represent critical dependencies, operational risks, and outage
  consequences.
- Support different production environments rather than assuming every
  facility works the same way.
- Keep relevant operational parameters connected to the selected
  facility.

### 💰 Economic Impact & Loss Assessment

- Organize financial factors associated with production downtime.
- Represent production loss, material spoilage, idle labour, equipment
  repair, and restart costs where applicable.
- Keep calculation inputs and supporting records visible for review.
- Distinguish **total economic impact** from **potentially recoverable
  insurance loss**.

### 🧾 Financial Configuration

- Manage cost and value assumptions used by the application.
- Organize labour rates, equipment assets, material prices, tooling and
  mould costs, and production rates.
- Support effective dates and traceability where implemented.
- Keep financial values associated with the appropriate organization,
  facility, and industry context.

### 🛡️ Insurance & Claims Support

- Organize insurance policy information and claim-related records.
- Connect relevant evidence to incidents and financial assessments.
- Help users review documentation requirements and claim readiness.
- Keep policy terms and evidence distinct from any assumption that a
  claim will be approved.

### 📂 Evidence & Document Management

- Link documents to relevant financial inputs, incidents, and claims.
- Support document access and evidence review.
- Distinguish public reference documents, user-provided records, and
  synthetic demonstration files.
- Make it easier to trace the source of a value or supporting statement.

### 📊 Analytics & Dashboards

- Summarize operational and financial indicators.
- Use charts and visual summaries where underlying data supports them.
- Help users explore outage patterns, reliability trends, and impact
  categories.
- Support a clearer view of the relationship between operational events
  and financial outcomes.

### 🤖 PowerGuard AI Copilot

- Provide a conversational interface for PowerGuard-related questions.
- Connect to a locally hosted language model through LM Studio where
  configured.
- Support project-aware responses when project knowledge and retrieval
  services are available.
- Keep AI-generated explanations separate from authoritative records and
  deterministic financial calculations.

*Capabilities depend on the modules, data sources, and integrations
enabled in the current project build.*

## 🧭 How It Fits Together

``` mermaid
flowchart TD
    A[Power / Outage Information] --> B[Facility & Industry Context]
    B --> C[Outage Assessment]
    C --> D[Economic Impact Assessment]
    D --> E[Evidence & Document Records]
    E --> F[Insurance / Claim Review]
    C --> G[Analytics & Resilience Insights]
    D --> G
    B --> H[PowerGuard AI Copilot]
    G --> H
```

The workflow connects operational information with financial assessment
and supporting evidence. The AI Copilot can help users explore project
information, while financial calculations and claim decisions should
remain grounded in application data, rules, and applicable policy terms.

## 🏢 Multi-Industry Support

PowerGuard is intended to support the industries already defined in its
industry registry. Depending on the configured profiles, these may
include manufacturing, processing, cold-chain operations, and other
power-dependent facilities.

Each industry can have different:

- Critical electrical and operational dependencies
- Production models and downtime consequences
- Financial cost categories
- Restart, cleaning, inspection, or validation requirements
- Evidence needs and relevant insurance considerations

The selectable industry list should come from the project's actual
industry configuration, not from a hardcoded list in this README.

## 🧮 Calculation & Evidence Principles

| Concept                          | Meaning                                                                                 |
|----------------------------------|-----------------------------------------------------------------------------------------|
| **Economic Impact**              | Estimated business impact associated with an interruption.                              |
| **Potentially Recoverable Loss** | The portion that may be recoverable, subject to applicable policy terms and conditions. |
| **Actual Claim**                 | The amount formally submitted for consideration.                                        |
| **Approved Claim**               | The amount accepted by the relevant insurer or authority.                               |
| **Settled Claim**                | The amount actually paid or settled.                                                    |

These values are not interchangeable. Insurance recovery depends on the
actual policy, exclusions, limits, deductibles, evidence, and claim
assessment.

Where a calculation uses financial inputs or supporting documents, those
inputs should remain reviewable and traceable. Missing evidence should
be identified honestly rather than represented as verified.

## 🛠️ Technology

PowerGuard integrates application components for its user interface,
data management, analytics, and AI-assisted workflows. The exact
dependencies and setup commands should be taken from the repository's
current configuration files.

| Area              | Purpose                                                  |
|-------------------|----------------------------------------------------------|
| User interface    | Dashboards, forms, navigation, and visualizations        |
| Data layer        | Facility, outage, financial, evidence, and claim records |
| Calculation logic | Consistent financial and operational calculations        |
| Analytics         | Summaries and charts based on available data             |
| AI integration    | Optional local model connection through LM Studio        |
| Document handling | Access to supporting files and evidence records          |

### Local AI (Optional)

When configured, PowerGuard AI Copilot can connect to a local LM Studio
instance. A typical local endpoint may be:

``` text
http://127.0.0.1:1234
```

The required model, API mode, context settings, and endpoint should
match the application's actual configuration. The application should
report connection errors clearly when LM Studio or the configured model
is unavailable.

## 🚀 Getting Started

Run these commands in a Python virtual environment with Node.js and npm installed.

```bash
git clone https://github.com/pruthvi2400/PowerGuard.git
cd PowerGuard
python -m pip install -r backend/requirements.txt
npm ci
npm run local
```

Open http://127.0.0.1:3000 for the dashboard and FastAPI server.
With the server running and Microsoft Edge installed, run `npm test` in a second terminal.

Optional local search uses `npm run index:powerguard` with Python and SQLite FTS5.
The generated `powerguard_knowledge.db` stays on your machine.

### Maharashtra reliability chart

The dashboard reads a local snapshot of [MSEDCL circle reports](https://www.mahadiscom.in/en/consumer/reliability-indices/).
Set PostgreSQL's `PGHOST`, `PGPORT`, `PGUSER` and `PGDATABASE` for a dedicated
local database with table creation rights and configure authentication with libpq.
From the repository root, run these commands before starting the site.

```bash
python -m pip install pypdf==7.4.2 "psycopg[binary]>=3.1,<4"
python scripts/msedcl_reliability.py --publish
npm run build
```

The importer prints CSV, updates one row per month and circle, and exports
`public/assets/msedcl.json` for the next build. Without the snapshot, the chart
links to MSEDCL reports instead. The reviewed report list excludes April and May 2026 due to unreadable
tables. Missing months remain unknown. These figures exclude agricultural feeders.

## 🔐 Data, Privacy & Demonstration Records

- Do not commit credentials, private company information, or
  confidential documents.
- Protect user-uploaded evidence according to the application's access
  model.
- Clearly label generated sample invoices, payroll registers, and other
  synthetic records as **demonstration data**.
- Do not present synthetic records as authentic business evidence.
- Do not treat a document's presence as proof that its contents have
  been independently verified.
- Do not represent estimated financial impact as guaranteed insurance
  compensation.

## 🗺️ Project Areas

Depending on the current build, the application may include:

- Overview and facility context
- Connections and outage management
- Financial impact
- Financial configuration and cost master
- Labour rates, equipment assets, material prices, tooling, and
  production rates
- Evidence library and document vault
- Insurance coverage and claims
- Analytics and reports
- What-If simulation and operational tools
- PowerGuard AI Copilot

Refer to the current application navigation and source code for the
authoritative list of implemented modules.

## 🔭 Development Goals

PowerGuard's broader direction is to make industrial power resilience
workflows more connected and explainable through:

- Industry-aware impact assessment
- Transparent financial calculations
- Document and evidence traceability
- Operational and reliability analytics
- User-configurable dashboards
- Accessible, responsive workflows
- Grounded AI-assisted project exploration

Features should be treated as implemented only when they are present and
working in the current codebase.

## 🤝 Contributing

Contributions, bug reports, and suggestions are welcome.

When proposing a change:

1.  Explain the problem it solves.
2.  Describe the expected behavior.
3.  Preserve existing financial and data integrity rules.
4.  Test the affected workflows.
5.  Avoid committing secrets, private evidence, or generated build
    artifacts.

## ⚖️ Disclaimer

PowerGuard is a software project intended to support operational
awareness, financial estimation, documentation, and decision support.
Its outputs do not replace professional engineering assessments,
accounting advice, legal advice, official regulatory determinations, or
the terms of an actual insurance policy.

Financial estimates and potential recovery values must be reviewed
against the underlying data, evidence, applicable policy conditions, and
relevant authorities.

------------------------------------------------------------------------

**PowerGuard · Industrial Power Resilience & Intelligence**

*Built as a final-year project in Artificial Intelligence & Data
Science.*
