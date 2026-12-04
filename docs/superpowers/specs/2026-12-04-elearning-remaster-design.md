# Dokumen Rancangan: Remaster E-Learning Islam Anak TK

**Tanggal:** 2026-12-04  
**Status:** Menunggu Persetujuan Pengguna  
**Target Deploy:** GitHub Pages (`github.io`) & Lokal (file statis / Laragon)

---

## 1. Tujuan & Alasan Utama (Intent & Why)

Proyek **E-Learning Islam Anak TK** bertujuan mengenalkan dasar-dasar ibadah dan akhlak Islam kepada anak usia PAUD/TK (4–6 tahun) dengan cara bermain yang menyenangkan, visual, dan mudah dipahami.

Versi prototipe sebelumnya baru memiliki 2 permainan yang berjalan sebagian, 2 permainan masih berupa placeholder kosong, beberapa ilustrasi gerakan sholat terduplikasi, serta sistem geser kartu (*HTML5 Drag & Drop*) yang tidak berfungsi di layar sentuh HP/tablet. Versi **Remaster** ini merombak keseluruhan pengalaman menjadi satu aplikasi web edukasi yang utuh, mulus (*smooth*), ramah layar sentuh maupun PC, dilengkapi narasi suara serta ilustrasi orisinal yang seragam—namun tetap **100% statis (HTML, CSS, dan Vanilla JS)** agar langsung berjalan gratis di GitHub Pages (`github.io`) tanpa server atau database.

---

## 2. Target, Non-Target, dan Anti-Target

### Target Utama (Goals)
1. **Menuntaskan 4 Modul Materi Utama:**
   - **Sholat & Rakaat** (mengenal 5 waktu sholat wajib beserta jumlah rakaatnya).
   - **Urutan Gerakan Sholat** (mengenal dan menyusun 11 tata cara gerakan sholat).
   - **Urutan Wudhu** (mengenal dan menyusun 8 langkah berwudhu yang tertib).
   - **Akhlak Baik** (mengenal contoh perilaku terpuji dan membedakannya dari perilaku tidak baik).
2. **Alur "Kenali Dulu" lalu "Ayo Bermain":** Setiap modul memiliki mode belajar bergambar sebelum masuk ke kuis/permainan interaktif agar anak yang belum hafal materi bisa belajar terlebih dahulu.
3. **Interaksi Mulus di Semua Perangkat:** Mendukung **Ketuk untuk Pasang (*Tap-to-Place*)** sekaligus **Geser Sentuh/Mouse (*Pointer Drag & Drop*)** sehingga nyaman untuk jari kecil anak TK di HP/tablet maupun mouse di laptop/proyektor kelas.
4. **Suara Panduan Bahasa Indonesia & Efek Suara Ceria:** Membacakan nama gerakan, waktu sholat, dan umpan balik secara otomatis agar anak TK yang belum lancar membaca tetap bisa mengikuti permainan secara mandiri.
5. **Koleksi Bintang di Menu Utama:** Menyimpan capaian bintang (0–3 bintang per modul, total 12 bintang) secara otomatis di `localStorage` browser untuk memotivasi anak.
6. **Ilustrasi Baru yang Seragam & Ramah Anak:** Men-generate ulang seluruh aset gambar dengan gaya ilustrasi buku cerita anak yang konsisten dan lokal (tanpa ketergantungan link ikon luar).

### Bukan Cakupan Saat Ini (Non-Goals)
- Menambahkan topik ke-5 atau materi baru di luar keempat modul yang sudah ada (misalnya Huruf Hijaiyah, Doa Harian, atau Rukun Islam).
- Sistem login murid, penyimpanan skor ke database/cloud, atau halaman khusus laporan guru.
- Rekaman studio file MP3 per kalimat (narasi menggunakan fitur suara bawaan perangkat + efek suara sintetis ringan agar ukuran repositori tetap ramping).

### Anti-Target / Hal yang Harus Dihindari (Anti-Goals)
- **Wajib Build Tool:** Jangan memakai bundler/framework yang mengharuskan `npm run build` setiap kali pengguna mengedit teks atau mengunggah ke GitHub Pages.
- **Layar Sempit Penuh Kotak:** Jangan menampilkan puluhan kotak dropzone dan kartu sekaligus dalam satu layar panjang yang memaksa anak TK men-scroll sambil menahan geseran jari (masalah utama di `sholat-steps.html` versi lama).
- **Umpan Balik Kasar:** Jangan menampilkan pesan atau bunyi yang membuat anak kecil takut saat salah menjawab; koreksi harus ramah dan menyemangati untuk mencoba lagi.
- **Nama File Aset Rawan Error URL:** Jangan memakai spasi atau tanda petik pada nama file gambar (seperti `Ruku'.png` atau `Duduk Iftirasy.png`); wajib memakai huruf kecil `kebab-case`.

