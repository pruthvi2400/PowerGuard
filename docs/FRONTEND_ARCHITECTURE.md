# Frontend Architecture & Design System

## 1. Design Constitution Adherence

The user interface follows the Universal Frontend Design Constitution:
1. **Zero-Pill Discipline**: Metadata is rendered as clean unboxed text with typographic separators (`·` or `/`). No candy pill sandwiches on cards.
2. **Top Bar Contract**: Exactly 3 zones:
   - Zone 1: Single text element wordmark (`PowerGuard India`).
   - Zone 2: 4–6 text navigation links with subtle hover underlines.
   - Zone 3: Notification bell, persona switcher, and profile actions.
3. **Tabular Figures**: All timestamps, durations, and numbers use `tabular-nums font-mono` to prevent layout jitter.
4. **Single-Elevation Depth**: Surfaces use hairline borders (`border border-slate-800 bg-slate-900/60`) without nested card-within-card elevation clutter.
5. **No AI-Slop Hallucinations**: No arbitrary fake scores (`92/100 INNOVATION SCORE`), no pseudo-technical `//` comment headers, and no fake telemetry tickers.

## 2. Directory Layout

```text
src/
├── components/
│   ├── common/             # Reusable UI primitives
│   │   ├── Alert.tsx
│   │   ├── Badge.tsx
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── ConfirmDialog.tsx
│   │   ├── EmptyState.tsx
│   │   ├── FormFields.tsx
│   │   ├── Modal.tsx
│   │   └── StatCard.tsx
│   └── layout/             # Application shell
│       ├── Footer.tsx
│       ├── Header.tsx
│       └── Sidebar.tsx
├── pages/
│   ├── consumer/           # Core authenticated consumer views
│   │   ├── ActiveOutagesView.tsx
│   │   ├── ConnectionsView.tsx
│   │   ├── DashboardView.tsx
│   │   ├── EvidenceManagerView.tsx
│   │   ├── NotificationsView.tsx
│   │   ├── OutageDetailsView.tsx
│   │   ├── OutageHistoryView.tsx
│   │   ├── OutageMapView.tsx
│   │   ├── ProfileSettingsView.tsx
│   │   └── ReportOutageView.tsx
│   ├── future/             # Future module contracts (Weeks 2 & 3)
│   │   ├── AIAnalyticsView.tsx
│   │   ├── AdminPortalView.tsx
│   │   ├── AuditTrailView.tsx
│   │   ├── CompensationEngineView.tsx
│   │   ├── GrievancesView.tsx
│   │   └── ReliabilityMetricsView.tsx
│   └── public/             # Public landing & regulatory portals
│       ├── AboutPage.tsx
│       ├── ConsumerRightsPage.tsx
│       ├── ContactPage.tsx
│       ├── HowItWorksPage.tsx
│       ├── LandingPage.tsx
│       ├── LoginPage.tsx
│       └── RegisterPage.tsx
├── services/               # State, API contracts & storage
│   ├── api/index.ts
│   └── storage.ts
└── types/                  # TypeScript domain models
    └── index.ts
```
