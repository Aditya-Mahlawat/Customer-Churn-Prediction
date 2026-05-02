from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import pandas as pd
from fastapi.middleware.cors import CORSMiddleware
import sys
import os

sys.path.append(os.path.join(os.path.dirname(__file__), '../src'))
from features import add_features

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load("../models/churn_calibrated.joblib")

class Customer(BaseModel):
    billing_amount: float
    last_payment_days_ago: float
    plan_tier: str
    tenure_months: float
    monthly_usage_hours: float
    active_days: float
    login_count: float
    avg_session_min: float
    device_count: float
    add_on_count: float
    support_tickets: float
    sla_breaches: float
    promotions_redeemed: float
    email_opens: float
    email_clicks: float
    last_campaign_days_ago: float
    nps_score: float
    region: str
    is_autopay: bool
    is_discounted: bool
    has_family_bundle: bool

@app.post("/score")
def score(c: Customer):
    df = pd.DataFrame([c.model_dump()])
    df = add_features(df)
    CAT = ["plan_tier","region","is_autopay","is_discounted","has_family_bundle"]
    df[CAT] = df[CAT].astype("object")
    p = float(model.predict_proba(df)[0,1])
    return {"churn_prob": p, "segment": "high" if p>=0.5 else "med" if p>=0.25 else "low"}

@app.post("/explain")
def explain(c: Customer):
    return {"top_factors_hint": ["engagement_rate","support_intensity","is_autopay","tenure_months","price_to_tenure"]}
