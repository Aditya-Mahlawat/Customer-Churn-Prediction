import optuna
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import average_precision_score
from xgboost import XGBClassifier
from features import add_features
from pipeline import pre

import os
import joblib

def main():
    df = add_features(pd.read_parquet("../data/churn_frame.parquet"))
    X = df.drop(columns=["churned_next_cycle","cycle_start","cycle_end","customer_id"])
    y = df["churned_next_cycle"]
    CAT = ["plan_tier","region","is_autopay","is_discounted","has_family_bundle"]
    X[CAT] = X[CAT].astype("object")
    
    Xtr, Xva, ytr, yva = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
    
    def objective(trial):
        params = dict(
            n_estimators=trial.suggest_int("n_estimators", 50, 150),
            max_depth=trial.suggest_int("max_depth", 3, 5),
            learning_rate=trial.suggest_float("lr", 0.05, 0.2, log=True),
            scale_pos_weight=(ytr.value_counts()[0]/ytr.value_counts()[1]),
            random_state=42, 
            n_jobs=-1
        )
        pipe = Pipeline([("pre", pre), ("clf", XGBClassifier(**params))])
        pipe.fit(Xtr, ytr)
        p = pipe.predict_proba(Xva)[:,1]
        return average_precision_score(yva, p)
        
    study = optuna.create_study(direction="maximize")
    study.optimize(objective, n_trials=5) # Reduced for faster execution
    
    best = study.best_params
    print("Best Params:", best)
    
    final = Pipeline([("pre", pre), ("clf", XGBClassifier(**best, scale_pos_weight=(ytr.value_counts()[0]/ytr.value_counts()[1]), random_state=42, n_jobs=-1))])
    cal  = CalibratedClassifierCV(final, method="isotonic", cv=3)
    cal.fit(Xtr, ytr)
    
    os.makedirs("../models", exist_ok=True)
    joblib.dump(cal, "../models/churn_calibrated.joblib")
    print("Model saved to ../models/churn_calibrated.joblib")

if __name__ == "__main__":
    main()