---

## 3. Batasan Teknis & Lingkungan (Constraints)

1. **Kompatibilitas GitHub Pages Sub-path & Lokal:**
   - Seluruh pemanggilan gambar, CSS, dan JS wajib memakai **path relatif** (`assets/...`, `css/...`, `js/...`) agar berjalan mulus di `https://<username>.github.io/elearning/`, di `http://localhost/elearning/`, maupun saat `index.html` dibuka langsung (`file://`).
   - Memakai tag `<script defer src="...">` standar dengan satu *namespace* bersih (`window.App`), **bukan** ES Modules (`type="module"`), agar tidak terkena blokir CORS ketika dibuka langsung dari klik dua kali `index.html` di komputer lokal.
2. **Mandiri Tanpa Library Eksternal Berat:**
   - Menghapus ketergantungan CDN SweetAlert2 dan ikon Flaticon eksternal. Modal kemenangan, animasi bintang/konfeti, dan ikon UI dibuat mandiri dengan HTML/CSS/SVG/JS lokal.
   - Font ramah anak (`Baloo 2` / `Nunito`) boleh dimuat dari Google Fonts dengan *fallback* font sistem bulat (`'Comic Sans MS', 'Trebuchet MS', system-ui, sans-serif`) sehingga aplikasi tetap berjalan penuh walau koneksi internet lambat/putus.
3. **Ukuran Sentuh & Responsivitas:**
   - Mendukung layar mulai lebar `360px` (HP Android/iPhone vertikal) hingga `1440px+` (laptop/proyektor).
   - Semua tombol interaktif dan kartu pilihan memiliki ukuran sentuh minimal `48x48px`.

---

## 4. Pendekatan Arsitektur (Approaches)

### Pendekatan 1 — Aplikasi Satu Halaman Mulus / *Single-Page Vanilla HTML/CSS/JS* *(Dipilih Pengguna)*
Seluruh layar (Menu Utama, Layar Belajar, dan 4 Layar Permainan) dirender secara dinamis di dalam satu `index.html`, sedangkan kode dipisah rapi ke dalam folder `css/` dan `js/`. Navigasi disinkronkan dengan *URL hash* (`#menu`, `#rakaat`, `#sholat`, `#wudhu`, `#akhlak`) sehingga tombol *Back* bawaan HP/browser tetap bekerja alami.
- **Keuntungan:** Transisi antar halaman sangat halus tanpa kedip muat ulang layar, status audio/suara tidak terputus, dan tidak ada duplikasi kerangka HTML di banyak file.
- **Konsekuensi:** File `.html` terpisah warisan versi lama dihapus dan digantikan oleh pengatur tampilan (*view manager*) di JavaScript.

### Pendekatan 2 — Multi-Halaman HTML Terpisah dengan CSS/JS Bersama *(Tidak Dipilih)*
Mempertahankan 5 file `.html` terpisah (`index.html`, `sholat-rakaat.html`, `sholat-steps.html`, `wudhu.html`, `akhlak.html`) yang memanggil CSS dan JS bersama.
- **Alasan tidak dipilih:** Menimbulkan jeda muat ulang layar setiap berpindah menu dan mengharuskan pemeliharaan elemen HTML berulang di lima file berbeda.

---

## 5. Rincian Desain Sistem & Materi

### A. Keputusan yang Sudah Ditetapkan Pengguna
1. Arsitektur murni HTML, CSS, dan JS statis untuk GitHub Pages (`github.io`).
2. Menggunakan **Pendekatan 1 (Single-Page Application murni)** di satu pintu `index.html`.
3. Menyempurnakan **4 modul yang sudah ada**: Sholat & Rakaat, Urutan Sholat, Urutan Wudhu, dan Akhlak Baik.
4. Menyediakan **Mode "Kenali Dulu" (Belajar)** sebelum bermain, **Suara Panduan + Efek Suara**, dan **Koleksi Bintang** di Menu Utama.
5. Men-generate ulang seluruh aset ilustrasi agar konsisten, rapi, dan berkualitas lebih baik.

