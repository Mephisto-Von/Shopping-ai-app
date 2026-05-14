import logging
from datetime import datetime, timedelta
from typing import Any

logger = logging.getLogger(__name__)


class FraudDetectionService:
    SIGNALS = {
        "new_account_high_value": lambda t: t.get("account_age_days", 999) < 30 and t.get("amount", 0) > 50000,
        "rapid_orders": lambda t: t.get("orders_last_hour", 0) > 5,
        "unusual_location": lambda t: t.get("distance_from_usual_km", 0) > 100,
        "amount_anomaly": lambda t: t.get("amount", 0) > t.get("avg_order_amount", 0) * 3,
        "new_device": lambda t: t.get("device_first_seen", False),
        "same_ip_multiple_accounts": lambda t: t.get("accounts_on_ip", 0) > 3,
        "vpn_proxy_detected": lambda t: t.get("is_proxy_ip", False),
        "highly_discounted_new_seller": lambda t: t.get("seller_trust", 5.0) < 2.0 and t.get("discount", 0) > 0.5,
    }

    def __init__(self, model_path: str | None = None):
        self.model = None
        if model_path:
            self.load_model(model_path)

    def load_model(self, path: str):
        pass

    def score_transaction(self, transaction: dict[str, Any]) -> dict:
        triggered = []
        score = 0.0
        for name, rule_fn in self.SIGNALS.items():
            if rule_fn(transaction):
                triggered.append(name)
                score += 0.2
        return {
            "fraud_score": round(min(score, 1.0), 2),
            "triggered_signals": triggered,
            "verdict": "block" if score >= 1.4 else "review" if score >= 0.6 else "allow",
            "requires_manual_review": score >= 0.6,
        }

    def calculate_trust_score(self, seller_data: dict) -> dict:
        score = 0.0
        if seller_data.get("id_verified"):
            score += 1.0
        if seller_data.get("business_registered"):
            score += 0.5
        total_orders = seller_data.get("total_orders", 0)
        fulfillment_rate = seller_data.get("fulfillment_rate", 0)
        score += min(total_orders / 100, 0.5)
        score += fulfillment_rate * 1.0
        return_rate = seller_data.get("return_rate", 0)
        if return_rate < 0.05:
            score += 0.5
        elif return_rate < 0.10:
            score += 0.3
        avg_rating = seller_data.get("avg_rating", 0)
        score += (avg_rating - 1) / 4 * 1.0
        response_hours = seller_data.get("response_time_hours", 999)
        if response_hours <= 1:
            score += 0.5
        elif response_hours <= 4:
            score += 0.3
        elif response_hours <= 24:
            score += 0.1
        account_age_days = seller_data.get("account_age_days", 0)
        score += min(account_age_days / 365 * 0.5, 0.5)
        return {
            "trust_score": round(min(score, 5.0), 2),
            "needs_review": score < 1.5,
            "breakdown": seller_data,
        }
