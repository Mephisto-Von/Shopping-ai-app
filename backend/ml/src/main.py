from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.services.recommender import RecommenderService
from src.services.ocr import ReceiptOCRPipeline
from src.services.fraud_detection import FraudDetectionService

recommender = RecommenderService()
ocr_pipeline = ReceiptOCRPipeline(engine="google_document_ai")
fraud_detector = FraudDetectionService()


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(
    title="ShopAI ML Service",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "shopai-ml", "model_loaded": False}


@app.post("/v1/recommend")
async def get_recommendations(req: dict):
    candidates = recommender.get_candidates(
        user_id=req.get("user_id"),
        category=req.get("category"),
        budget_max=req.get("budget_max"),
        exclude_ids=req.get("exclude_ids"),
        limit=req.get("limit", 20),
    )
    reranked = recommender.rerank(candidates, context=req.get("context"))
    return {"recommendations": reranked, "strategy": "hybrid_v1"}


@app.post("/v1/receipt/process")
async def process_receipt(req: dict):
    image_bytes = req.get("image", "").encode("latin-1")
    result = ocr_pipeline.process_receipt(image_bytes, store_name=req.get("store_name"))
    return {"status": "completed", **result}


@app.post("/v1/fraud/score")
async def score_transaction(req: dict):
    result = fraud_detector.score_transaction(req)
    return result


@app.post("/v1/trust/score")
async def calculate_trust_score(req: dict):
    result = fraud_detector.calculate_trust_score(req)
    return result


@app.post("/v1/price/predict")
async def predict_price(req: dict):
    result = recommender.predict_price_trend(
        product_id=req.get("product_id", "unknown"),
        days_ahead=req.get("days_ahead", 7),
    )
    return result


@app.get("/v1/embeddings/search")
async def search_similar(req: dict):
    return {"results": [], "latency_ms": 0}
