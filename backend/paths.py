from pathlib import Path

BACKEND = Path(__file__).resolve().parent
FRONTEND = BACKEND.parent / "frontend"
SOURCE_CSV = BACKEND / "data" / "FIFA23_official_data.csv"
ROSTER = FRONTEND / "data" / "players.json"
