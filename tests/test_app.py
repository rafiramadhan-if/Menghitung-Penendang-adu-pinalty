import csv
import math
import unittest
from statistics import median

from backend.algorithms import iterative, recursive
from backend import create_app
from backend.paths import SOURCE_CSV
from backend.prepare import prepare

app = create_app()
app.testing = True
data = app.config["ROSTER"]


class PenaltyTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self.params = dict(club="Paris Saint-Germain", n=5)

    def test_factorials(self):
        for n in range(11):
            self.assertEqual(iterative(n), math.factorial(n))
            self.assertEqual(recursive(n), math.factorial(n))

    def test_data(self):
        with open(SOURCE_CSV, encoding="utf-8-sig", newline="") as f:
            rows = list(csv.DictReader(f))
        self.assertEqual(prepare(rows), data)
        self.assertEqual(
            prepare(rows * 2)["clubs"]["Liverpool"]["players"],
            data["clubs"]["Liverpool"]["players"],
        )
        for group in data["clubs"].values():
            self.assertEqual(len({p["id"] for p in group["players"]}), 10)
            self.assertEqual(len(group["players"]), 10)
        with self.assertRaises(ValueError):
            prepare([])

    def test_same_name(self):
        entry = dict(
            Club="Liverpool",
            Name="P",
            Position="ST",
            Photo="/23_a",
            Overall="80",
            ID="12",
        )
        entry["Kit Number"] = "8"
        players = prepare([entry, dict(entry, ID="13")])["clubs"]["Liverpool"][
            "players"
        ]
        self.assertEqual(len(players), 2)

    def test_web(self):
        for path in (
            "/",
            "/js/ui.js",
            "/css/style.css",
            "/vendor/chart.js",
            "/assets/images/banner.png",
            "/js/engine.js",
            "/assets/images/logo.svg",
            "/assets/fonts/dm.woff2",
            "/assets/fonts/anton.woff2",
            "/data/players.json",
        ):
            with self.client.get(path) as r:
                self.assertEqual(r.status_code, 200)
                if path == "/js/engine.js":
                    self.assertIn(b"window.flaskEngine=true", r.data)
        self.assertEqual(self.client.get("/api/dataset/info").json, data)

    def test_private_files(self):
        for path in (
            "/backend/api.py",
            "/backend/data/FIFA23_official_data.csv",
            "/app.py",
        ):
            self.assertEqual(self.client.get(path).status_code, 404)

    def test_methods(self):
        for method in ("iterative", "recursive", "both"):
            r = self.client.post(
                "/api/factorial", json=dict(self.params, method=method)
            ).json
            self.assertEqual(r["value"], 120)
            self.assertEqual(r["steps"], 4)
            self.assertEqual(
                set(r["times"]),
                {"iterative", "recursive"} if method == "both" else {method},
            )

    def test_reject(self):
        for path in ("/api/benchmark", "/api/factorial"):
            for n in (True, 0, -1, "", None, 2.5, "abc", 11):
                r = self.client.post(path, json=dict(self.params, n=n))
                self.assertEqual(r.status_code, 400)
            for args in (
                {},
                dict(self.params, method="bad"),
                dict(self.params, club="-"),
            ):
                self.assertEqual(self.client.post(path, json=args).status_code, 400)

    def test_benchmark(self):
        rows = self.client.post("/api/benchmark", json=self.params).json
        self.assertEqual(len(rows), 10)
        for i, row in enumerate(rows, 1):
            self.assertEqual(row["value"], math.factorial(i))
            self.assertEqual(row["calls"], {"iterative": 1, "recursive": i})
            for k in ("iterative", "recursive"):
                self.assertGreater(row["times"][k], 0)
                self.assertEqual(len(row["samples"][k]), 15)
                self.assertEqual(median(row["samples"][k]), row["times"][k])
