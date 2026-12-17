# Titik Penalti

Menghitung banyaknya kemungkinan urutan penendang pada adu penalti dari sejumlah kecil pemain, dengan skala jumlah pemain bersumber dari FIFA/Football Players Stats Dataset.

Topik 87 · Analisis Kompleksitas Algoritma · Faktorial iteratif dan rekursif

## Struktur proyek

| Lokasi | Fungsi |
| --- | --- |
| `app.py` | Menjalankan server Flask |
| `backend/__init__.py` | Mengatur Flask dan penyajian frontend |
| `backend/api.py` | Menangani permintaan HTTP dan validasi input |
| `backend/algorithms.py` dan `backend/benchmark.py` | Menghitung faktorial dan mengukur waktu eksekusi |
| `backend/prepare.py` dan `backend/paths.py` | Mengolah CSV dari `backend/data/` dan menentukan lokasi berkas |
| `frontend/index.html` dan `frontend/css/` | Menentukan struktur halaman dan tampilan |
| `frontend/js/ui.js` | Mengelola formulir, permintaan API, grafik, dan tabel |
| `frontend/js/engine.js` | Menghitung faktorial untuk pratinjau statis |
| `frontend/assets/` dan `frontend/vendor/` | Menyimpan gambar, font, dan Chart.js |
| `frontend/data/players.json` | Menyediakan data hasil penyaringan untuk kedua mode |
| `tests/`, `docs/`, `licenses/` | Pengujian, konteks proyek, dan lisensi pihak ketiga |

## Menjalankan di Windows

Ekstrak ZIP dan buka folder yang berisi app.py. Pasang Python 3.10 atau lebih baru dengan Python Launcher. Klik dua kali Jalankan.bat. Instalasi pertama membutuhkan internet untuk Flask. Biarkan terminal terbuka. Tekan Ctrl+C untuk berhenti.

Jika memakai PowerShell, jalankan perintah ini dari folder yang sama.

    py -m venv .venv
    .\.venv\Scripts\python.exe -m pip install -r requirements.txt
    .\.venv\Scripts\python.exe app.py

Buka http://127.0.0.1:5000/ dan pastikan bagian Analisis menampilkan Python (Flask). Membuka HTML secara langsung melalui file lokal tidak menjalankan server.

## Linux dan macOS

    python3 -m venv .venv
    .venv/bin/python -m pip install -r requirements.txt
    .venv/bin/python app.py

## Demonstrasi

1. Pilih klub. Buka Dataset FIFA 23 untuk memeriksa daftar pemain, nomor ID dan metode seleksi.
2. Tentukan jumlah penendang. Pilih Iteratif, Rekursif atau Keduanya. Jalankan simulasi. Untuk n = 5, tiap metode menghasilkan 120 dan melakukan 4 perkalian.
3. Analisis selalu menguji kedua metode pada n = 1 sampai 10. Titik besar dan baris berwarna menandai n yang dipilih. Dalam mode tunggal, pengukuran individual terpisah dari perbandingan sehingga waktunya dapat berbeda. Dalam mode Keduanya, hasil memakai baris yang sama dengan tabel dan grafik.
4. Tekan Uji ulang untuk mengukur lagi. Durasi merupakan median 15 putaran setelah pemanasan. Setiap putaran di Python berisi 1.000 pemanggilan per metode dengan urutan metode bergantian. Waktu per panggilan dalam ms = durasi dalam ns dibagi 1.000.000.000. Pengukuran mencakup biaya loop, tanpa pembacaan berkas, pengiriman data maupun rendering.
5. Gunakan Python untuk laporan. Pratinjau statis terpisah menjalankan JavaScript di browser dengan performance.now(), sehingga hasil waktunya tidak dapat digabungkan dengan eksperimen Flask.

## Data dan reproduksi

Sumber [BryanB, FIFA23 OFFICIAL DATASET, versi 35](https://www.kaggle.com/datasets/bryanb/fifa-player-stats-database), lisensi CC0. Berkas backend/data/FIFA23_official_data.csv disertakan utuh. SHA-256 e3204982c823e1626528386eede38916040e29121095d96feee454addf1cdf40.

prepare.py membaca 17.660 baris, membatasi sembilan klub untuk demonstrasi, menyaring Position, prefiks edisi dalam Name dan penanda /23_ pada Photo. Tidak ada unduhan foto. SUB, RES, GK dan posisi kosong dikeluarkan. ID unik menentukan kandidat. Overall menurun lalu ID menaik menentukan urutan pemilihan yang konsisten, tanpa memprediksi keberhasilan penalti. Kit Number dipakai pada ilustrasi. Setiap klub menyisakan 10 pemain inti nonkiper. Ini batas simulasi dalam sampel tersebut, bukan aturan adu penalti. Dari folder utama, jalankan `python -m backend.prepare` untuk membuat ulang `frontend/data/players.json` dari CSV. Mulai ulang Flask agar data baru dimuat.

## API dan pengujian

Flask menyajikan halaman dan API melalui satu server. Saat browser meminta `/js/engine.js`, Flask mengirim penanda agar antarmuka memakai Python. Untuk pratinjau JavaScript saja, jalankan `python -m http.server 8000 --bind 127.0.0.1 --directory frontend` dan buka http://127.0.0.1:8000/.

- `GET /api/dataset/info` mengembalikan daftar klub dan pemain.
- `POST /api/factorial` menghitung satu nilai n dengan metode pilihan.
- `POST /api/benchmark` mengukur kedua metode dari 1 hingga jumlah pemain yang tersedia.

Contoh isi permintaan POST untuk kedua endpoint

```json
{"club":"Paris Saint-Germain","n":5,"method":"both"}
```

Pilihan metode lainnya adalah `iterative` dan `recursive`. Respons memuat sampel mentah dan median.

Jalankan `python -m unittest discover -s tests -v` dari folder utama dengan Python lingkungan virtual. Di Windows, gunakan `.\.venv\Scripts\python.exe` sebagai pengganti `python`.

Chart.js 4.4.9, Anton dan DM Sans disertakan beserta lisensinya. Ilustrasi header dibuat untuk proyek ini. Lambang klub berupa singkatan ilustratif.
