import pandas as pd
import numpy as np
import os

def generate_synthetic_data(n=5000):
    np.random.seed(42)
    
    # Generate features
    tenure_months = np.random.randint(1, 72, size=n)
    monthly_usage_hours = np.random.uniform(5, 100, size=n)
    billing_amount = np.random.uniform(10, 150, size=n)
    
    logits = -2.0 - 0.05 * tenure_months - 0.02 * monthly_usage_hours + 0.03 * billing_amount
    
    active_days = np.clip(np.random.normal(20, 5, size=n), 1, 30)
    login_count = np.clip(np.random.normal(30, 10, size=n), 1, 100)
    avg_session_min = np.random.uniform(5, 60, size=n)
    device_count = np.random.randint(1, 5, size=n)
    add_on_count = np.random.randint(0, 5, size=n)
    support_tickets = np.random.randint(0, 10, size=n)
    sla_breaches = np.random.randint(0, 3, size=n)
    
    logits += 0.2 * support_tickets + 0.5 * sla_breaches
    
    promotions_redeemed = np.random.randint(0, 5, size=n)
    email_opens = np.random.randint(0, 50, size=n)
    email_clicks = np.random.randint(0, email_opens + 1, size=n)
    last_campaign_days_ago = np.random.randint(1, 100, size=n)
    nps_score = np.random.randint(1, 11, size=n)
    
    logits -= 0.3 * (nps_score - 5)
    logits += np.random.normal(0, 1, size=n)
    
    probs = 1 / (1 + np.exp(-logits))
    churned_next_cycle = (np.random.rand(n) < probs).astype(int)
    
    df = pd.DataFrame({
        "customer_id": [f"CUST_{i:05d}" for i in range(n)],
        "cycle_start": pd.date_range(start="2024-01-01", periods=n).strftime("%Y-%m-%d"),
        "cycle_end": pd.date_range(start="2024-01-31", periods=n).strftime("%Y-%m-%d"),
        "billing_amount": billing_amount,
        "last_payment_days_ago": np.random.randint(0, 30, size=n),
        "plan_tier": np.random.choice(["Basic", "Standard", "Premium"], size=n),
        "tenure_months": tenure_months,
        "monthly_usage_hours": monthly_usage_hours,
        "active_days": active_days,
        "login_count": login_count,
        "avg_session_min": avg_session_min,
        "device_count": device_count,
        "add_on_count": add_on_count,
        "support_tickets": support_tickets,
        "sla_breaches": sla_breaches,
        "promotions_redeemed": promotions_redeemed,
        "email_opens": email_opens,
        "email_clicks": email_clicks,
        "last_campaign_days_ago": last_campaign_days_ago,
        "nps_score": nps_score,
        "region": np.random.choice(["North", "South", "East", "West"], size=n),
        "is_autopay": np.random.choice([True, False], size=n),
        "is_discounted": np.random.choice([True, False], size=n),
        "has_family_bundle": np.random.choice([True, False], size=n),
        "churned_next_cycle": churned_next_cycle
    })
    
    SCHEMA = {"customer_id":"string","cycle_start":"string","cycle_end":"string",
      "billing_amount":"float64","last_payment_days_ago":"float64","plan_tier":"string",
      "tenure_months":"float64","monthly_usage_hours":"float64","active_days":"float64",
      "login_count":"float64","avg_session_min":"float64","device_count":"float64",
      "add_on_count":"float64","support_tickets":"float64","sla_breaches":"float64",
      "promotions_redeemed":"float64","email_opens":"float64","email_clicks":"float64",
      "last_campaign_days_ago":"float64","nps_score":"float64","region":"string",
      "is_autopay":"bool","is_discounted":"bool","has_family_bundle":"bool",
      "churned_next_cycle":"int64"}
      
    df = df.astype(SCHEMA)
    os.makedirs("../data", exist_ok=True)
    df.to_parquet("../data/churn_frame.parquet")
    print("Generated synthetic data.")
    print("Shape:", df.shape)
    print("Churn rate:", df.churned_next_cycle.mean())

if __name__ == "__main__":
    generate_synthetic_data()
