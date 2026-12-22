# PowerGuard India — System Architecture

## 1. High-Level Architecture

The platform follows a clean, modular, service-oriented architecture designed for portability between **Google AI Studio** and **AntiGravity**:

```text
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                       │
│  React 19 + TypeScript + Tailwind CSS (Zero-Pill Discipline)│
└──────────────────────────────┬──────────────────────────────┘
                               │ (REST Contracts)
┌──────────────────────────────▼──────────────────────────────┐
│                    Modular Service Layer                    │
│   authApi · connectionsApi · outagesApi · evidenceApi       │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                  Business Logic & Controllers               │
│   Duration Engine · Regulatory Matcher · Corroboration      │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                  Data Access & Persistence                  │
│   StorageController (Client-side) / Express REST (server.ts)│
└─────────────────────────────────────────────────────────────┘
```

## 2. Decoupled Design Principles

1. **Zero Component Business Logic**: UI components render view state and dispatch actions to typed services. Duration calculation, compensation formulas, and date math are housed in pure utility functions (`computeDurationMinutes`, `SEED_COMPENSATION_RULES`).
2. **Standard REST Contracts**: All data queries and mutations pass through `src/services/api/index.ts`, defining unambiguous request/response envelopes (`ApiResponse<T>`).
3. **No Vendor Lock-In**: No proprietary cloud functions or vendor-specific databases are bound to the client. Migration to PostgreSQL / Prisma / Drizzle in AntiGravity requires only re-pointing the API client base URL.
4. **Isolated Regulatory Rules**: State Electricity Regulatory Commission (SERC) standards are stored as versioned data objects rather than hard-coded constants inside components.
