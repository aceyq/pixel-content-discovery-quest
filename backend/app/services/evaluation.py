from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, List

import numpy as np
import pandas as pd

from app.services.recommender import ContentRecommender


@dataclass
class EvalResult:
    k: int
    n_queries: int
    precision_at_k: float
    genre_hit_rate_at_k: float
    avg_intra_list_diversity: float
    catalog_coverage: float


def _intra_list_diversity(similarity: np.ndarray, rec_indices: List[int]) -> float:
    """
    Average pairwise diversity within a recommendation list.
    We define diversity as 1 - cosine_similarity between recommended items.
    """
    if len(rec_indices) < 2:
        return 0.0

    sims = []
    for i in range(len(rec_indices)):
        for j in range(i + 1, len(rec_indices)):
            a = rec_indices[i]
            b = rec_indices[j]
            sims.append(similarity[a, b])

    if not sims:
        return 0.0

    return float(np.mean([1.0 - s for s in sims]))


def evaluate_recommender(
    recommender: ContentRecommender,
    k: int = 10,
    n_queries: int = 200,
    seed: int = 42,
) -> EvalResult:
    """
    Offline evaluation using a proxy relevance definition:
      - A recommended title is considered "relevant" if it shares the same major_genre
        as the query title.

    Metrics:
      - precision@k: avg (relevant_count / k)
      - genre_hit_rate@k: avg (at least 1 relevant in top-k)
      - avg_intra_list_diversity: avg pairwise diversity among recommended items
      - catalog_coverage: fraction of catalog that appears in any top-k list
    """
    df = recommender.df
    rng = np.random.default_rng(seed)

    # Sample query indices
    all_indices = np.arange(len(df))
    n = min(n_queries, len(df))
    query_indices = rng.choice(all_indices, size=n, replace=False)

    precisions = []
    hit_rates = []
    diversities = []
    recommended_union = set()

    for qi in query_indices:
        query_title = df.loc[qi, "title"]
        query_genre = df.loc[qi, "major_genre"]

        rec_idx = recommender.recommend_indices(query_title, k=k)
        recommended_union.update(rec_idx)

        rec_genres = df.loc[rec_idx, "major_genre"].tolist()
        relevant = [g == query_genre for g in rec_genres]

        precision = sum(relevant) / float(k)
        hit_rate = 1.0 if any(relevant) else 0.0

        precisions.append(precision)
        hit_rates.append(hit_rate)
        diversities.append(_intra_list_diversity(recommender.similarity, rec_idx))

    precision_at_k = float(np.mean(precisions)) if precisions else 0.0
    genre_hit_rate_at_k = float(np.mean(hit_rates)) if hit_rates else 0.0
    avg_diversity = float(np.mean(diversities)) if diversities else 0.0

    catalog_coverage = len(recommended_union) / float(len(df)) if len(df) else 0.0

    return EvalResult(
        k=k,
        n_queries=n,
        precision_at_k=precision_at_k,
        genre_hit_rate_at_k=genre_hit_rate_at_k,
        avg_intra_list_diversity=avg_diversity,
        catalog_coverage=catalog_coverage,
    )


def to_dict(result: EvalResult) -> Dict:
    return {
        "k": result.k,
        "n_queries": result.n_queries,
        "precision_at_k": result.precision_at_k,
        "genre_hit_rate_at_k": result.genre_hit_rate_at_k,
        "avg_intra_list_diversity": result.avg_intra_list_diversity,
        "catalog_coverage": result.catalog_coverage,
    }
