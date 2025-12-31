import json
from pathlib import Path

import pandas as pd


def main() -> None:
    path = Path("data/movies.json")
    raw = json.loads(path.read_text(encoding="utf-8"))

    df = pd.DataFrame(raw)

    print("\n=== Rows / Columns ===")
    print(df.shape)

    print("\n=== Column names ===")
    print(list(df.columns))

    print("\n=== Sample rows (first 3) ===")
    print(df.head(3).to_string(index=False))


if __name__ == "__main__":
    main()
