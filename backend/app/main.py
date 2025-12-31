import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.services.data import load_movies_json, clean_movies
from app.services.biomes import assign_biomes
from app.services.recommender import ContentRecommender
from app.services.evaluation import evaluate_recommender, to_dict as eval_to_dict

load_dotenv()

app = FastAPI(
    title="Pixel Content Discovery Quest API",
    version="0.1.0",
)

frontend_origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BACKEND_DIR = Path(__file__).resolve().parents[1]
MOVIES_PATH = BACKEND_DIR / "data" / "movies.json"

_BIOME_CACHE: dict[int, dict] = {}
_RECOMMENDER: ContentRecommender | None = None


def _get_clean_df():
    raw = load_movies_json(str(MOVIES_PATH))
    clean = clean_movies(raw)
    return clean


def _get_recommender() -> ContentRecommender:
    global _RECOMMENDER
    if _RECOMMENDER is None:
        _RECOMMENDER = ContentRecommender(_get_clean_df())
    return _RECOMMENDER


@app.get("/health")
def health_check() -> dict:
    return {"status": "ok"}


@app.get("/api/v1/hello")
def hello(name: str = "Acelynn") -> dict:
    return {
        "message": f"Hello, {name}! Backend is working.",
        "next_steps": [
            "Add clustering -> biomes",
            "Add recommender endpoints",
            "Add evaluation metrics",
        ],
    }


@app.get("/api/v1/biomes")
def get_biomes(k: int = 8) -> dict:
    if k in _BIOME_CACHE:
        return _BIOME_CACHE[k]

    clean = _get_clean_df()
    result = assign_biomes(clean, k=k).df

    biomes = (
        result.groupby("biome_id")["title"]
        .apply(lambda s: s.head(30).tolist())
        .to_dict()
    )

    payload = {
        "k": k,
        "row_count": int(result.shape[0]),
        "biomes": {str(b): titles for b, titles in biomes.items()},
    }

    _BIOME_CACHE[k] = payload
    return payload


@app.get("/api/v1/search")
def search(q: str, limit: int = 10) -> dict:
    clean = _get_clean_df()

    q_norm = q.strip().lower()
    if not q_norm:
        return {"query": q, "results": []}

    matches = clean[clean["title"].str.lower().str.contains(q_norm, na=False)]
    results = matches["title"].head(limit).tolist()

    return {"query": q, "count": len(results), "results": results}


@app.get("/api/v1/recommend")
def recommend(title: str, k: int = 5) -> dict:
    rec = _get_recommender()
    return rec.recommend(title=title, k=k)


@app.get("/api/v1/evaluate")
def evaluate(k: int = 10, n_queries: int = 200, seed: int = 42) -> dict:
    rec = _get_recommender()
    result = evaluate_recommender(rec, k=k, n_queries=n_queries, seed=seed)
    return {"metrics": eval_to_dict(result)}
