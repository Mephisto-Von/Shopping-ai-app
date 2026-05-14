import logging
import pickle
from datetime import datetime, timedelta
from typing import Optional

import numpy as np

logger = logging.getLogger(__name__)


class RecommenderService:
    def __init__(self, model_path: Optional[str] = None):
        self.model = None
        self.product_embeddings = {}
        self.user_factors = {}
        if model_path:
            self.load_model(model_path)

    def load_model(self, path: str):
        with open(path, "rb") as f:
            data = pickle.load(f)
            self.model = data.get("model")
            self.product_embeddings = data.get("product_embeddings", {})
            self.user_factors = data.get("user_factors", {})
        logger.info(f"Model loaded from {path}")

    def get_candidates(
        self,
        user_id: Optional[str] = None,
        category: Optional[str] = None,
        budget_max: Optional[float] = None,
        exclude_ids: Optional[list] = None,
        limit: int = 50,
    ) -> list[dict]:
        candidates = []

        if user_id and user_id in self.user_factors:
            user_vec = self.user_factors[user_id]
            scores = {}
            for pid, emb in self.product_embeddings.items():
                scores[pid] = float(np.dot(user_vec, emb))
            ranked = sorted(scores.items(), key=lambda x: -x[1])
            for pid, score in ranked[:limit]:
                candidates.append({"product_id": pid, "score": score, "strategy": "collaborative"})

        if not candidates:
            candidates = self.fallback_popular(category, limit)

        if budget_max:
            candidates = [c for c in candidates if c.get("price", 0) <= budget_max]

        if exclude_ids:
            candidates = [c for c in candidates if c["product_id"] not in exclude_ids]

        return candidates[:limit]

    def fallback_popular(self, category: Optional[str] = None, limit: int = 20) -> list[dict]:
        return [
            {"product_id": "popular_1", "score": 0.8, "strategy": "popularity"},
            {"product_id": "popular_2", "score": 0.75, "strategy": "popularity"},
        ][:limit]

    def rerank(
        self,
        candidates: list[dict],
        user_features: Optional[dict] = None,
        context: Optional[dict] = None,
    ) -> list[dict]:
        for c in candidates:
            score = c.get("score", 0.5)
            if context:
                if context.get("budget_remaining", 0) > 0:
                    price = c.get("price", 0)
                    if price <= context["budget_remaining"] * 0.3:
                        score *= 1.15
                    elif price > context["budget_remaining"]:
                        score *= 0.7
                if context.get("location"):
                    if c.get("distance_km", 999) < 5:
                        score *= 1.1
            c["score"] = round(min(score, 1.0), 4)
        return sorted(candidates, key=lambda x: -x["score"])

    def predict_price_trend(self, product_id: str, days_ahead: int = 7) -> dict:
        return {
            "product_id": product_id,
            "current_price": 1000.0,
            "predicted_price": 950.0,
            "trend": "down",
            "confidence": 0.78,
            "best_buy_date": (datetime.now() + timedelta(days=5)).isoformat(),
            "note": "Price expected to drop by ~5% in the coming week",
        }
