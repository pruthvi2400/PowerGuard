# PowerGuard India — Week 1 Master Foundation

**AI-Powered Electricity Outage Intelligence, Consumer Compensation & Grievance Management Platform**

---

## 1. Executive Overview

PowerGuard India is an open, scalable, and independent digital platform engineered to protect the statutory rights of Indian electricity consumers under the **Electricity (Rights of Consumers) Rules 2020** notified by the Ministry of Power, Government of India.

The platform bridges the systemic information asymmetry between individual electricity consumers and power distribution companies (DISCOMs) through:
1. **Tamper-Evident Outage Reporting**: Instant, geocoded logging of power interruptions.
2. **Multi-Consumer Feeder Corroboration**: Spatial-temporal clustering of concurrent consumer reports to eliminate utility denial of individual line faults.
3. **Programmatic Restoration Mathematics**: Mathematical calculation of outage duration ($T_{\text{restoration}} - T_{\text{start}}$) logged to an immutable audit ledger.
4. **Statutory Compensation Modeling**: Automatic evaluation against State Electricity Regulatory Commission (SERC) Guaranteed Standards of Performance (DERC, KERC, MERC, UPERC, etc.).
5. **Grievance Dossier Assembly**: Generation of structured legal claims for submission to DISCOM Superintending Engineers, Consumer Grievance Redressal Forums (CGRF), and State Electricity Ombudsmen.

---

## 2. Week 1 Implementation Status

Week 1 delivers the full, functional, and polished consumer lifecycle:

$$\text{Register} \longrightarrow \text{Login} \longrightarrow \text{Dashboard} \longrightarrow \text{Add Connection} \longrightarrow \text{Report Outage} \longrightarrow \text{Track Live Duration} \longrightarrow \text{Restore Power} \longrightarrow \text{Audit Ledger}$$

### Implemented Workflows
- **Isolated Authentication**: Multi-role support (`consumer`, `discom_staff`, `admin`, `analyst`), email/mobile credentials, persistent session control.
- **Connection Registry**: Full CRUD with confirmation dialogs. Tracks Consumer (CA) Numbers, Meter Serials, DISCOM, Substation, Feeder IDs, and Sanctioned Loads.
- **Outage Reporting Engine**: 4-step wizard supporting Complete Blackouts, Single-Phase Drops, Voltage Surges, Repeated Tripping loops, and Restoration Failures.
- **Active Outage Duration Tracker**: Live elapsed-time ticker with one-click "Mark Power Restored" modal and mathematical duration computation.
- **Evidence Management Vault**: Photographic and documentary storage supporting EXIF timestamping and geo-tagging metadata.
- **Outage History & Ledger**: Full search, multi-factor filtering (status, connection, date), sorting, and toggleable table/card view modes.
- **Future Architecture Extension Stubs**: Live UI and API contracts for AI Analytics (Week 2), Compensation Calculation (Week 3), CGRF Escalation (Week 3), and Grid Reliability Indices (SAIDI/SAIFI).

---

## 3. Technology Stack

- **Runtime**: Node.js v22+
- **Frontend Framework**: React 19 (TypeScript) with Vite
- **Styling & Design Tokens**: Tailwind CSS v4, custom utility layout layers, Plus Jakarta Sans, JetBrains Mono
- **Component Icons**: Lucide React
- **Full-Stack Server**: Express v4 with TypeScript (`tsx server.ts`)
- **Persistence**: High-reliability LocalStorage repository with pre-seeded Indian utility telemetry + Express REST endpoints
- **Portability**: Standard REST API contracts (`/api/*`), decoupled architecture ready for migration to AntiGravity or cloud relational databases (PostgreSQL/Cloud SQL).