### B. Keputusan Perancang (Usulan Detail / *Designer's Calls*)

#### 1. Struktur File Proyek Baru & Pembersihan Repo
File sisa rombakan lama (`index copy.html`, `elearning-islam-tk.zip`, `sholat-rakaat.html`, `sholat-steps.html`, `wudhu.html`, `akhlak.html`, `js/sholat-rakaat.js`, serta file gambar lama di `assets/sholat/` yang bernama spasi/petik) akan dibersihkan dan diganti dengan struktur berikut:
```text
elearning/
├── index.html          # Satu-satunya halaman aplikasi utama (SPA shell)
├── css/
│   └── style.css       # Desain visual, layout responsif, & animasi halus
├── js/
│   ├── data.js         # Seluruh konten materi, teks narasi, & daftar gambar 4 modul
│   ├── audio.js        # Mesin suara: Web Speech API (id-ID) + Web Audio API SFX + tombol Mute
│   ├── storage.js      # Penyimpanan bintang & pengaturan suara di localStorage
│   ├── interaction.js  # Mesin gabungan Pointer Drag & Drop + Tap-to-Place ramah layar sentuh
│   └── app.js          # Navigasi hash, layar Menu, Mode Kenali Dulu, 4 Mode Bermain, & Modal Menang
└── assets/
    ├── mascots/        # Ilustrasi karakter maskot untuk header & layar menang
    ├── rakaat/         # 5 ilustrasi waktu sholat
    ├── sholat/         # 10 ilustrasi gerakan sholat unik (untuk 11 urutan)
    ├── wudhu/          # 8 ilustrasi langkah wudhu
    └── akhlak/         # 8 ilustrasi adegan akhlak baik & kurang baik
```

#### 2. Karakter Maskot & Gaya Ilustrasi Baru
- **Gaya Visual:** Ilustrasi 2D buku cerita anak modern (*soft storybook illustration*), garis bersih membulat, warna pastel cerah yang hangat, ekspresi wajah ramah dan ceria, komposisi karakter jelas di tengah dengan latar lembut seragam agar menyatu rapi di dalam kartu.
- **Karakter Konsisten:** Sepasang anak TK Muslim Indonesia—**Ahmad** (anak laki-laki berpeci putih & baju koko pastel hijau mint/biru muda) dan **Aisyah** (anak perempuan berhijab pastel merah muda/ungu lembut).
  - Ahmad menjadi peraga konsisten untuk rangkaian gerakan **Urutan Sholat** dan **Urutan Wudhu** supaya anak mudah mengenali kesinambungan posisi tubuh dari awal sampai akhir.
  - Ahmad dan Aisyah tampil bersama pada banner utama, layar apresiasi bintang, serta bergantian pada adegan **Akhlak Baik**.

#### 3. Alur Pengguna & Pengalaman Tiap Modul
1. **Menu Utama (`#menu`):**
   - Header ceria bersama maskot, tombol nyala/mati suara (`🔊 / 🔇`), indikator total bintang terkumpul (`⭐ X / 12`), dan tombol kecil reset progres (dengan konfirmasi sederhana agar tidak tertekan tak sengaja).
   - 4 Kartu Modul besar bergambar dengan tampilan bintang capaian (`0–3 ⭐`) di tiap kartu.
   - Saat kartu modul dipilih, muncul pilihan jelas: **"📖 Kenali Dulu"** (disarankan untuk pertama kali) atau **"🎮 Ayo Bermain"** (atau tombol langsung lanjut dari halaman terakhir "Kenali Dulu" ke "Ayo Bermain").
2. **Mode "Kenali Dulu" (Kartu Belajar Interaktif):**
   - Menampilkan materi satu per satu seperti kartu cerita bergambar besar (*flashcard carousel*) dengan nomor langkah, judul besar, penjelasan 1 kalimat sederhana untuk anak TK, tombol **"🔊 Dengarkan"** (otomatis berbunyi saat kartu dibuka bila suara aktif), serta tombol **Sebelumnya / Selanjutnya**.
   - Di kartu terakhir muncul tombol besar **"🎮 Yuk Coba Bermain!"**.
