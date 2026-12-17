from statistics import median
from time import perf_counter_ns

from .algorithms import iterative, recursive

FUNCTIONS = {"iterative": iterative, "recursive": recursive}
ROUNDS, REPEATS = 15, 1000


def measure(n, method="both"):
    keys = list(FUNCTIONS) if method == "both" else [method]
    values = [FUNCTIONS[k](n) for k in keys]
    if len(set(values)) != 1:
        raise ArithmeticError("Hasil kedua algoritma berbeda.")
    samples = {k: [] for k in keys}
    times = {}
    for key in keys:
        for _ in range(100):
            FUNCTIONS[key](n)
    for cycle in range(ROUNDS):
        for key in keys:
            fn = FUNCTIONS[key]
            start = perf_counter_ns()
            for _ in range(REPEATS):
                fn(n)
            elapsed = perf_counter_ns() - start
            samples[key].append(elapsed / (REPEATS * 1_000_000))
        keys.reverse()
    for key in keys:
        times[key] = median(samples[key])
    return dict(
        n=n,
        value=values[0],
        times=times,
        samples=samples,
        steps=max(0, n - 1),
        calls={k: n if k == "recursive" else 1 for k in keys},
    )
