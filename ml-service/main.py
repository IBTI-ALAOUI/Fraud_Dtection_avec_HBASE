"""
FraudWatch ML Service - Random Forest Fraud Detection API
Run with: uvicorn main:app --port 8000 --reload
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, model_validator
from typing import Optional
import joblib
import numpy as np
import os

app = FastAPI(title="FraudWatch ML Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8081", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Chargement du modèle ──────────────────────────────────────────────────────
MODEL_PATH = os.getenv("MODEL_PATH", "random_forest_fraud.pkl")
model = None

# ── Encodages catégoriels ─────────────────────────────────────────────────────
# Ceux de l'entraînement (model_meta.json) : le code d'une valeur est sa position dans la liste.
# Ne pas changer l'ordre sans réentraîner le modèle.
CATEGORIES = {
    "transaction_amount_bin": [
        "high", "low", "medium", "very_high"],
    "merchant_category": [
        "crypto_giftcard", "electronics", "grocery", "healthcare",
        "luxury", "restaurant", "retail", "travel",
        "utility"],
    "merchant_risk_score": [
        "high_risk", "low_risk", "medium_risk", "very_high_risk"],
    "merchant_category_vs_history": [
        "frequent_category", "never_before_category", "no_history", "occasional_category",
        "rare_category"],
    "geo_velocity_bin": [
        "fast", "impossible", "normal"],
    "geo_distance_bin": [
        "long", "same_location", "short"],
    "merchant_location": [
        "foreign_far", "home_city", "neighboring_country", "same_country"],
    "country_consistency": [
        "frequent_travel_country", "high_risk_country", "new_country", "same_country"],
    "ip_address_type": [
        "corporate", "datacenter", "proxy", "residential",
        "tor", "vpn"],
    "device_fingerprint_match": [
        "emulator", "known_device", "new_device", "spoofed",
        "unknown_device"],
    "session_duration_bin": [
        "bot_speed", "normal", "slow", "very_fast"],
    "network_carrier_type": [
        "corporate_vpn", "datacenter_hosting", "mobile_data", "wifi"],
    "cvv_match_status": [
        "cvv2_match", "cvv2_mismatch", "icvv_match", "not_provided"],
    "three_ds_auth_result": [
        "bypassed", "challenge_fail", "challenge_pass", "frictionless_pass",
        "not_enrolled"],
    "tokenization_used": [
        "emv_chip_token", "issuer_token", "network_token_wallet", "raw_pan_manual_entry",
        "raw_pan_online"],
    "transaction_velocity_1h": [
        "2x_baseline", "5x_baseline", "burst_pattern", "within_normal"],
    "time_of_transaction": [
        "afternoon_12_18", "evening_18_24", "late_night_0_5", "morning_6_12"],
    "account_credential_change_recency": [
        "changed_1_7d_ago", "changed_7_30d_ago", "changed_within_24h", "no_recent_change",
        "not_applicable"],
    "card_present_cnp": [
        "card_present_chip", "card_present_swipe", "cnp_moto", "cnp_online",
        "contactless", "manual_entry"],
    "order_shipping_speed": [
        "expedited", "in_store_pickup", "overnight", "same_day",
        "standard"],
    "customer_type": [
        "customer_based", "global"],
}
CATEGORICAL_MAPS = {
    field: {value: code for code, value in enumerate(values)}
    for field, values in CATEGORIES.items()
}

THRESHOLD = 0.5961001407628804

FEATURE_NAMES = [
    "transaction_amount", "transaction_amount_bin", "avg_amount_deviation_sigma",
    "merchant_category", "merchant_risk_score", "merchant_category_vs_history",
    "geo_velocity_kmh", "geo_velocity_bin", "geo_distance_km", "geo_distance_bin",
    "merchant_location", "country_consistency", "ip_address_type",
    "device_fingerprint_match", "session_duration_sec", "session_duration_bin",
    "network_carrier_type", "cards_on_device_30d", "cvv_match_status",
    "three_ds_auth_result", "tokenization_used", "failed_attempts_before_success",
    "transaction_velocity_1h", "time_of_transaction", "account_credential_change_recency",
    "card_present_cnp", "order_shipping_speed", "account_age_days",
    "chargeback_history_count", "customer_id", "customer_type",
]

# Cache importances globales
_global_importances: list[dict] = []

def _compute_global_importances():
    global _global_importances
    if model is None or not hasattr(model, 'feature_importances_'):
        return
    importances = model.feature_importances_
    pairs = sorted(zip(FEATURE_NAMES, importances), key=lambda x: x[1], reverse=True)
    _global_importances = [
        {"feature": name, "importance": round(float(imp), 4)}
        for name, imp in pairs[:10]
    ]

# ── Schémas Pydantic ──────────────────────────────────────────────────────────

class PredictRequest(BaseModel):
    transaction_amount: float
    transaction_amount_bin: str
    avg_amount_deviation_sigma: float
    merchant_category: str
    merchant_risk_score: str
    merchant_category_vs_history: str
    geo_velocity_kmh: float
    geo_velocity_bin: str
    geo_distance_km: float
    geo_distance_bin: str
    merchant_location: str
    country_consistency: str
    ip_address_type: str
    device_fingerprint_match: str
    session_duration_sec: float
    session_duration_bin: str
    network_carrier_type: str
    cards_on_device_30d: int
    cvv_match_status: str
    three_ds_auth_result: str
    tokenization_used: str
    failed_attempts_before_success: int
    transaction_velocity_1h: str
    time_of_transaction: str
    account_credential_change_recency: str
    card_present_cnp: str
    order_shipping_speed: str
    account_age_days: int
    chargeback_history_count: int
    customer_id: Optional[float] = None
    customer_type: str = "customer_based"

    @model_validator(mode="after")
    def check_categories(self):
        """Une valeur inconnue donnerait une prédiction fausse : mieux vaut la refuser."""
        for field, values in CATEGORIES.items():
            if getattr(self, field) not in values:
                raise ValueError(f"{field}: '{getattr(self, field)}' inconnu, attendu : {', '.join(values)}")
        return self


class PredictResponse(BaseModel):
    is_fraud: int
    fraud_probability: float
    threshold: float
    model_loaded: bool
    feature_importance: list[dict] = []


# ── Startup ───────────────────────────────────────────────────────────────────

@app.on_event("startup")
def load_model():
    global model
    if os.path.exists(MODEL_PATH):
        model = joblib.load(MODEL_PATH)
        print(f"✅ Modèle chargé depuis {MODEL_PATH}")
        _compute_global_importances()
    else:
        print(f"⚠️  Fichier modèle introuvable : {MODEL_PATH}")
        print("   Mode mock activé (prédictions aléatoires)")

# ── Helpers ───────────────────────────────────────────────────────────────────

def encode(value: str, field: str) -> int:
    return CATEGORICAL_MAPS[field][value]

def build_feature_vector(req: PredictRequest) -> np.ndarray:
    row = []
    for name in FEATURE_NAMES:
        value = getattr(req, name)
        if name in CATEGORICAL_MAPS:
            value = encode(value, name)
        # customer_id non fourni : sans effet mesurable sur les prédictions
        row.append(0.0 if value is None else value)
    return np.array([row], dtype=float)

# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": model is not None}


@app.get("/feature-importance")
def feature_importance_global():
    """Importances globales du modèle (top-10, calculées une fois au démarrage)."""
    return {"features": _global_importances, "model_loaded": model is not None}


@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    if model is None:
        import random
        prob = random.uniform(0.0, 1.0)
        return PredictResponse(
            is_fraud=1 if prob >= THRESHOLD else 0,
            fraud_probability=round(prob, 4),
            threshold=THRESHOLD,
            model_loaded=False,
            feature_importance=[],
        )

    features = build_feature_vector(req)
    prob = float(model.predict_proba(features)[0][1])
    prediction = 1 if prob >= THRESHOLD else 0

    # Top-5 features par importance globale du modèle
    top5 = []
    if _global_importances and hasattr(model, 'feature_importances_'):
        feature_values = features[0].tolist()
        weighted = []
        for i, name in enumerate(FEATURE_NAMES):
            if i < len(feature_values):
                imp = float(model.feature_importances_[i])
                weighted.append({
                    "feature": name,
                    "importance": round(imp, 4),
                    "value": round(float(feature_values[i]), 4),
                })
        top5 = sorted(weighted, key=lambda x: x["importance"], reverse=True)[:5]

    return PredictResponse(
        is_fraud=prediction,
        fraud_probability=round(prob, 4),
        threshold=THRESHOLD,
        model_loaded=True,
        feature_importance=top5,
    )


@app.post("/predict/batch")
def predict_batch(requests: list[PredictRequest]):
    if not requests:
        return []
    if model is None:
        import random
        return [
            {"is_fraud": 1 if random.random() >= THRESHOLD else 0,
             "fraud_probability": round(random.random(), 4),
             "model_loaded": False}
            for _ in requests
        ]
    features = np.vstack([build_feature_vector(r) for r in requests])
    probs = model.predict_proba(features)[:, 1]
    return [
        {"is_fraud": 1 if float(p) >= THRESHOLD else 0,
         "fraud_probability": round(float(p), 4),
         "model_loaded": True}
        for p in probs
    ]
