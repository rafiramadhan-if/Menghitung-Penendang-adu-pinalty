const $ = (id) => document.getElementById(id);
const paths = {
  database:
    "M3 5a9 3 0 1 0 18 0 9 3 0 1 0-18 0 M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0",
  reset: "M3 4v6h6 M3 10a9 9 0 1 1 .6 6",
  controls:
    "M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0m6 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0",
  down: "M6 9l6 6 6-6",
  play: "M6 4q0-2 2-1l13 8q1.5 1 0 2L8 21q-2 1-2-1z",
  graph: "M3 3v18h18M7 15l5-6 4 3 5-7",
  target:
    "M22 12a10 10 0 1 1-10-10M17 12a5 5 0 1 1-5-5M12 12l9-9M17 7V3l4-2v3h3l-3 3z",
  check: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7",
  book: "M12 6Q6 3 2 5v14q4-2 10 1 6-3 10-1V5q-4-2-10 1v14",
};
const icon = (k) =>
  `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="${k === "play" ? "currentColor" : "none"}" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
const styles = {
  "Paris Saint-Germain": ["#14213e", "#fff", "#e03946", "PSG"],
  "Manchester City": ["#83c6ee", "#122e55", "#fff", "MC"],
  "Real Madrid CF": ["#fdfdfd", "#202451", "#dfa635", "RM"],
  "FC Barcelona": ["#1c3586", "#fff", "#bb2344", "FCB"],
  "Manchester United": ["#cc2034", "#fff", "#161616", "MU"],
  "Liverpool": ["#b1192e", "#fff", "#f8cd80", "LIV"],
  "Arsenal": ["#ec263d", "#fff", "#fff", "ARS"],
  "FC Bayern München": ["#df2137", "#fff", "#fff", "FCB"],
  "Juventus": ["#17171b", "#fff", "#fff", "JUV"],
};
let clubs,
  db,
  chart,
  current,
  pending = false;
const team = () => db.clubs[$("club").value];
const limit = () => team().players.length;
const fmt = (x) => x.toLocaleString("id-ID");
const ms = (x) => x.toFixed(window.flaskEngine ? 7 : 8).replace(".", ",");
const uniform = (name) => styles[name];
function shirt(p, name) {
  const [base, ink, trim] = uniform(name);
  return `<div class="player" title="${p.position} · ID ${p.id}"><svg viewBox="0 0 84 75" role="img" aria-label="Nomor ${p.number}">
 <path d="M29 2Q42 8 55 2L71 8 83 28 68 36 64 29 65 72Q42 76 19 72L20 29 16 36 1 28 13 8Z" fill="${base}" stroke="#121821" stroke-opacity=".18"/>
 <path d="M20 25l4 13v34l-5-1zm44 0-4 13v34l5-1zM15 10l4 16-3 9-14-7z" opacity=".13"/>
 <path d="M3 25l14 7m50 0 14-7M29 3 15 9m40-6 14 6" stroke="${trim}" stroke-width="3"/>
 <path d="M30 3q12 15 24 0" fill="#141622" stroke="${ink}" stroke-width="2.5"/>
 <path d="M20 68q22 4 44 0" fill="none" stroke="${ink}" opacity=".2"/>
 <text x="42" y="23" fill="${ink}" text-anchor="middle" font-family="DM" font-size="7" font-weight="800" letter-spacing=".8">${uniform(name)[3]}</text>
 <text x="42" y="57" fill="${ink}" text-anchor="middle" font-family="Anton" font-size="34">${p.number}</text></svg>${p.name}</div>`;
}
function setCount(n) {
  $("count").value = n;
  $("slider").value = n;
  validate();
}
function validate() {
  const v = $("count").value,
    n = Number(v),
    max = limit();
  const valid = /^[1-9]\d*$/.test(v) && n <= max;
  $("error").textContent = valid
    ? ""
    : `Masukkan bilangan bulat dari 1 hingga ${max}.`;
  $("count").setAttribute("aria-invalid", !valid);
  $("run").disabled = !valid || pending;
  if (valid) $("slider").value = n;
  $("slider").style.setProperty(
    "--fill",
    (100 * ($("slider").value - 1)) / (max - 1) + "%",
  );
  $("minus").disabled = valid && n === 1;
  $("plus").disabled = valid && n === max;
  return valid;
}
function choose() {
  const [base, ink, trim, abbr] = uniform($("club").value);
  $("badge").innerHTML =
    `<svg viewBox="0 0 30 30" width="26"><circle cx="15" cy="15" r="14" fill="${base}" stroke="#aaa"/><circle cx="15" cy="15" r="11.5" fill="none" stroke="${trim}"/><text y="18" x="15" text-anchor="middle" font-size="9" font-weight="900" fill="${ink}">${abbr}</text></svg>`;
  $("slider").max = limit();
  $("maximum").textContent = limit() + " pemain";
  setCount(Math.min(+$("slider").value, limit()));
}
function render(row, club) {
  const { times, calls, n, steps, value } = row;
  const players = db.clubs[club].players.slice(0, n);
  const formula = Array.from({ length: n }, (_, i) => n - i).join(" × ");
  $("match").innerHTML =
    Object.keys(times).length === 2 ? icon("check") + "Hasil identik" : "";
  $("result").innerHTML =
    `<div class="score"><div><strong>${fmt(value)}</strong><small>kemungkinan urutan</small></div>
 <div class="formula">${n}! = ${formula}</div></div>
 <div class="line field"><span>${n} penendang</span><small>${club}</small></div>
 <div class="pitch" style="grid-template-columns:repeat(${Math.min(n, 5)},minmax(0,1fr))">${players.map((p) => shirt(p, club)).join("")}</div>
 <div class="runtimes">${["iterative", "recursive"]
   .filter((k) => k in times)
   .map(
     (k) =>
       `<div class="runtime ${k}"><strong>${k === "iterative" ? "Iteratif" : "Rekursif"}</strong><b>${ms(times[k])}</b> ms<small>${steps} perkalian · ${calls[k]} panggilan</small></div>`,
   )
   .join("")}</div>`;
}
async function api(path, body) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error);
  return result;
}
async function run(compareOnly = false) {
  if (pending || !validate()) return;
  const club = $("club").value,
    method = $("settings").elements.method.value,
    n = +$("count").value;
  const args = { club, n, method };
  pending = true;
  const controls = [...$("settings").elements, $("retry")];
  controls.forEach((el) => (el.disabled = true));
  $("run").textContent = "Mengukur waktu…";
  $("benchStatus").textContent = "Menguji kedua algoritma pada seluruh ukuran…";
  try {
    await new Promise((resolve) => setTimeout(resolve, 30));
    let rows = [],
      row;
    if (window.flaskEngine) {
      if (method !== "both") row = await api("/api/factorial", args);
      rows = await api("/api/benchmark", args);
    } else {
      if (method !== "both") row = browserMeasure(n, method);
      for (let i = 1; i <= limit(); i++) {
        rows.push(browserMeasure(i));
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }
    current = { club, n, rows, method };
    render(row || rows[n - 1], club);
    draw(rows, n);
    $("benchStatus").textContent =
      club +
      " · n = 1–" +
      rows.length +
      " · " +
      (window.flaskEngine ? "Python (Flask)" : "JavaScript (browser)");
    if (!compareOnly && innerWidth <= 890)
      document.querySelector(".output").scrollIntoView({ behavior: "smooth" });
  } catch (e) {
    $("error").textContent = e.message;
    $("benchStatus").textContent = "Pengukuran gagal. Coba lagi.";
    $("result").replaceChildren();
    $("match").replaceChildren();
    $("grid").replaceChildren();
    chart?.destroy();
  } finally {
    pending = false;
    controls.forEach((el) => (el.disabled = false));
    validate();
    $("run").innerHTML = icon("play") + "Jalankan simulasi";
  }
}
function draw(rows, n) {
  $("grid").innerHTML =
    `<table><thead><tr><th>Pemain (n)</th><th>Urutan (n!)</th><th>Iteratif (ms)</th><th>Rekursif (ms)</th><th>Perkalian iteratif</th><th>Perkalian rekursif</th></tr></thead>
 <tbody>${rows.map((r) => `<tr class="${r.n === n ? "active" : ""}"><td>${r.n}</td><td>${fmt(r.value)}</td><td>${ms(r.times.iterative)}</td><td>${ms(r.times.recursive)}</td><td>${r.steps}</td><td>${r.steps}</td></tr>`).join("")}</tbody></table>`;
  chart?.destroy();
  chart = new Chart($("chart"), {
    type: "line",
    data: {
      labels: rows.map((r) => r.n),
      datasets: ["iterative", "recursive"].map((key, i) => {
        const color = i ? "#4362e0" : "#238765";
        return {
          label: i ? "Rekursif" : "Iteratif",
          data: rows.map((r) => r.times[key]),
          borderColor: color,
          backgroundColor: color,
          borderWidth: 2.5,
          pointRadius: rows.map((r) => (r.n === n ? 6 : 3)),
          pointHoverRadius: 6,
        };
      }),
    },
    options: {
      maintainAspectRatio: false,
      animation: false,
      interaction: { intersect: false, mode: "index" },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (items) => "n = " + items[0].label,
            label: (item) => item.dataset.label + "  " + ms(item.raw) + " ms",
          },
        },
      },
      scales: {
        x: {
          title: { display: true, text: "Jumlah penendang (n)" },
          grid: { display: false },
        },
        y: {
          beginAtZero: true,
          title: { display: true, text: "Waktu eksekusi (ms)" },
          ticks: { maxTicksLimit: 6, callback: (v) => (v === 0 ? "0" : ms(v)) },
        },
      },
    },
  });
  const selected = rows[n - 1].times;
  const diff = selected.iterative - selected.recursive;
  $("measurement").textContent =
    `Pada n = ${n}, ${diff === 0 ? "median kedua metode sama" : (diff < 0 ? "iteratif" : "rekursif") + " mencatat median lebih rendah sebesar " + ms(Math.abs(diff)) + " ms"}. Setiap titik menunjukkan median 15 putaran. Selisih dapat berubah saat diuji ulang.`;
}
function tab(table) {
  $("grid").hidden = !table;
  $("plot").hidden = table;
  $("plotBtn").setAttribute("aria-pressed", !table);
  $("tableBtn").setAttribute("aria-pressed", table);
  if (!table) chart?.resize();
}
function showData() {
  const { total, players } = team();
  $("info").textContent =
    `Dari ${fmt(db.rows)} baris FIFA 23, ${total} tercatat untuk ${$("club").value}. Setelah ${total - players.length} baris disaring, tersisa ${limit()} pemain unik (N). Seluruhnya dapat diuji, sehingga batas masukan M = N = ${limit()}.`;
  $("roster").innerHTML =
    "<table><tr><th>Nama</th><th>ID</th><th>Posisi</th><th>Overall</th></tr>" +
    players
      .map(
        (p) =>
          `<tr><td>${p.name}</td><td>${p.id}</td><td>${p.position}</td><td>${p.rating}</td></tr>`,
      )
      .join("") +
    "</table>";
  $("dataset").showModal();
}
function reset() {
  $("settings").reset();
  $("club").selectedIndex = 0;
  choose();
  setCount(5);
  tab(false);
  run(true);
}
async function init() {
  const flask = window.flaskEngine;
  $("procedure").textContent = flask
    ? "Python menggunakan time.perf_counter_ns(). Setelah pemanasan, masing-masing metode dijalankan 1.000 kali per putaran. Urutan metode dibalik setiap putaran. Durasi dibagi 1.000 lalu dikonversi ke milidetik. Median diambil dari 15 putaran."
    : "Pratinjau ini mengukur JavaScript dengan performance.now() di browser. Setelah pemanasan, setiap putaran memakai sedikitnya 100.000 pemanggilan untuk mengatasi keterbatasan resolusi waktu. Pengukuran mencakup penjumlahan hasil. Urutan metode bergantian selama 15 putaran. Gunakan versi Flask untuk menguji Python.";
  db = await (
    await fetch(flask ? "/api/dataset/info" : "data/players.json")
  ).json();
  clubs = Object.keys(db.clubs);
  if (!clubs.length) throw Error("Tidak ada klub yang tersedia.");
  clubs.forEach((club) => $("club").add(new Option(club, club)));
  $("source").onclick = showData;
  $("close").onclick = () => $("dataset").close();
  $("club").onchange = choose;
  $("count").oninput = validate;
  $("slider").oninput = (e) => setCount(e.target.value);
  $("minus").onclick = () => setCount(Math.max(1, +$("slider").value - 1));
  $("plus").onclick = () => setCount(Math.min(limit(), +$("slider").value + 1));
  $("settings").onsubmit = (e) => {
    e.preventDefault();
    run();
  };
  $("resetForm").onclick = reset;
  $("retry").onclick = () => run(true);
  $("plotBtn").onclick = () => tab(false);
  $("tableBtn").onclick = () => tab(true);
  reset();
}
function nav() {
  const section =
    scrollY + innerHeight >= document.body.scrollHeight - 3
      ? "metode"
      : $("analisis").getBoundingClientRect().top < 160
        ? "analisis"
        : "simulasi";
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.classList.toggle("on", a.hash === "#" + section));
}
window.addEventListener("scroll", nav);
nav();
init().catch(
  (e) => ($("error").textContent = "Data gagal dimuat. " + e.message),
);
