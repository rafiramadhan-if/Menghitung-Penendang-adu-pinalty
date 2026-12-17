"""Transform the original FIFA 23 file into a small reproducible roster."""

import csv
import json
import re

from .paths import ROSTER, SOURCE_CSV

CLUBS = [
    "Paris Saint-Germain",
    "Manchester City",
    "Real Madrid CF",
    "FC Barcelona",
    "Manchester United",
    "Liverpool",
    "Arsenal",
    "FC Bayern München",
    "Juventus",
]


def prepare(rows):
    squads = {}
    for club in CLUBS:
        source = [r for r in rows if r["Club"] == club]
        players = {}
        for row in source:
            position = row["Position"].split(">")[-1].strip()
            if not position or position in ("SUB", "RES", "GK", "nan"):
                continue
            # Older editions can carry a season prefix even in the 23 file.
            if re.match(r"^\d+\s", row["Name"]) or "/23_" not in row["Photo"]:
                continue
            pid = row["ID"]
            if not pid.isdigit() or not row["Name"].strip():
                continue
            players.setdefault(
                pid,
                dict(
                    id=int(pid),
                    name=row["Name"].strip(),
                    number=int(float(row["Kit Number"])),
                    rating=int(row["Overall"]),
                    position=position,
                ),
            )
        if players:
            squads[club] = dict(
                total=len(source),
                players=sorted(players.values(), key=lambda p: (-p["rating"], p["id"])),
            )
    if not squads:
        raise ValueError("Tidak ada pemain yang sesuai. Periksa edisi dan kolom CSV.")
    return dict(rows=len(rows), clubs=squads)


if __name__ == "__main__":
    with open(SOURCE_CSV, encoding="utf-8-sig", newline="") as f:
        roster = prepare(list(csv.DictReader(f)))
    ROSTER.parent.mkdir(exist_ok=True)
    ROSTER.write_text(
        json.dumps(roster, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    for name, team in roster["clubs"].items():
        print(
            name,
            team["total"],
            len(team["players"]),
            [p["name"] for p in team["players"][:5]],
        )