3. **Mode "Ayo Bermain" untuk 4 Modul:**
   - **Modul 1 — Sholat & Rakaat (5 Soal Pencocokan):**
     - Materi: Subuh (`2`), Dzuhur (`4`), Ashar (`4`), Maghrib (`3`), Isya (`4`).
     - Tampilan ramah layar kecil: Kartu waktu sholat ditampilkan bergiliran atau dalam barisan kartu ringkas, dipasangkan ke 3 kotak tujuan besar (`2 Rakaat`, `3 Rakaat`, `4 Rakaat`) yang masing-masing dilengkapi titik/jari hitung visual agar anak TK yang baru belajar angka mudah mengenali jumlahnya. Bisa digeser (*drag*) maupun diketuk kartu lalu ketuk kotaknya (*tap-to-place*).
   - **Modul 2 — Urutan Gerakan Sholat (11 Langkah Berurutan):**
     - Materi 11 urutan:
       1. Membaca Niat (`01-niat.png` — berdiri tegak menghadap kiblat, tangan di samping)
       2. Takbiratul Ihram (`02-takbir.png` — mengangkat kedua tangan sejajar telinga)
       3. Berdiri & Membaca Al-Fatihah (`03-bersedekap.png` — tangan bersedekap di dada/perut)
       4. Rukuk (`04-rukuk.png` — membungkuk punggung rata, tangan memegang lutut)
       5. I'tidal (`05-itidal.png` — bangkit berdiri tegak kembali setelah rukuk, berbeda jelas dari gambar Takbir)
       6. Sujud Pertama (`06-sujud.png` — dahi, hidung, telapak tangan, lutut, ujung kaki menempel sajadah)
       7. Duduk di Antara Dua Sujud (`07-duduk-iftirasy.png` — duduk iftirasy tegak, tangan di atas paha)
       8. Sujud Kedua (`06-sujud.png` — menggunakan ilustrasi sujud yang sama namun berlabel konteks urutan ke-8)
       9. Tasyahud Awal (`08-tasyahud-awal.png` — duduk iftirasy dengan telunjuk kanan mengacung saat tahiyat awal)
       10. Tasyahud Akhir (`09-tasyahud-akhir.png` — duduk tawarruk miring bertumpu di kiri dengan telunjuk kanan mengacung, berbeda jelas dari Tasyahud Awal)
       11. Mengucap Salam (`10-salam.png` — duduk menolehkan wajah ke kanan sambil tersenyum)
     - **Mekanisme Permainan Ramah HP ("Susun Bertahap"):**
       - Bagian atas menampilkan pita progres urutan (`1` s/d `11`) yang bergeser otomatis mengikuti langkah aktif, dengan satu **Kotak Target Besar (`Urutan ke-X`)** di tengah layar.
       - Bagian bawah menampilkan **4 kartu pilihan acak** (1 kartu gerakan yang tepat untuk langkah ke-X + 3 kartu pengecoh dari gerakan lain, tanpa duplikasi kartu `"Sujud"` di pilihan yang sama).
       - Anak cukup **mengetuk** atau **menggeser** kartu yang benar ke Kotak Target untuk melaju dari langkah 1 hingga 11. Cara ini menghilangkan kebutuhan *scroll* panjang dan mustahil menimbulkan bug dua kartu `"Sujud"` menumpuk di satu kotak.
   - **Modul 3 — Urutan Wudhu (8 Langkah Berurutan):**
     - Materi 8 urutan wudhu standar anak TK:
       1. Membaca Bismillah & Mencuci Telapak Tangan (`01-cuci-tangan.png`)
       2. Berkumur-kumur (`02-berkumur.png`)
       3. Membasuh Hidung (`03-basuh-hidung.png`)
       4. Membasuh Wajah (`04-basuh-wajah.png`)
       5. Membasuh Kedua Tangan sampai Siku (`05-basuh-lengan.png`)
       6. Mengusap Sebagian Kepala (`06-usap-kepala.png`)
       7. Mengusap Kedua Telinga (`07-usap-telinga.png`)
       8. Membasuh Kedua Kaki sampai Mata Kaki (`08-basuh-kaki.png`)
     - Menggunakan mekanisme **Susun Bertahap (Tap / Drag 4 pilihan per langkah)** yang sama nyamannya dengan Urutan Sholat, diakhiri ajakan membaca doa sesudah wudhu saat selesai.
   - **Modul 4 — Akhlak Baik (8 Kartu Pilah Perilaku):**
     - Materi 8 adegan sehari-hari (diacak setiap permainan dimulai):
       - **4 Akhlak Terpuji:**
         1. Berbagi makanan/mainan bersama teman (`baik-berbagi.png`)
         2. Mengucap salam & mencium tangan orang tua (`baik-salam.png`)
         3. Merapikan mainan setelah bermain (`baik-merapikan.png`)
         4. Membuang sampah ke tempat sampah (`baik-buang-sampah.png`)
       - **4 Perilaku yang Harus Dihindari:**
         5. Marah-marah & berebut mainan (`buruk-marah.png`)
         6. Berbohong kepada orang tua/teman (`buruk-bohong.png`)
         7. Membuang sampah sembarangan (`buruk-sampah-sembarangan.png`)
         8. Mengejek teman hingga sedih (`buruk-mengejek.png`)
     - **Mekanisme Permainan:** Kartu adegan muncul besar satu per satu di tengah layar (dibacakan suaranya), lalu anak menggeser kartu atau mengetuk salah satu dari 2 kantong besar: **"💚 Akhlak Terpuji (Tirukan)"** atau **"🧡 Tidak Baik (Hindari)"**, disertai pesan singkat penguatan akhlak di setiap jawaban.

