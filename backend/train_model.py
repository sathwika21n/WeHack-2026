from __future__ import annotations

import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    matthews_corrcoef,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

from app.core.config import get_settings

EXPECTED_FEATURES = [
    "Age",
    "Menstrual_Irregularity",
    "Chronic_Pain_Level",
    "Hormone_Level_Abnormality",
    "Infertility",
    "BMI",
]
TARGET_CANDIDATES = ["Diagnosis", "Endometriosis"]


def main() -> None:
    settings = get_settings()
    data_path = settings.resolved_ml_data_path
    models_dir = settings.resolved_ml_models_dir
    report_path = models_dir / "training_report.json"

    data = pd.read_csv(data_path)
    target_name = next((name for name in TARGET_CANDIDATES if name in data.columns), None)
    if target_name is None:
        raise ValueError(f"Expected one of target columns: {TARGET_CANDIDATES}")

    missing = [name for name in EXPECTED_FEATURES if name not in data.columns]
    if missing:
        raise ValueError(f"Missing expected feature columns: {missing}")

    X = data[EXPECTED_FEATURES].copy()
    y = data[target_name].copy()

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
        stratify=y,
    )

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    model = RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1)
    model.fit(X_train_scaled, y_train)

    y_pred = model.predict(X_test_scaled)
    y_proba = model.predict_proba(X_test_scaled)[:, 1]

    report = {
        "data_path": str(data_path),
        "target_column": target_name,
        "features": EXPECTED_FEATURES,
        "metrics": {
            "accuracy": round(accuracy_score(y_test, y_pred), 4),
            "f1": round(f1_score(y_test, y_pred), 4),
            "auc": round(roc_auc_score(y_test, y_proba), 4),
            "precision": round(precision_score(y_test, y_pred), 4),
            "recall": round(recall_score(y_test, y_pred), 4),
            "mcc": round(matthews_corrcoef(y_test, y_pred), 4),
        },
        "feature_importances": dict(
            sorted(
                zip(EXPECTED_FEATURES, model.feature_importances_.tolist(), strict=True),
                key=lambda item: item[1],
                reverse=True,
            )
        ),
    }

    models_dir.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, models_dir / "endometriosis_model.pkl")
    joblib.dump(scaler, models_dir / "scaler.pkl")
    joblib.dump(EXPECTED_FEATURES, models_dir / "feature_names.pkl")
    report_path.write_text(json.dumps(report, indent=2))

    print(f"Saved model artefacts to {models_dir}")
    print(f"Training report written to {report_path}")


if __name__ == "__main__":
    main()
