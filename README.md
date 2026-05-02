# Customer Churn Prediction Model

> **Binary classification** to predict which customers will churn in the next billing cycle.

## Project Structure
```
Customer-Churn-Prediction/
├── data/                  # Generated parquet datasets
├── notebooks/             # Data ingestion scripts
│   └── 01_ingest.py       # Generates 5,000 synthetic customer records
├── src/                   # ML pipeline source
│   ├── features.py        # Feature engineering
│   ├── pipeline.py        # Sklearn preprocessing pipeline
│   └── tune_optuna.py     # Optuna HPO + XGBoost + Platt calibration
├── models/                # Saved model artifacts
│   └── churn_calibrated.joblib
├── serving/               # FastAPI backend
│   └── app.py             # POST /score → churn_prob + segment
├── apps/web/              # Next.js 16 frontend dashboard
└── venv/                  # Python virtual environment
```

## Quick Start

### 1. Generate Data & Train Model
```powershell
cd notebooks
..\venv\Scripts\python.exe 01_ingest.py

cd ..\src
..\venv\Scripts\python.exe tune_optuna.py
```

### 2. Run FastAPI Backend
```powershell
cd serving
..\venv\Scripts\python.exe -m uvicorn app:app --port 8000 --reload
```
API available at: http://localhost:8000

### 3. Run Next.js Frontend
```powershell
cd apps\web
C:\Program Files\nodejs\npm.cmd run dev
```
Dashboard available at: http://localhost:3000

## API Reference

### POST /score
Scores a single customer for churn probability.

```json
{
  "billing_amount": 50.0,
  "tenure_months": 6,
  "support_tickets": 3,
  "nps_score": 4,
  "plan_tier": "Basic",
  "region": "North",
  "is_autopay": false,
  ...
}
```

**Response:**
```json
{
  "churn_prob": 0.48,
  "segment": "med"
}
```

## Tech Stack
- **ML**: XGBoost + Optuna HPO + Platt Calibration
- **Backend**: FastAPI + Uvicorn
- **Frontend**: Next.js 16 + TypeScript + TailwindCSS
- **Data**: Synthetic (5,000 rows, ~34% churn rate)
