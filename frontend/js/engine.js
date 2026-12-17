// The hosted preview times JavaScript. Flask replaces this file with a flag.
function iterative(n) {
  let acc = 1;
  for (let i = 2; i <= n; i++) acc *= i;
  return acc;
}
function recursive(n) {
  return n <= 1 ? 1 : n * recursive(n - 1);
}
function browserMeasure(n, method = "both") {
  const alg = { iterative, recursive },
    keys = method === "both" ? Object.keys(alg) : [method];
  const value = alg[keys[0]](n),
    samples = {},
    times = {},
    calls = {};
  for (const k of keys) {
    if (alg[k](n) !== value) throw Error("Hasil kedua algoritma berbeda.");
    samples[k] = [];
    calls[k] = k === "iterative" ? 1 : n;
    for (let i = 0; i < 200; i++) alg[k](n);
  }
  // Adapt the batch to low-resolution browser clocks.
  let repeat = 100000;
  for (let r = 0; r < 15; r++) {
    for (const k of keys) {
      const fn = alg[k];
      let elapsed = 0;
      for (let tries = 0; tries < 5 && elapsed === 0; tries++) {
        let sum = 0;
        const start = performance.now();
        for (let i = 0; i < repeat; i++) sum += fn(n);
        elapsed = performance.now() - start;
        if (sum !== value * repeat)
          throw Error("Hasil pengujian tidak konsisten.");
        if (!elapsed) repeat *= 2;
      }
      if (!elapsed)
        throw Error(
          "Resolusi waktu browser terlalu rendah. Gunakan versi Flask.",
        );
      samples[k].push(elapsed / repeat);
    }
    keys.reverse();
  }
  for (const k of keys) times[k] = [...samples[k]].sort((a, b) => a - b)[7];
  return { n, value, times, samples, calls, steps: n - 1 };
}
