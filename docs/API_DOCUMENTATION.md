# PowerGuard India — REST API Documentation

All API responses follow the standard JSON envelope:
```json
{
  "success": true,
  "data": { ... },
  "error": "Error message if success is false",
  "timestamp": "2026-09-26T18:30:00.000Z"
}
```

---

## 1. Authentication Endpoints

### `POST /api/auth/register`
Creates a new user profile.
- **Request Body**:
  ```json
  {
    "name": "Priya Sharma",
    "email": "priya.sharma@example.com",
    "mobile": "+91 98450 12345",
    "password": "Password123!",
    "role": "consumer",
    "state": "Karnataka",
    "city": "Bengaluru",
    "preferredLanguage": "English"
  }
  ```
- **Response**: `201 Created` with User object.

### `POST /api/auth/login`
Authenticates with email or mobile identifier.
- **Request Body**:
  ```json
  {
    "identifier": "priya.sharma@example.com",
    "password": "Password123!"
  }
  ```
- **Response**: `200 OK` with User object.

### `POST /api/auth/logout`
Terminates current session and writes audit log.

---

## 2. Electricity Connections Endpoints

### `GET /api/connections`
Returns list of registered electricity connections for the authenticated user.

### `POST /api/connections`
Registers a new electricity connection.
- **Request Body**:
  ```json
  {
    "consumerName": "Priya Sharma",
    "consumerNumber": "BESCOM-94821039",
    "meterNumber": "MTR-KA-77291",
    "discom": "BESCOM (Bangalore Electricity Supply Company)",
    "state": "Karnataka",
    "district": "Bengaluru Urban",
    "city": "Bengaluru",
    "area": "Indiranagar 12th Main",
    "address": "#482, 12th Main, HAL 2nd Stage, Bengaluru - 560038",
    "connectionType": "residential",
    "tariffCategory": "LT-2(a) Domestic",
    "sanctionedLoadKw": 5.0
  }
  ```

### `PUT /api/connections/:id`
Updates connection fields.

### `DELETE /api/connections/:id`
Deactivates connection and logs audit event.

---

## 3. Outage Reporting & Tracking Endpoints

### `GET /api/outages`
Queries outage incidents with optional query filters:
- `?status=in_progress`
- `?connectionId=conn-blr-01`

### `POST /api/outages`
Submits a new outage report.
- **Request Body**:
  ```json
  {
    "connectionId": "conn-blr-01",
    "outageType": "complete_blackout",
    "startTime": "2026-09-26T18:15:00Z",
    "description": "Entire 12th main dark; transformer heard arcing",
    "latitude": 12.9784,
    "longitude": 77.6408
  }
  ```

### `GET /api/outages/:id`
Retrieves comprehensive incident details including corroboration count and feeder telemetry.

### `POST /api/outages/:id/restore`
Marks outage as restored and calculates programmatic duration.
- **Request Body**:
  ```json
  {
    "restorationTime": "2026-09-26T22:30:00Z",
    "notes": "Power restored on all phases",
    "verifiedBy": "Consumer Confirmed"
  }
  ```

---

## 4. Evidence Endpoints

### `GET /api/outages/:id/evidence`
Lists attached photographs and documents for an outage.

### `POST /api/outages/:id/evidence`
Attaches an evidence artifact with checksum and metadata.

---

## 5. Dashboard Summary Endpoint

### `GET /api/dashboard/summary`
Returns high-level situational metrics, live status, active outage tickers, and future-ready previews.
