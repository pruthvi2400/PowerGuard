# AntiGravity Migration & Continuity Handoff Guide

This document provides exhaustive technical specifications and exact architectural instructions for developers and AI agents continuing development of **PowerGuard India** in **AntiGravity**.

---

## 1. Project Overview & Identity
- **Project**: PowerGuard India
- **Mission**: AI-Powered Electricity Outage Intelligence, Consumer Compensation & Grievance Management Platform
- **Statutory Foundation**: Electricity (Rights of Consumers) Rules 2020 (Ministry of Power, Govt of India) and State SERC Regulations.
- **Phase**: Week 1 Foundation Complete $\longrightarrow$ Ready for Week 2 (AI/ML & Data Engineering).

---

## 2. Technology Stack & Runtime Environment
- **Node.js**: v20+ / v22+
- **TypeScript**: Strict typing with paths configured (`@/*` $\longrightarrow$ `./*`).
- **Frontend**: React 19 SPA running on Vite 6 / 8.
- **Styling**: Tailwind CSS v4 with `@layer base` typographic tokens and custom scrollbars.
- **Backend**: Express v4 full-stack server mounted via `server.ts` with dev middleware support.
- **Icons**: `lucide-react`
- **Data Protocol**: Standard REST contracts (`ApiResponse<T>`) isolated inside `src/services/api/index.ts`.

---

## 3. Directory Layout & Module Organization

```text
├── datasets/                      # Datasets & ML training registry
│   ├── registry.json
│   └── sample_historical_outages.json
├── docs/                          # Comprehensive technical architecture
│   ├── API_DOCUMENTATION.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   ├── DATASET_REGISTRY.md
│   ├── DEVELOPMENT_SETUP.md
│   ├── FRONTEND_ARCHITECTURE.md
│   ├── FUTURE_MODULES.md
│   ├── HANDOFF_ANTIGRAVITY.md
│   ├── README.md
│   └── WEEK1_IMPLEMENTATION.md
├── server.ts                      # Full-stack Express REST entrypoint
├── src/
│   ├── App.tsx                    # Master route controller
│   ├── index.css                  # Tailwind v4 configuration
│   ├── main.tsx                   # React entry point
│   ├── components/
│   │   ├── common/                # UI design system primitives
│   │   │   ├── Alert.tsx
│   │   │   ├── Badge.tsx          # Zero-pill semantic indicators
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── FormFields.tsx     # Input, Select, Textarea
│   │   │   ├── Modal.tsx
│   │   │   └── StatCard.tsx       # Tabular-numeral metric cards
│   │   └── layout/
│   │       ├── Footer.tsx         # Regulatory legal disclaimer
│   │       ├── Header.tsx         # Top Bar Contract
│   │       └── Sidebar.tsx        # Multi-section navigation
│   ├── pages/
│   │   ├── consumer/              # Core authenticated views
│   │   │   ├── ActiveOutagesView.tsx
│   │   │   ├── ConnectionsView.tsx
│   │   │   ├── DashboardView.tsx
│   │   │   ├── EvidenceManagerView.tsx
│   │   │   ├── NotificationsView.tsx
│   │   │   ├── OutageDetailsView.tsx
│   │   │   ├── OutageHistoryView.tsx
│   │   │   ├── OutageMapView.tsx
│   │   │   ├── ProfileSettingsView.tsx
│   │   │   └── ReportOutageView.tsx
│   │   ├── future/                # Week 2/3 Extension Stubs
│   │   │   ├── AIAnalyticsView.tsx
│   │   │   ├── AdminPortalView.tsx
│   │   │   ├── AuditTrailView.tsx
│   │   │   ├── CompensationEngineView.tsx
│   │   │   ├── GrievancesView.tsx
│   │   │   └── ReliabilityMetricsView.tsx
│   │   └── public/                # Public information portals
│   │       ├── AboutPage.tsx
│   │       ├── ConsumerRightsPage.tsx
│   │       ├── ContactPage.tsx
│   │       ├── HowItWorksPage.tsx
│   │       ├── LandingPage.tsx
│   │       ├── LoginPage.tsx
│   │       └── RegisterPage.tsx
│   ├── services/
│   │   ├── api/index.ts           # REST API client & contracts
│   │   └── storage.ts             # Persistent local repository & seed data
│   └── types/
│       └── index.ts               # Core domain interfaces
```

---

## 4. Current Implementation Status vs Week 2 Extension Points

| Feature / Domain | Week 1 State | Week 2 Goal in AntiGravity |
| :--- | :--- | :--- |
| **Consumer Authentication** | Completed with multi-role support | Attach JWT / OAuth session tokens |
| **Electricity Connections** | Full CRUD with validation & dialogs | Connect to DISCOM meter verification API |
| **Outage Reporting** | 4-step wizard with typologies | Add smart meter automatic push webhook |
| **Outage Restoration** | Programmatic duration calculation | Add SCADA breaker telemetry confirmation |
| **Outage Ledger** | Search, filter, sorting, table/cards | Add CSV/PDF export generation |
| **Evidence Management** | Secure vault with EXIF metadata | Integrate computer vision for meter LCDs |
| **AI / ML Layer** | Contracts & UI mockups ready | Train XGBoost & DBSCAN models in `/ml` |
| **Compensation Engine** | SERC rules matrix & simulator ready| Implement automated claim PDF generator |
| **Grievances** | 3-tier escalation model defined | Add CGRF docket filing tracking |

---

## 5. How to Continue Development in Week 2

### A. How to Add a New API Endpoint
1. Define the Request and Response types in `src/types/index.ts`.
2. Add the route handler in `server.ts` under `/api/...`.
3. Add the client wrapper method inside `src/services/api/index.ts` ensuring it returns `Promise<ApiResponse<T>>`.
4. Consume in the corresponding React component using `async/await` with loading and error states.

### B. How to Add a New ML Model
1. Place dataset preprocessing scripts in `src/ml/preprocessing/`.
2. Create model inference contracts in `src/ml/models/`.
3. Expose REST inference route `/api/ml/predict-restoration` in `server.ts`.
4. Connect predictions directly into `OutageDetailsView.tsx` and `DashboardView.tsx`.

### C. How to Add a New State Regulatory Rule
1. Navigate to `src/services/storage.ts` or `/datasets/serc_compensation_rules.json`.
2. Append a new entry to `SEED_COMPENSATION_RULES` with:
   - `sercJurisdiction`: State ERC name
   - `minOutageHoursForCompensation`: Exemption threshold
   - `ratePerHourInr`: Hourly penalty rate
   - `dailyMaximumInr`: Maximum statutory cap per 24h
3. The simulator and eligibility calculator will automatically pick up the new rule without requiring any component changes.

---

## 6. Known Limitations in Week 1
- **Mock SCADA Feeds**: Outage corroboration currently simulates SCADA signals using pre-seeded local feeder data rather than live live-wire telemetry.
- **In-Memory / LocalStorage Persistence**: Data persists in the browser storage controller; connecting a live PostgreSQL or Cloud SQL database requires running migration scripts from `docs/DATABASE_SCHEMA.md`.
- **Pre-computed ML Weights**: AI and anomaly predictions in Week 1 present the mathematical feature matrix and contracts; real model training occurs in Week 2.
