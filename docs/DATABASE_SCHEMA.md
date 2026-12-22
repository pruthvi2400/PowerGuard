# Relational Database Schema Specification

This document details the relational entity-relationship schema designed for PowerGuard India. The schema is normalized (3NF) and ready for direct translation into PostgreSQL / SQL DDL.

---

## 1. Core Tables (Week 1 Implemented)

### `users`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | VARCHAR(64) | PRIMARY KEY | Unique user identifier |
| `name` | VARCHAR(255) | NOT NULL | Full consumer/operator name |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | Primary email address |
| `mobile` | VARCHAR(20) | NOT NULL | Verified mobile number |
| `password_hash` | VARCHAR(255) | NOT NULL | Bcrypt password hash |
| `role` | VARCHAR(32) | NOT NULL | `consumer`, `discom_staff`, `admin`, `analyst` |
| `state` | VARCHAR(64) | NOT NULL | State jurisdiction |
| `city` | VARCHAR(64) | NOT NULL | City or municipality |
| `preferred_language`| VARCHAR(32) | DEFAULT 'English' | UI localized language |
| `created_at` | TIMESTAMPTZ | NOT NULL | Registration timestamp |
| `updated_at` | TIMESTAMPTZ | NOT NULL | Last update timestamp |

### `electricity_connections`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | VARCHAR(64) | PRIMARY KEY | Unique connection ID |
| `user_id` | VARCHAR(64) | REFERENCES users(id) | Associated account |
| `consumer_name` | VARCHAR(255) | NOT NULL | Name printed on DISCOM bill |
| `consumer_number`| VARCHAR(64) | NOT NULL | CA number / Account ID |
| `meter_number` | VARCHAR(64) | NOT NULL | Physical serial on electric meter |
| `discom` | VARCHAR(128) | NOT NULL | Distribution Licensee name |
| `state` | VARCHAR(64) | NOT NULL | State of connection |
| `district` | VARCHAR(64) | NOT NULL | Revenue district |
| `city` | VARCHAR(64) | NOT NULL | Urban or rural center |
| `area` | VARCHAR(128) | NOT NULL | Locality / Sub-ward |
| `address` | TEXT | NOT NULL | Full door-to-door address |
| `connection_type`| VARCHAR(32) | NOT NULL | `residential`, `commercial`, `industrial`, `agricultural`, `other` |
| `tariff_category`| VARCHAR(64) | NOT NULL | e.g. `LT-2(a) Domestic` |
| `sanctioned_load_kw`| DECIMAL(6,2)| DEFAULT 5.0 | Sanctioned power capacity |
| `status` | VARCHAR(32) | DEFAULT 'active' | `active`, `inactive`, `suspended` |
| `substation_id` | VARCHAR(64) | NULL | Upstream 66kV/33kV substation code |
| `feeder_id` | VARCHAR(64) | NULL | 11kV distribution line code |
| `created_at` | TIMESTAMPTZ | NOT NULL | Created timestamp |
| `updated_at` | TIMESTAMPTZ | NOT NULL | Updated timestamp |

### `outage_reports`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | VARCHAR(64) | PRIMARY KEY | Incident record ID |
| `user_id` | VARCHAR(64) | REFERENCES users(id) | Reporting consumer |
| `connection_id` | VARCHAR(64) | REFERENCES electricity_connections(id) | Affected meter |
| `outage_type` | VARCHAR(64) | NOT NULL | `complete_blackout`, `partial_phase`, `voltage_fluctuation`, `repeated_tripping`, `restoration_failure` |
| `start_time` | TIMESTAMPTZ | NOT NULL | Outage commencement |
| `restoration_time`| TIMESTAMPTZ | NULL | Power restored timestamp |
| `duration_minutes`| INT | NULL | Programmatically calculated |
| `description` | TEXT | NULL | Consumer observation notes |
| `status` | VARCHAR(32) | NOT NULL | `reported`, `under_verification`, `confirmed`, `in_progress`, `restored`, `closed`, `disputed` |
| `latitude` | DECIMAL(10,6)| NOT NULL | GPS latitude |
| `longitude` | DECIMAL(10,6)| NOT NULL | GPS longitude |
| `estimated_restoration_time` | TIMESTAMPTZ | NULL | SMS or DISCOM estimate |
| `corroborated_reports_count` | INT | DEFAULT 1 | Count of matching nearby reports |
| `incident_id` | VARCHAR(64) | NULL | Cluster incident association |
| `restoration_notes` | TEXT | NULL | Details of repair / verification |
| `restoration_verified_by` | VARCHAR(128)| NULL | `Consumer Confirmed`, `Smart Meter Ping`, `SCADA Signal` |
| `created_at` | TIMESTAMPTZ | NOT NULL | Logged timestamp |
| `updated_at` | TIMESTAMPTZ | NOT NULL | Modified timestamp |

### `evidence`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | VARCHAR(64) | PRIMARY KEY | Evidence artifact ID |
| `outage_id` | VARCHAR(64) | REFERENCES outage_reports(id) | Associated outage report |
| `user_id` | VARCHAR(64) | REFERENCES users(id) | Uploading user |
| `evidence_type` | VARCHAR(32) | NOT NULL | `photo`, `screenshot`, `meter_photo`, `bill_copy`, `previous_complaint`, `other` |
| `file_name` | VARCHAR(255) | NOT NULL | Original filename |
| `file_size` | BIGINT | NOT NULL | Size in bytes |
| `file_url` | TEXT | NOT NULL | Object storage URI |
| `description` | TEXT | NULL | Artifact caption |
| `uploaded_at` | TIMESTAMPTZ | NOT NULL | Upload timestamp |
| `verification_status` | VARCHAR(32)| DEFAULT 'verified' | `pending`, `verified`, `flagged` |

### `audit_logs`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | VARCHAR(64) | PRIMARY KEY | Log entry ID |
| `user_id` | VARCHAR(64) | REFERENCES users(id) | Actor ID |
| `action` | VARCHAR(128) | NOT NULL | `USER_LOGIN`, `OUTAGE_REPORTED`, `OUTAGE_RESTORED`, etc. |
| `entity_type` | VARCHAR(32) | NOT NULL | Target entity |
| `entity_id` | VARCHAR(64) | NOT NULL | Target entity ID |
| `timestamp` | TIMESTAMPTZ | NOT NULL | Event timestamp |
| `metadata` | JSONB | NULL | Supplementary event attributes |

---

## 2. Extension Tables (Weeks 2, 3 & 4)

- `outage_incidents`: Aggregated cluster of multiple consumer reports on a single 11kV feeder.
- `compensation_rules`: Versioned SERC regulations with duration thresholds, hourly rates, and daily caps.
- `compensation_claims`: Formal claims linked to outages, evidence IDs, and DISCOM dockets.
- `grievances`: Three-tier escalation records (DISCOM -> CGRF -> Ombudsman).
- `ml_predictions`: Model inferences, expected durations, anomaly scores, and SHAP attribution values.
