from __future__ import annotations

from typing import Dict, List, Tuple

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def _safe_float(x):
    try:
        if pd.isna(x):
            return None
        return float(x)
    except Exception:
        return None


class ContentRecommender:
    """
    Explainable content-based recommender using TF-IDF + cosine similarity.
    Also exposes internal similarity for evaluation.
    """

    def __init__(self, df: pd.DataFrame):
        self.df = df.reset_index(drop=True)

        # Rich but still explainable text features
        self.df["text_features"] = (
            self.df["major_genre"].astype(str)
            + " "
            + self.df["mpaa_rating"].astype(str)
            + " year_" + self.df["year"].astype(str)
        )

        self.vectorizer = TfidfVectorizer(
            stop_words="english",
            ngram_range=(1, 2),
            min_df=2,
        )

        self.tfidf_matrix = self.vectorizer.fit_transform(self.df["text_features"])
        self.similarity = cosine_similarity(self.tfidf_matrix)

        self.title_to_idx = {t: i for i, t in enumerate(self.df["title"].tolist())}

    def _npc_reason(self, base_row: pd.Series, rec_row: pd.Series) -> str:
        reasons: List[str] = []

        if base_row["major_genre"] == rec_row["major_genre"]:
            reasons.append(f"same genre ({rec_row['major_genre']})")

        if base_row["mpaa_rating"] == rec_row["mpaa_rating"]:
            reasons.append(f"same rating ({rec_row['mpaa_rating']})")

        base_year = _safe_float(base_row["year"])
        rec_year = _safe_float(rec_row["year"])
        if base_year is not None and rec_year is not None and abs(base_year - rec_year) <= 10:
            reasons.append(f"similar era ({int(rec_year)})")

        base_rt = _safe_float(base_row["runtime_min"])
        rec_rt = _safe_float(rec_row["runtime_min"])
        if base_rt is not None and rec_rt is not None and abs(base_rt - rec_rt) <= 20:
            reasons.append(f"similar length (~{int(rec_rt)} min)")

        base_imdb = _safe_float(base_row["imdb_rating"])
        rec_imdb = _safe_float(rec_row["imdb_rating"])
        if base_imdb is not None and rec_imdb is not None and abs(base_imdb - rec_imdb) <= 0.5:
            reasons.append(f"similar IMDb score ({rec_imdb:.1f})")

        if not reasons:
            return "because it has a similar metadata profile"

        return "because it has " + ", ".join(reasons[:3])

    def recommend_indices(self, title: str, k: int = 5) -> List[int]:
        """
        Return indices of the top-k recommended items, excluding the input title
        and de-duplicating by title string.
        """
        if title not in self.title_to_idx:
            raise ValueError(f"Title '{title}' not found")

        idx = self.title_to_idx[title]

        scores: List[Tuple[int, float]] = list(enumerate(self.similarity[idx]))
        scores = sorted(scores, key=lambda x: x[1], reverse=True)

        picked: List[int] = []
        seen_titles = {title}  # exclude the seed title by string

        for i, _score in scores:
            rec_title = self.df.loc[i, "title"]

            # Skip the seed itself OR any duplicates of it
            if rec_title in seen_titles:
                continue

            seen_titles.add(rec_title)
            picked.append(i)

            if len(picked) >= k:
                break

        return picked

    def recommend(self, title: str, k: int = 5) -> Dict:
        """
        Recommend k similar titles given an input title, excluding the input title.
        """
        if title not in self.title_to_idx:
            raise ValueError(f"Title '{title}' not found")

        idx = self.title_to_idx[title]
        base_row = self.df.loc[idx]

        rec_indices = self.recommend_indices(title=title, k=k)

        recommendations = []
        explanations = []

        for i in rec_indices:
            rec_row = self.df.loc[i]
            rec_title = rec_row["title"]

            # similarity score against the seed
            score = float(self.similarity[idx, i])

            recommendations.append(rec_title)
            explanations.append(
                {
                    "title": rec_title,
                    "score": score,
                    "npc_says": self._npc_reason(base_row, rec_row),
                }
            )

        return {
            "input_title": title,
            "k": k,
            "recommendations": recommendations,
            "explanations": explanations,
        }

