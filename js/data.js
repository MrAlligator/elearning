window.MODULES = [
  {
    id: "rakaat",
    title: "Sholat & Rakaat",
    subtitle: "Kenali 5 waktu sholat dan jumlah rakaatnya",
    badge: "5 Waktu",
    theme: "amber",
    cover: "assets/rakaat/subuh.jpg",
    type: "match",
    buckets: [
      { value: 2, label: "2 Rakaat", dots: 2 },
      { value: 3, label: "3 Rakaat", dots: 3 },
      { value: 4, label: "4 Rakaat", dots: 4 }
    ],
    items: [
      {
        id: "subuh",
        title: "Sholat Subuh",
        short: "Subuh",
        answer: 2,
        img: "assets/rakaat/subuh.jpg",
        desc: "Dikerjakan pagi hari saat fajar terbit, jumlahnya 2 rakaat.",
        voice: "Sholat Subuh. Berapa jumlah rakaatnya ya?"
      },
      {
        id: "dzuhur",
        title: "Sholat Dzuhur",
        short: "Dzuhur",
        answer: 4,
        img: "assets/rakaat/dzuhur.jpg",
        desc: "Dikerjakan siang hari saat matahari terang, jumlahnya 4 rakaat.",
        voice: "Sholat Dzuhur. Berapa jumlah rakaatnya ya?"
      },
      {
        id: "ashar",
        title: "Sholat Ashar",
        short: "Ashar",
        answer: 4,
        img: "assets/rakaat/ashar.jpg",
        desc: "Dikerjakan pada sore hari yang teduh, jumlahnya 4 rakaat.",
        voice: "Sholat Ashar. Berapa jumlah rakaatnya ya?"
      },
      {
        id: "maghrib",
        title: "Sholat Maghrib",
        short: "Maghrib",
        answer: 3,
        img: "assets/rakaat/maghrib.jpg",
        desc: "Dikerjakan saat matahari terbenam di waktu senja, jumlahnya 3 rakaat.",
        voice: "Sholat Maghrib. Berapa jumlah rakaatnya ya?"
      },
      {
        id: "isya",
        title: "Sholat Isya",
        short: "Isya",
        answer: 4,
        img: "assets/rakaat/isya.jpg",
        desc: "Dikerjakan pada malam hari sebelum tidur, jumlahnya 4 rakaat.",
        voice: "Sholat Isya. Berapa jumlah rakaatnya ya?"
      }
    ]
  },
  {
    id: "sholat",
    title: "Urutan Sholat",
    subtitle: "Belajar 11 gerakan sholat dari niat sampai salam",
    badge: "11 Gerakan",
    theme: "emerald",
    cover: "assets/sholat/03-bersedekap.jpg",
    type: "sequence",
    items: [
      {
        id: "niat",
        kind: "niat",
        title: "Membaca Niat",
        img: "assets/sholat/01-niat.jpg",
        desc: "Berdiri tegak menghadap kiblat dan berniat sholat karena Allah di dalam hati.",
        voice: "Pertama, berdiri tegak menghadap kiblat dan membaca niat di dalam hati."
      },
      {
        id: "takbir",
        kind: "takbir",
        title: "Takbiratul Ihram",
        img: "assets/sholat/02-takbir.jpg",
        desc: "Mengangkat kedua tangan sejajar telinga sambil mengucap Allahu Akbar.",
        voice: "Kedua, Takbiratul Ihram. Mengangkat kedua tangan sambil mengucap Allahu Akbar."
      },
      {
        id: "bersedekap",
        kind: "bersedekap",
        title: "Bersedekap & Al-Fatihah",
        img: "assets/sholat/03-bersedekap.jpg",
        desc: "Meletakkan tangan kanan di atas tangan kiri di dada lalu membaca surat Al-Fatihah.",
        voice: "Ketiga, bersedekap di dada dan membaca surat Al Fatihah."
      },
      {
        id: "rukuk",
        kind: "rukuk",
        title: "Rukuk",
        img: "assets/sholat/04-rukuk.jpg",
        desc: "Membungkukkan badan dengan punggung rata dan kedua tangan memegang lutut.",
        voice: "Keempat, rukuk. Membungkukkan badan dan tangan memegang lutut."
      },
      {
        id: "itidal",
        kind: "itidal",
        title: "I'tidal",
        img: "assets/sholat/05-itidal.jpg",
        desc: "Bangkit berdiri tegak kembali setelah rukuk sambil mengucap Sami'allahu liman hamidah.",
        voice: "Kelima, i'tidal. Bangkit berdiri tegak kembali setelah rukuk."
      },
      {
        id: "sujud-1",
        kind: "sujud",
        title: "Sujud Pertama",
        img: "assets/sholat/06-sujud.jpg",
        desc: "Menempelkan dahi, hidung, kedua telapak tangan, lutut, dan ujung jari kaki ke sajadah.",
        voice: "Keenam, sujud pertama. Menempelkan dahi, hidung, telapak tangan, lutut, dan ujung kaki ke sajadah."
      },
      {
        id: "iftirasy",
        kind: "iftirasy",
        title: "Duduk di Antara Dua Sujud",
        img: "assets/sholat/07-duduk-iftirasy.jpg",
        desc: "Duduk tegak di atas kaki kiri dengan kedua telapak tangan di atas paha.",
        voice: "Ketujuh, duduk di antara dua sujud dengan tenang dan membaca doa."
      },
      {
        id: "sujud-2",
        kind: "sujud",
        title: "Sujud Kedua",
        img: "assets/sholat/06-sujud.jpg",
        desc: "Melakukan sujud kembali dengan tenang dan tuma'ninah seperti sujud pertama.",
        voice: "Kedelapan, sujud kedua dengan tenang seperti sujud pertama."
      },
      {
        id: "tasyahud-awal",
        kind: "tasyahud-awal",
        title: "Tasyahud Awal",
        img: "assets/sholat/08-tasyahud-awal.jpg",
        desc: "Duduk tegak dan mengangkat jari telunjuk kanan saat membaca tahiyat awal.",
        voice: "Kesembilan, duduk tasyahud awal sambil menunjuk dengan jari telunjuk kanan."
      },
      {
        id: "tasyahud-akhir",
        kind: "tasyahud-akhir",
        title: "Tasyahud Akhir",
        img: "assets/sholat/09-tasyahud-akhir.jpg",
        desc: "Duduk tawarruk miring ke kiri dan menunjuk telunjuk kanan membaca tahiyat akhir serta shalawat.",
        voice: "Kesepuluh, duduk tasyahud akhir dan membaca shalawat Nabi."
      },
      {
        id: "salam",
        kind: "salam",
        title: "Mengucap Salam",
        img: "assets/sholat/10-salam.jpg",
        desc: "Menoleh ke kanan lalu ke kiri sambil mengucap Assalamu'alaikum warahmatullah.",
        voice: "Kesebelas, menoleh ke kanan dan ke kiri sambil mengucap salam."
      }
    ]
  },
  {
    id: "wudhu",
    title: "Urutan Wudhu",
    subtitle: "Susun 8 langkah berwudhu yang bersih dan tertib",
    badge: "8 Langkah",
    theme: "sky",
    cover: "assets/wudhu/01-cuci-tangan.jpg",
    type: "sequence",
    outroNote: "Setelah selesai wudhu, yuk berdoa menghadap kiblat!",
    items: [
      {
        id: "cuci-tangan",
        kind: "cuci-tangan",
        title: "Bismillah & Cuci Tangan",
        img: "assets/wudhu/01-cuci-tangan.jpg",
        desc: "Membaca Bismillah sambil mencuci kedua telapak tangan sampai bersih tiga kali.",
        voice: "Pertama, membaca Bismillah dan mencuci kedua telapak tangan sampai bersih."
      },
      {
        id: "berkumur",
        kind: "berkumur",
        title: "Berkumur-kumur",
        img: "assets/wudhu/02-berkumur.jpg",
        desc: "Memasukkan air ke mulut lalu berkumur-kumur tiga kali agar mulut bersih.",
        voice: "Kedua, berkumur-kumur tiga kali agar mulut bersih dan segar."
      },
      {
        id: "basuh-hidung",
        kind: "basuh-hidung",
        title: "Membasuh Hidung",
        img: "assets/wudhu/03-basuh-hidung.jpg",
        desc: "Membersihkan lubang hidung dengan air secara perlahan sebanyak tiga kali.",
        voice: "Ketiga, membasuh dan membersihkan hidung dengan air tiga kali."
      },
      {
        id: "basuh-wajah",
        kind: "basuh-wajah",
        title: "Membasuh Wajah & Niat",
        img: "assets/wudhu/04-basuh-wajah.jpg",
        desc: "Membaca niat wudhu di dalam hati sambil membasuh seluruh wajah tiga kali.",
        voice: "Keempat, berniat wudhu di hati sambil membasuh seluruh wajah tiga kali."
      },
      {
        id: "basuh-lengan",
        kind: "basuh-lengan",
        title: "Membasuh Tangan ke Siku",
        img: "assets/wudhu/05-basuh-lengan.jpg",
        desc: "Membasuh tangan kanan lalu tangan kiri dari ujung jari sampai siku tiga kali.",
        voice: "Kelima, membasuh kedua tangan sampai siku, dimulai dari tangan kanan."
      },
      {
        id: "usap-kepala",
        kind: "usap-kepala",
        title: "Mengusap Sebagian Kepala",
        img: "assets/wudhu/06-usap-kepala.jpg",
        desc: "Mengusap rambut dan sebagian kepala dengan tangan yang dibasahi air tiga kali.",
        voice: "Keenam, mengusap sebagian kepala dan rambut dengan air."
      },
      {
        id: "usap-telinga",
        kind: "usap-telinga",
        title: "Mengusap Kedua Telinga",
        img: "assets/wudhu/07-usap-telinga.jpg",
        desc: "Membersihkan bagian dalam dan luar kedua telinga secara bersamaan tiga kali.",
        voice: "Ketujuh, mengusap daun telinga kanan dan kiri secara bersamaan."
      },
      {
        id: "basuh-kaki",
        kind: "basuh-kaki",
        title: "Membasuh Kaki ke Mata Kaki",
        img: "assets/wudhu/08-basuh-kaki.jpg",
        desc: "Membasuh kaki kanan lalu kaki kiri sampai mata kaki dan sela-sela jari tiga kali.",
        voice: "Kedelapan, membasuh kedua kaki sampai mata kaki hingga bersih."
      }
    ]
  },
  {
    id: "akhlak",
    title: "Akhlak Baik",
    subtitle: "Pilah perbuatan anak sholeh dan yang harus dihindari",
    badge: "8 Cerita",
    theme: "rose",
    cover: "assets/akhlak/baik-berbagi.jpg",
    type: "sort",
    buckets: [
      { value: "good", label: "Akhlak Terpuji", sub: "Yuk kita tiru!", tone: "good" },
      { value: "bad", label: "Tidak Baik", sub: "Jangan ditiru ya", tone: "bad" }
    ],
    items: [
      {
        id: "berbagi",
        title: "Berbagi dengan Teman",
        answer: "good",
        img: "assets/akhlak/baik-berbagi.jpg",
        desc: "Anak sholeh senang berbagi makanan dan mainan bersama teman.",
        voice: "Berbagi makanan dengan teman. Apakah ini akhlak terpuji atau tidak baik?",
        feedback: "MasyaAllah! Berbagi membuat teman senang dan disayang Allah."
      },
      {
        id: "salam",
        title: "Mengucap Salam & Salim",
        answer: "good",
        img: "assets/akhlak/baik-salam.jpg",
        desc: "Mengucap Assalamu'alaikum dan mencium tangan ayah bunda dengan sopan.",
        voice: "Mengucap salam dan mencium tangan orang tua. Pilih kantong yang tepat ya!",
        feedback: "Pintar! Anak sholeh selalu hormat dan santun kepada orang tua."
      },
      {
        id: "merapikan",
        title: "Merapikan Mainan",
        answer: "good",
        img: "assets/akhlak/baik-merapikan.jpg",
        desc: "Mengembalikan mainan ke tempatnya setelah selesai bermain agar rumah rapi.",
        voice: "Merapikan mainan sendiri setelah bermain.",
        feedback: "Hebat! Merapikan mainan sendiri tandanya anak mandiri dan bertanggung jawab."
      },
      {
        id: "buang-sampah",
        title: "Buang Sampah di Tempatnya",
        answer: "good",
        img: "assets/akhlak/baik-buang-sampah.jpg",
        desc: "Menjaga kebersihan dengan membuang bungkus jajanan ke tempat sampah.",
        voice: "Membuang sampah ke dalam tempat sampah.",
        feedback: "Alhamdulillah! Kebersihan itu sebagian dari iman."
      },
      {
        id: "marah",
        title: "Marah & Berebut Mainan",
        answer: "bad",
        img: "assets/akhlak/buruk-marah.jpg",
        desc: "Marah-marah dan menarik mainan teman secara paksa membuat teman sedih.",
        voice: "Marah-marah dan berebut mainan dengan teman.",
        feedback: "Betul, jangan ditiru ya! Kalau ingin meminjam mainan, mintalah baik-baik."
      },
      {
        id: "bohong",
        title: "Berbohong",
        answer: "bad",
        img: "assets/akhlak/buruk-bohong.jpg",
        desc: "Menyembunyikan kesalahan dan tidak berkata jujur kepada orang tua.",
        voice: "Tidak jujur dan berbohong kepada orang tua.",
        feedback: "Tepat! Anak sholeh berani berkata jujur walau tidak sengaja berbuat salah."
      },
      {
        id: "sampah-sembarangan",
        title: "Buang Sampah Sembarangan",
        answer: "bad",
        img: "assets/akhlak/buruk-sampah-sembarangan.jpg",
        desc: "Membuang bungkus makanan di jalan membuat lingkungan kotor.",
        voice: "Membuang sampah sembarangan di lantai atau taman.",
        feedback: "Benar, ini tidak baik karena membuat lingkungan kotor."
      },
      {
        id: "mengejek",
        title: "Mengejek Teman",
        answer: "bad",
        img: "assets/akhlak/buruk-mengejek.jpg",
        desc: "Menertawakan teman yang sedang sedih atau jatuh menyakiti hatinya.",
        voice: "Menertawakan dan mengejek teman yang sedang kesulitan.",
        feedback: "Betul sekali! Kalau teman jatuh atau sedih, yuk kita tolong dan hibur."
      }
    ]
  }
];
