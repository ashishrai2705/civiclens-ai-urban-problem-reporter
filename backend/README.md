# CivicLens — Backend API

Production-ready **FastAPI** backend for the CivicLens civic-tech platform.

## Tech Stack

| Component | Technology |
|-----------|------------|
| Framework | FastAPI (Python 3.10+) |
| Database  | PostgreSQL (async via asyncpg) |
| ORM       | SQLAlchemy 2.0 (async) |
| Validation| Pydantic v2 |

## Quick Start

### 1. Prerequisites

- Python 3.10+
- PostgreSQL running locally (default: `localhost:5432`)
- A database named `civiclens`

### 2. Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS / Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env       # then edit .env with your DB credentials
```

### 3. Run

```bash
uvicorn app.main:app --reload --port 8000
```

Open **http://localhost:8000/docs** for the interactive Swagger UI.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST`   | `/reports` | Create a new report (multipart form + image) |
| `GET`    | `/reports` | List reports (paginated, filterable) |
| `GET`    | `/reports/live` | Latest reports feed |
| `GET`    | `/reports/{id}` | Single report details |
| `PATCH`  | `/reports/{id}/status` | Update report status |
| `GET`    | `/analytics/dashboard` | Dashboard metrics |
| `GET`    | `/health` | Health check |

### Filters (GET /reports)

`city`, `issue_type`, `severity`, `status`, `page`, `page_size`

### Issue Types

`pothole`, `garbage`, `broken_streetlight`, `water_leakage`, `drainage`, `road_damage`, `waterlogging`

### Statuses

`reported` → `under_review` → `in_progress` → `resolved`

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI app, CORS, lifespan
│   ├── database/
│   │   └── db.py            # Async engine & session
│   ├── models/
│   │   └── report.py        # SQLAlchemy ORM model
│   ├── schemas/
│   │   └── report_schema.py # Pydantic schemas
│   ├── routes/
│   │   ├── reports.py       # Report endpoints
│   │   └── analytics.py     # Analytics endpoints
│   └── services/
│       └── report_service.py # Business logic
├── requirements.txt
├── .env.example
└── README.md
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `postgresql+asyncpg://postgres:postgres@localhost:5432/civiclens` | Async PostgreSQL connection string |
| `UPLOAD_DIR` | `uploads` | Directory for uploaded images |
| `ALLOWED_ORIGINS` | `http://localhost:5173,http://localhost:3000` | CORS allowed origins (comma-separated) |