#### 4. Sistem Bintang & Umpan Balik Ramah Anak
- **Saat Jawaban Benar:** Efek suara ceria, animasi lompat/kilau hijau lembut, dan pujian singkat (*"MasyaAllah, pintar!"* / *"Alhamdulillah, tepat!"*).
- **Saat Jawaban Belum Tepat:** Efek suara lembut (bukan bel keras), goyangan halus kartu kembali ke tempat asal, dan pesan penyemangat (*"Hmm, belum tepat, yuk coba lihat lagi ya!"*).
- **Perhitungan Bintang di Akhir Permainan:**
  - `0–1` kali salah coba: **⭐⭐⭐ (3 Bintang)**
  - `2–3` kali salah coba: **⭐⭐ (2 Bintang)**
  - `4+` kali salah coba: **⭐ (1 Bintang)** — anak yang menuntaskan permainan sampai akhir **selalu mendapat minimal 1 bintang** agar merasa dihargai, dan bisa klik *"Main Lagi"* untuk mengejar 3 bintang.
- `localStorage` hanya memperbarui bintang modul apabila skor baru lebih tinggi dari rekor sebelumnya.

#### 5. Sistem Suara Tanpa File Audio Berat
- **Narasi Suara (`SpeechSynthesis`):** Mencari suara Bahasa Indonesia (`lang: 'id-ID'` atau `'id_ID'`) dengan kecepatan sedikit lebih santai (`rate: 0.92`, `pitch: 1.08`) agar terdengar ramah bagi anak-anak. Jika browser perangkat tidak memiliki suara Bahasa Indonesia, aplikasi otomatis mematikan narasi suara tanpa menampilkan pesan error dan tetap memutar efek suara musik/tombol.
- **Efek Suara (`AudioContext`):** Nada-nada pendek lembut (ketukan tombol, berhasil, coba lagi, fanfare kemenangan bintang) dibangkitkan langsung dengan Web Audio API setelah sentuhan pertama pengguna sesuai kebijakan autoplay browser mobile.

---

## 6. Hal yang Diserahkan ke Pelaksana Teknis (Left to the Builder)

1. Detail komposisi warna CSS, tipografi, ilustrasi dekoratif latar (awan/bintang SVG ringan), dan transisi animasi antar layar selama menjaga kontras keterbacaan tinggi dan ramah anak.
2. Implementasi teknis *Pointer Events* (`pointerdown`, `pointermove`, `pointerup`) untuk efek kartu mengikuti jari saat digeser beserta logika deteksi area jatuh (*hit-testing* `getBoundingClientRect()`).
3. Penyusunan prompt detail ke generator gambar agar ke-32 aset ilustrasi memiliki proporsi wajah, warna pakaian maskot, dan pencahayaan yang konsisten, serta kompresi ukuran file gambar (PNG/WebP optimal) agar cepat dimuat di GitHub Pages.
4. Tata letak responsif spesifik pada orientasi potret HP vs lanskap tablet/laptop agar seluruh permainan inti pada langkah aktif muat dalam satu layar tanpa perlu *scroll* naik-turun saat menggeser kartu.
