from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import pandas as pd


def _to_snake_case(name: str) -> str:
    """
    Convert column names into something consistent.
    Example: 'IMDB Rating' -> 'imdb_rating'
    """
    return (
        name.strip()
        .lower()
        .replace("%", "pct")
        .replace("/", "_")
        .replace("-", "_")
        .replace(" ", "_")
    )


def load_movies_json(path: str = "data/movies.json") -> pd.DataFrame:
    """
    Load the vega-datasets movies.json into a DataFrame.
    """
    p = Path(path)
    raw: list[dict[str, Any]] = json.loads(p.read_text(encoding="utf-8"))
    df = pd.DataFrame(raw)

    # Normalize column names to snake_case so our code is stable.
    df = df.rename(columns={c: _to_snake_case(c) for c in df.columns})

    return df


def clean_movies(df: pd.DataFrame) -> pd.DataFrame:
    """
    Clean and standardize the movies dataset into a schema we can cluster on.

    Output columns (guaranteed):
      - title (str)
      - major_genre (str)
      - mpaa_rating (str)
      - runtime_min (float)
      - imdb_rating (float)
      - rotten_tomatoes_rating (float)
      - year (int)
    """
    # --- 1) Pick the columns we want if they exist ---
    # Different versions of the dataset sometimes have slightly different names,
    # so we use a "best-effort" approach with fallbacks.
    possible_title = ["title", "movie_title", "film"]
    possible_genre = ["major_genre", "genre"]
    possible_mpaa = ["mpaa_rating", "rating"]
    possible_runtime = ["running_time_min", "running_time", "runtime", "runtime_min"]
    possible_imdb = ["imdb_rating", "imdb"]
    possible_rt = ["rotten_tomatoes_rating", "rotten_tomatoes", "rt_rating"]
    possible_release_date = ["release_date", "release_date_us", "release"]

    def first_existing(cols: list[str]) -> str | None:
        for c in cols:
            if c in df.columns:
                return c
        return None

    c_title = first_existing(possible_title)
    c_genre = first_existing(possible_genre)
    c_mpaa = first_existing(possible_mpaa)
    c_runtime = first_existing(possible_runtime)
    c_imdb = first_existing(possible_imdb)
    c_rt = first_existing(possible_rt)
    c_release = first_existing(possible_release_date)

    if c_title is None:
        raise ValueError(f"Could not find a title column. Columns: {list(df.columns)}")

    # Create a working frame with columns that exist
    out = pd.DataFrame()
    out["title"] = df[c_title].astype(str)

    out["major_genre"] = df[c_genre].astype(str) if c_genre else "Unknown"
    out["mpaa_rating"] = df[c_mpaa].astype(str) if c_mpaa else "Unrated"

    # Runtime / ratings: coerce to numeric safely
    if c_runtime:
        out["runtime_min"] = pd.to_numeric(df[c_runtime], errors="coerce")
    else:
        out["runtime_min"] = pd.NA

    if c_imdb:
        out["imdb_rating"] = pd.to_numeric(df[c_imdb], errors="coerce")
    else:
        out["imdb_rating"] = pd.NA

    if c_rt:
        out["rotten_tomatoes_rating"] = pd.to_numeric(df[c_rt], errors="coerce")
    else:
        out["rotten_tomatoes_rating"] = pd.NA

    # --- 2) Extract year ---
    # Release date might be a string; we parse to datetime and pull year.
    if c_release:
        dt = pd.to_datetime(df[c_release], errors="coerce", infer_datetime_format=True)
        out["year"] = dt.dt.year

        # Fix 2-digit-year parsing issues (e.g., '8/25/39' -> 2039 instead of 1939)
        current_year = pd.Timestamp.now().year
        out.loc[out["year"] > current_year + 1, "year"] = out["year"] - 100
    else:
        out["year"] = pd.NA

    # --- 3) Basic cleanup rules ---
    # Drop rows missing title
    out = out.dropna(subset=["title"])

    # Replace "nan" strings / empties with defaults for categoricals
    out["major_genre"] = out["major_genre"].replace(["nan", "None", ""], "Unknown")
    out["mpaa_rating"] = out["mpaa_rating"].replace(["nan", "None", ""], "Unrated")

    # Drop rows where numeric essentials are missing (keep it simple for v1)
    # We require at least imdb_rating and runtime to make clusters meaningful.
    out = out.dropna(subset=["imdb_rating", "runtime_min"])

    # Year can be missing; fill with median year to keep rows
    if out["year"].isna().any():
        median_year = int(out["year"].dropna().median()) if out["year"].dropna().size else 2000
        out["year"] = out["year"].fillna(median_year)

    out["year"] = out["year"].astype(int)

    # Create a simple text field for explainable similarity
    # (used by the recommender later)
    out["text_features"] = (
        out["major_genre"].astype(str)
        + " "
        + out["mpaa_rating"].astype(str)
    )

    # Keep things tidy
    out = out.reset_index(drop=True)

    return out
