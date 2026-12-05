# E-Learning Islam Anak TK

**Bahasa:** [English](README.md) | **Bahasa Indonesia**

<p align="center">
  <img src="assets/mascots/hero-kids.jpg" width="200" alt="Ilustrasi maskot Ahmad dan Aisyah">
</p>

Aplikasi web statis untuk mengenalkan dasar ibadah dan akhlak Islam kepada anak usia PAUD/TK (4 sampai 6 tahun). Seluruh kode ditulis murni menggunakan HTML, CSS, dan JavaScript tanpa *backend* maupun proses *build*, sehingga bisa langsung dijalankan di GitHub Pages atau dibuka langsung lewat file `index.html` di komputer lokal.

**Demo Langsung:** [https://mralligator.github.io/elearning/](https://mralligator.github.io/elearning/)

## Materi dan Permainan

Setiap topik memiliki dua tahap: **Kenali Dulu** (kartu cerita bergambar dengan suara narasi) dan **Ayo Bermain** (permainan interaktif yang mendukung ketukan jari maupun geser kartu di layar sentuh dan mouse).

| Topik | Isi Materi | Mekanisme Permainan |
| :--- | :--- | :--- |
| **Sholat & Rakaat** | 5 waktu sholat wajib (Subuh, Dzuhur, Ashar, Maghrib, Isya) | Mencocokkan kartu waktu sholat ke kotak jumlah rakaat (`2`, `3`, atau `4` rakaat) dengan bantuan titik hitung visual |
| **Urutan Sholat** | 11 gerakan sholat dari Membaca Niat hingga Salam | Menyusun urutan gerakan secara bertahap dari 4 pilihan kartu di setiap langkah |
| **Urutan Wudhu** | 8 langkah berwudhu tertib dari mencuci tangan hingga membasuh kaki | Menyusun langkah wudhu secara berurutan dengan panduan langkah sebelumnya |
| **Akhlak Baik** | 8 cerita perilaku sehari-hari (4 akhlak terpuji dan 4 perilaku yang dihindari) | Memilah kartu cerita ke kantong *Akhlak Terpuji* atau *Tidak Baik* disertai penjelasan singkat |

Progres belajar disimpan dalam bentuk perolehan bintang (`0` sampai `3` bintang per topik, total `12` bintang) di `localStorage` browser pengguna.

## Menjalankan Proyek

### 1. Di Komputer Lokal
Klik dua kali file `index.html` untuk membukanya di browser, atau jalankan lewat server lokal seperti Laragon (`http://localhost/elearning/`).

### 2. Publikasi ke GitHub Pages (`github.io`)
1. Unggah (*push*) seluruh isi repositori ini ke cabang utama (`main`).
2. Buka halaman repositori di GitHub, lalu masuk ke menu **Settings > Pages**.
3. Pada bagian **Build and deployment**, pilih **Deploy from a branch**, pilih branch **`main`** dan folder **`/ (root)`**, lalu klik **Save**.
4. Tunggu sekitar satu menit hingga halaman aktif di `https://<username>.github.io/elearning/`.

## Struktur Direktori

```text
elearning/
├── index.html          # Kerangka utama aplikasi (Single-Page)
├── css/
│   └── style.css       # Tata letak responsif dan gaya komponen
├── js/
│   ├── data.js         # Daftar materi, teks penjelasan, dan kunci jawaban 4 topik
│   └── app.js          # Navigasi halaman, logika permainan, pemutar suara, dan penyimpanan bintang
└── assets/
    ├── audio/          # 82 klip narasi suara Bahasa Indonesia (.mp3)
    ├── mascots/        # Ilustrasi maskot Ahmad dan Aisyah
    ├── rakaat/         # Ilustrasi suasana 5 waktu sholat
    ├── sholat/         # Ilustrasi 10 pose gerakan sholat
    ├── wudhu/          # Ilustrasi 8 langkah berwudhu
    └── akhlak/         # Ilustrasi 8 adegan perilaku sehari-hari
```

## Kustomisasi Suara dan Materi

- **Mengganti rekaman suara:** Rekam suara baru dalam format `.mp3`, lalu timpa file di dalam folder `assets/audio/` dengan nama yang sama:
  - Kartu belajar: `learn-<topik>-<id>.mp3` (contoh: `learn-sholat-niat.mp3`)
  - Pertanyaan bermain: `play-<topik>-<id>.mp3` (contoh: `play-rakaat-subuh.mp3`)
  - Umpan balik jawaban benar: `fb-<topik>-<id>.mp3` (contoh: `fb-wudhu-berkumur.mp3`)
  - Suara umum: `intro-sholat.mp3`, `intro-wudhu.mp3`, `retry.mp3`, `win-1.mp3`, `win-2.mp3`, `win-3.mp3`, dan `win-wudhu.mp3`.
  Jika ada file `.mp3` yang belum tersedia saat materi baru ditambahkan, aplikasi otomatis beralih memakai `Web Speech API` (`id-ID`) bawaan browser.
- **Mengubah teks materi:** Edit judul atau kalimat penjelasan langsung di dalam `js/data.js` tanpa perlu menjalankan ulang proses kompilasi apa pun.
