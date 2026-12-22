# Dataset Registry & ML Training Data Layer

This document details the registry of open and regulatory datasets integrated into PowerGuard India for future machine learning and analytical modeling.

---

## 1. Registry Table

| Dataset ID | Dataset Name | Source | License | Format | Rows | Intended Module |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ds-cea-01` | National Electricity Interruption Registry (NEIR) | Central Electricity Authority (CEA) & SLDC | Open Government Data (OGD) India | Parquet / CSV | ~1.45M | Outage Detection & SAIDI Benchmarking |
| `ds-imd-02` | Severe Weather & Thunderstorm Telemetry Matrix | India Meteorological Department (IMD) Doppler Radar | Research & Public Utility License | GeoJSON / NetCDF | ~820K | Outage Risk & Duration Prediction |
| `ds-cgrf-03`| Regulatory Grievance Redressal & Ombudsman Corpus | State Electricity Regulatory Commission (SERC) Forums | Judicial Public Record | JSONL | ~38.4K | Compensation & Legal Justification |

---

## 2. Feature Schemas

### IMD Weather Correlation Vector
- `precipitation_rate_mmh`: Rain intensity in mm/hr
- `wind_gust_kmh`: Peak wind speed
- `lightning_strikes_count`: Cloud-to-ground strike frequency
- `cyclone_alert_tier`: IMD warning level (Green, Yellow, Orange, Red)

### CEA Interruption Records
- `substation_code`: 66kV/33kV node identifier
- `feeder_id`: 11kV distribution line
- `interruption_type`: Scheduled maintenance vs tripping breakdown
- `duration_minutes`: Interruption length
- `demand_loss_mw`: Power deficit during outage
