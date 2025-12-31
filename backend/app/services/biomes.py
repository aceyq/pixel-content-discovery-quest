from __future__ import annotations

from dataclasses import dataclass

import pandas as pd
from sklearn.cluster import KMeans
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer


@dataclass
class BiomeResult:
    df: pd.DataFrame
    k: int


def build_biome_pipeline(k: int) -> Pipeline:
    """
    A simple, explainable clustering pipeline:
      - impute missing numeric values
      - scale numeric features
      - one-hot encode categorical features
      - KMeans clustering
    """
    numeric_features = ["imdb_rating", "runtime_min", "year", "rotten_tomatoes_rating"]
    categorical_features = ["major_genre", "mpaa_rating"]

    numeric_transformer = Pipeline(
        steps=[
            # Fill missing numeric values with the median (robust baseline).
            ("imputer", SimpleImputer(strategy="median")),
            # Scale so distance-based KMeans isn't dominated by runtime/year magnitude.
            ("scaler", StandardScaler()),
        ]
    )

    categorical_transformer = Pipeline(
        steps=[
            # Fill missing categories with a placeholder token.
            ("imputer", SimpleImputer(strategy="most_frequent")),
            # Turn categories into numbers.
            ("onehot", OneHotEncoder(handle_unknown="ignore")),
        ]
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("num", numeric_transformer, numeric_features),
            ("cat", categorical_transformer, categorical_features),
        ],
        remainder="drop",
    )

    model = KMeans(n_clusters=k, random_state=42, n_init="auto")

    return Pipeline(
        steps=[
            ("preprocess", preprocessor),
            ("cluster", model),
        ]
    )


def assign_biomes(clean_df: pd.DataFrame, k: int = 8) -> BiomeResult:
    """
    Fit clustering and assign a biome_id to each row.
    """
    pipeline = build_biome_pipeline(k)

    # Fit + predict biome labels
    biome_ids = pipeline.fit_predict(clean_df)

    out = clean_df.copy()
    out["biome_id"] = biome_ids.astype(int)

    return BiomeResult(df=out, k=k)
