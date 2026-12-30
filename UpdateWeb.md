# UpdateWeb.md — Rencana Perbaikan Fokus & Alur UI/UX MyLala

> Dokumen ini berisi hasil scan kode UI/UX dan rencana perbaikan bertahap.
> Tujuan: pengguna langsung paham bahwa MyLala adalah **persiapan TOEFL (Listening, Writing, Reading, Speaking)**. Fitur lain hanya **latihan tambahan**.
> Status: rencana (belum ada kode yang diubah).

---

## 1. Hasil Scan — Temuan Utama

### 1.1 Dashboard sesak, terutama di mobile
- **Keluhan utama pengguna: Dashboard terasa sempit dan penuh.** Ini bukan soal tabel, melainkan **terlalu banyak blok dalam satu layar dengan ruang napas minim**.
- **Tidak ada `<table>` HTML di halaman utama.** Tabel asli hanya muncul di `MarkdownViewer.jsx` (baris 74–80) dan `FlashcardAiExplainer.jsx` (baris 404–408) saat merender konten markdown.
- Penyebab sesak yang terlihat di kode:
  - `DashboardPage.jsx` menumpuk 8 blok sebelum materi pertama: header sapaan, hero aksi (`p-5`), 4 kartu metrik (`MetricsOverview.jsx`), kartu tes level, pil level (`LevelFilter.jsx`), kartu progres level (`LevelProgressCard.jsx`), header "Kantong Materi", dan baris kategori (`CategoryFilter.jsx`).
  - Jarak antar blok kecil: `space-y-4` di mobile, `main` hanya `px-3 py-4`, dan banyak kartu memakai `p-3.5`/`p-4`.
  - `MetricsOverview.jsx` memakai `grid-cols-2` di mobile. Empat kartu berdesakan dalam 2 kolom, masing-masing berisi ikon, label 10px, angka `text-2xl`, dan teks kecil.
  - Hero aksi di `DashboardPage.jsx` memakai angka `text-4xl`, beberapa badge, progress bar, 2 statistik, dan tombol dalam satu kartu. Di layar 360px semua ini bertumpuk.
  - `ModuleCard.jsx` memuat 4 badge/ikon, judul 2 baris, pratinjau 2 baris, progress bar, dan 2 tombol dalam satu kartu. Grid modul hanya 1 kolom di mobile.
  - Gaya Neo-Brutalism dipakai seragam: border hitam 2–3px dan shadow keras 3–6px di hampir semua elemen. Garis dan bayangan ini memakan ruang visual dan membuat batas antar blok terasa ramai.
  - `BottomNav.jsx` punya 5 item dengan tombol tengah `-mt-5`, plus `footer` dengan `mb-16`. Area bawah layar ikut sempit.
- `LeaderboardPage.jsx` memakai daftar baris panjang (`divide-y`) + banner statistik + progress bar. Ini juga terasa padat, tetapi bukan keluhan utama.
- `HomePage.jsx` dan `PracticePage.jsx` memakai grid kartu seragam, sehingga tidak ada blok yang lebih menonjol.

### 1.2 Fokus web belum tertangkap: TOEFL vs bahasa umum
- `HomePage.jsx` masih menjual "Kuasai Bahasa Asing", "Kurikulum CEFR A1–C1", dan 3 pilar (Belajar, Latihan, Bacaan). Kata TOEFL hanya muncul di data modul (`supabase_schema.sql`), bukan di UI.
- Navigasi (`Navbar.jsx`, `BottomNav.jsx`) berisi: Belajar, Latihan, Flashcard (tengah), Bacaan, Liga, + Modul. Tidak ada pemisahan **Listening / Writing / Reading / Speaking**.
- `PracticePage.jsx` (baris ±195–290) berisi 6 mode: Flashcard, Grammar Detective, Bridge Builder, Dikte, Dialog AI, Sentence Builder. Tidak ada label skill TOEFL.
- Level pengguna memakai CEFR (A1–C1) di `utils/moduleLevel.js` dan `LanguageScannerModal.jsx`. Tidak ada skor target TOEFL atau peta CEFR → TOEFL.
- Header memiliki 2 tombol utilitas besar ("Suara", "AI") dan "Suara" juga muncul lagi di banner `PracticePage` dan `ReadingPage`.

### 1.3 Alur kerja (workflow) membingungkan
- Di Dashboard ada 3 tombol mulai yang bersaing: "Mulai Review" (jika ada kartu due), "Mulai Pelajari Modul Ini", "Mulai Tes Level", "Ambil Ujian Kelulusan".
- Arah setelah membaca modul tidak jelas: `ModuleDetailPage.jsx` punya tombol "Latihan Flashcard" dan "Tandai Selesai", tetapi tidak diarahkan ke latihan listening/reading/writing/speaking.
- Banyak aksi membuka **modal** (`PracticePage`, `ReadingPage`, `LanguageScannerModal`, `LevelExitExamModal`, `SoftLockModal`). Pengguna bisa kehilangan posisi dan tidak tahu langkah berikutnya.
- Ada `SoftLockModal` (kunci level) yang menambah satu keputusan lagi sebelum mulai.
- Tidak ada onboarding singkat, tidak ada urutan langkah ("1 → 2 → 3"), dan tidak ada label "Anda di sini" pada perjalanan belajar.
- Route ganda (`/learn` + `/dashboard`, `/practice` + `/latihan`, `/reading` + `/bacaan`, `/leaderboard` + `/rank`) tidak terasa di UI, tetapi menambah beban perawatan.

### 1.4 Masalah kecil lain
- `ModuleCard.jsx` menampilkan progress bar palsu (`w-1/3` jika belum selesai), yang bisa disalahartikan sebagai progres nyata.
- `LeaderboardPage` tidak menampilkan tabel, tetapi istilah "Klasemen" dengan banyak kolom angka (Peringkat, XP, Streak) tetap terasa padat.
- Gaya warna dan badge sangat beragam (merah muda, ungu, cyan, kuning, lime) tanpa arti tetap. Warna belum dipakai untuk menandai skill.
- `index.css` hanya berisi utilitas gaya. Belum ada token jarak (spacing) bersama, jadi padding dan gap berbeda-beda di tiap komponen.

---

## 2. Arah Perbaikan (Ringkas)

1. **Fokus = TOEFL.** Beranda, navigasi, dan dashboard memakai bahasa TOEFL.
2. **Empat skill sebagai tulang punggung:** Listening, Writing, Reading, Speaking. Setiap skill punya halaman dan latihan sendiri.
3. **Fitur lain masuk area "Latihan Tambahan"** (Flashcard, Grammar Detective, Bridge Builder, Dialog AI, Liga, + Modul) dan tidak lagi bercampur dengan jalur utama.
4. **Satu langkah berikutnya di setiap layar.** Kurangi jumlah tombol mulai, kurangi tabel/daftar padat, ganti dengan kartu besar dan alur bernomor.
5. **Ubah bertahap.** Setiap fase bisa dirilis sendiri dan diuji ke pengguna.

---

## 3. Rencana Bertahap

### FASE 1 — Kunci Posisi Produk: TOEFL
Tujuan: pengguna paham fokus web dalam 5 detik pertama.

- [ ] **Langkah 1.1 — Ganti pesan utama di beranda** (`src/pages/HomePage.jsx`)
  - Hero publik: judul "Latihan TOEFL Terarah: Listening, Writing, Reading, Speaking".
  - Ganti 3 pilar CEFR menjadi blok 4 skill TOEFL.
  - Pindahkan bagian "Kenapa MyLala" (PWA, SRS, liga) ke bawah, ringkas menjadi 2 kartu.
  - Hapus kata "Bahasa Asing / CEFR" dari headline.
- [ ] **Langkah 1.2 — Label ulang navigasi**
  - `Navbar.jsx` (desktop) dan `BottomNav.jsx` (mobile) memakai item: **TOEFL** (beranda belajar), **Listening**, **Writing**, **Reading**, **Speaking**. Ikon skill berbeda dan warna tetap per skill.
  - Tawarkan **menu "Lainnya"** untuk Liga, Flashcard, + Modul, Pengaturan Suara/AI.
  - Batas mobile: maksimal 5 item di bottom nav.
- [ ] **Langkah 1.3 — Skor target TOEFL di profil**
  - Tambah field `targetScore` (mis. 500/550/600) di profil (`EditProfileModal.jsx`) dan tampilkan di dashboard.
  - Peta sederhana CEFR → perkiraan skor TOEFL ITP di `utils/moduleLevel.js` (label saja, bukan klaim resmi).
- [ ] **Langkah 1.4 — Perbarui teks pendukung**
  - Ganti judul dan deskripsi di `PracticePage.jsx`, `ReadingPage.jsx`, `LeaderboardPage.jsx`, `index.html` (`<title>` dan meta description).
- **Kriteria selesai:** 5 penguji acak dapat menyebut "ini web latihan TOEFL" dan keempat skill setelah melihat beranda tanpa dijelaskan.

### FASE 2 — Pisahkan Jalur TOEFL dan Latihan Tambahan
Tujuan: struktur informasi mengikuti fokus, bukan menu lama.

- [ ] **Langkah 2.1 — Buat peta skill**
  - File baru `src/services/toeflSkillMap.js`: daftar skill (`listening`, `writing`, `reading`, `speaking`), deskripsi singkat, ikon, warna, dan daftar modul/latihan terkait.
- [ ] **Langkah 2.2 — Halaman hub per skill**
  - Route baru: `/toefl/listening`, `/toefl/writing`, `/toefl/reading`, `/toefl/speaking` (boleh satu komponen `ToeflSkillPage.jsx` dengan parameter).
  - Setiap halaman berisi: penjelasan singkat bagian TOEFL, daftar latihan, dan **satu tombol mulai utama**.
  - Petakan sumber yang sudah ada:
    - Reading → `ReadingPage.jsx` + `readingArticlesData.js`.
    - Listening → `DICTATION_CHALLENGES` (`practiceModesData.js`) + audio TTS.
    - Writing → `SENTENCE_BUILDER_CHALLENGES` + modul template menulis.
    - Speaking → `LalaAiRoleplayModal.jsx` + `VoiceShadowingWidget.jsx`.
- [ ] **Langkah 2.3 — Kelompokkan latihan tambahan**
  - `PracticePage.jsx` menjadi halaman "Latihan Tambahan" di route `/latihan-tambahan`.
  - Beri banner: "Latihan tambahan di luar jalur TOEFL".
  - Pertahankan redirect dari `/practice` dan `/latihan` agar tautan lama tetap jalan.
- [ ] **Langkah 2.4 — Perjelas istilah di latihan**
  - `PracticePage.jsx`: setiap kartu mode diberi label skill TOEFL atau "Umum".
  - Warna kartu mengikuti warna skill (konsisten dengan Langkah 2.1).
- **Kriteria selesai:** dari beranda, pengguna bisa mencapai latihan Listening dalam ≤ 2 klik, dan tidak ada latihan tambahan yang menempel di jalur utama.

### FASE 3 — Sederhanakan Dashboard: Beri Ruang Napas (Prioritas Utama)
Tujuan: Dashboard mobile terasa lapang. Satu layar menampilkan satu hal utama. Tidak ada daftar padat.

- [x] **Langkah 3.1 — Kurangi jumlah blok di Dashboard**
  - `DashboardPage.jsx`: urutan baru → (1) sapaan singkat + skor target dalam satu baris, (2) **satu kartu "Langkah berikutnya"** dengan satu tombol utama, (3) daftar modul level.
  - Pindahkan `MetricsOverview.jsx` ke halaman profil/statistik. Jangan tampilkan 4 kartu metrik di Dashboard.
  - Pindahkan kartu Tes Level (`LanguageScannerModal`) ke onboarding (Fase 4).
  - Gabungkan `LevelFilter.jsx`, `CategoryFilter.jsx`, dan `LevelProgressCard.jsx` menjadi satu blok ringkas: satu baris level, satu baris topik, satu progress bar. Detail progres pindah ke halaman level.
  - Hasil: dari 8 blok menjadi 3 blok utama di mobile.
- [x] **Langkah 3.2 — Terapkan aturan jarak mobile**
  - `DashboardPage.jsx`: ganti `space-y-4` menjadi `space-y-6 sm:space-y-8`.
  - `RootLayout.jsx`: `main` memakai `px-4 py-5 sm:px-6 sm:py-8`.
  - Semua kartu: minimal `p-4 sm:p-6`. Jarak dalam kartu minimal `space-y-3`.
  - Tambah token di `src/index.css`: `--space-section`, `--card-pad`, `--touch-min: 44px`. Pakai di komponen Dashboard.
  - Kurangi shadow tebal di mobile: `shadow-[2px_2px_0px_#000]` untuk kartu kecil, `shadow-[4px_4px_0px_#000]` hanya untuk kartu utama.
- [x] **Langkah 3.3 — Ringkas kartu utama (Hero Aksi)**
  - `DashboardPage.jsx` hero: satu badge, satu judul, satu progress bar, satu tombol. Hapus statistik kecil (Total Modul, Liga XP) dari kartu ini; pindahkan ke header atau halaman profil.
  - Angka besar `text-4xl sm:text-6xl` hanya dipakai jika kartu menampilkan satu angka saja. Untuk kartu lain pakai `text-2xl sm:text-3xl`.
- [x] **Langkah 3.4 — Ringkas kartu modul**
  - `ModuleCard.jsx`: sisakan 1 badge kategori + status. Hapus progress bar palsu dan pratinjau teks di mobile (`hidden sm:block`).
  - Satu tombol utama "Buka Modul". Tombol Flashcard dipindah ke dalam halaman modul.
  - Kartu lebih pendek: target tinggi ± 110px di mobile.
- [ ] **Langkah 3.5 — Ubah tampilan klasemen**
  - `LeaderboardPage.jsx`: ganti daftar baris panjang menjadi **podium 3 besar** + kartu posisi pengguna sendiri + tombol "Lihat semua peserta".
  - Format baris peserta menjadi kartu ringkas (avatar, nama, XP) tanpa banyak kolom.
- [ ] **Langkah 3.6 — Ubah tabel markdown menjadi kartu**
  - `MarkdownViewer.jsx`: tabel 2–3 kolom pendek dirender sebagai kartu atau daftar definisi. Tabel lebar tetap boleh, tetapi dengan scroll horizontal yang jelas dan label kolom menonjol.
- [ ] **Langkah 3.7 — Kurangi modal**
  - Latihan utama (Listening, Writing, Reading, Speaking) dibuka sebagai halaman (`/toefl/.../latihan`), bukan modal.
  - Modal tetap dipakai hanya untuk konfirmasi pendek dan pengaturan.
- [x] **Langkah 3.8 — Cek kepadatan di layar 360px**
  - Ukur Dashboard di lebar 360px: harus ada jarak kosong yang terlihat di antara blok, dan blok pertama harus selesai di bawah 1 layar.
  - Setiap tombol minimal 44×44 px.
  - Tidak ada teks lebih kecil dari 12px untuk informasi penting.
- **Kriteria selesai:** di layar mobile 360px, Dashboard menampilkan 1 tombol utama, 3 blok utama, dan tidak ada bagian yang butuh scroll horizontal. Pengguna baru bisa menyebut "apa yang harus saya lakukan sekarang" tanpa ragu.

### FASE 4 — Perjelas Alur Kerja (Workflow)
Tujuan: pengguna selalu tahu posisi dan langkah berikutnya.

- [ ] **Langkah 4.1 — Onboarding 3 layar**
  - Setelah daftar akun: (1) pilih target skor TOEFL, (2) tes singkat 8 soal (pakai ulang `LanguageScannerModal.jsx`), (3) tampilkan rencana: "Mulai dari skill X, lalu Y".
  - Simpan hasil di store (`useAppStore.js`), lalu arahkan ke halaman skill yang disarankan.
- [ ] **Langkah 4.2 — Penunjuk langkah di setiap halaman**
  - Komponen baru `src/components/common/NextStepBar.jsx`: satu baris berisi "Langkah berikutnya: …" + satu tombol.
  - Pasang di akhir `ModuleDetailPage.jsx` ("Lanjut ke latihan Reading" atau "Lanjut ke modul berikutnya"), akhir sesi flashcard, dan akhir latihan skill.
- [ ] **Langkah 4.3 — Perjalanan belajar yang terlihat**
  - Ganti `LevelProgressCard.jsx` menjadi peta jalan sederhana per skill: 4 langkah bernomor (Belajar → Contoh → Latihan → Evaluasi) dengan penanda "Anda di sini".
  - Hapus atau sederhanakan `SoftLockModal.jsx` agar tidak menjadi penghalang sebelum pengguna sempat mencoba.
- [ ] **Langkah 4.4 — Kurangi tombol mulai bersaing**
  - Di `DashboardPage.jsx`, hanya satu tombol utama (warna paling kuat). Tombol lain memakai gaya sekunder.
  - Di `PracticePage.jsx`, tombol "Pengaturan Suara AI" dipindah ke menu "Lainnya".
- [ ] **Langkah 4.5 — Rapikan route**
  - Pertahankan alias lama, tetapi satukan definisi route di `App.jsx` dan dokumentasikan daftar route di README.
- **Kriteria selesai:** 5 pengguna baru dapat menyelesaikan satu sesi belajar tanpa bertanya "saya harus ke mana". Di setiap layar hanya ada satu ajakan utama.

### FASE 5 — Uji, Ukur, Rilis
- [ ] **Langkah 5.1 — Uji kegunaan dengan 5 pengguna**
  - Minta mereka: buka beranda, sebut fokus web, mulai latihan Listening, selesaikan satu sesi.
  - Catat waktu dan titik kebingungan. Perbaiki 3 masalah terbesar dulu.
- [ ] **Langkah 5.2 — Cek aksesibilitas dan perangkat**
  - Kontras teks minimal 4.5:1 (warna lime/kuning muda perlu dicek).
  - Ukuran tombol minimal 44×44 px di mobile.
  - Cek 360px, 768px, 1280px.
- [ ] **Langkah 5.3 — Build dan rilis**
  - Jalankan `npm run lint` dan `npm run build`.
  - Rilis per fase, mulai dari Fase 1, agar umpan balik cepat masuk.

---

## 4. Urutan Pengerjaan yang Disarankan

| Urutan | Fase | Hasil yang bisa dirasakan pengguna | Perkiraan |
|---|---|---|---|
| 1 | Fase 1 | Web terlihat dan terbaca sebagai web TOEFL | 1–2 hari |
| 2 | Fase 3 | Dashboard mobile lebih lapang dan tenang | 2–3 hari |
| 3 | Fase 2 | Empat skill punya halaman sendiri, latihan lain terpisah | 3–4 hari |
| 4 | Fase 4 | Alur kerja jelas dari daftar sampai selesai belajar | 2–3 hari |
| 5 | Fase 5 | Terverifikasi oleh pengguna dan siap rilis | 1–2 hari |

Catatan: Fase 3 dikerjakan sebelum Fase 2 karena perubahan tata letak Dashboard dibutuhkan lebih dulu agar halaman skill baru tidak menambah kepadatan.

---

## 5. File yang Akan Disentuh

- Beranda & fokus produk: `src/pages/HomePage.jsx`, `index.html`
- Kepadatan mobile: `src/layouts/RootLayout.jsx`, `src/index.css`, `src/components/common/BottomNav.jsx`
- Navigasi: `src/components/common/Navbar.jsx`, `src/components/common/BottomNav.jsx`
- Dashboard & tampilan padat: `src/pages/DashboardPage.jsx`, `src/components/dashboard/MetricsOverview.jsx`, `src/components/dashboard/ModuleCard.jsx`, `src/components/dashboard/LevelProgressCard.jsx`, `src/components/dashboard/LevelFilter.jsx`, `src/components/dashboard/CategoryFilter.jsx`
- Skill TOEFL & latihan: `src/pages/PracticePage.jsx`, `src/pages/ReadingPage.jsx`, `src/pages/FlashcardPage.jsx`, `src/pages/ModuleDetailPage.jsx`, `src/services/toeflSkillMap.js` (baru), `src/pages/ToeflSkillPage.jsx` (baru)
- Klasemen: `src/pages/LeaderboardPage.jsx`
- Tabel markdown: `src/components/modules/MarkdownViewer.jsx`
- Alur kerja: `src/components/common/NextStepBar.jsx` (baru), `src/App.jsx`, `src/store/useAppStore.js`, `src/components/profile/EditProfileModal.jsx`, `src/components/scanner/LanguageScannerModal.jsx`, `src/components/common/SoftLockModal.jsx`

---

## 6. Risiko dan Catatan

- Mengganti istilah CEFR menjadi TOEFL harus jujur: jangan menjanjikan skor resmi. Gunakan "persiapan" dan "perkiraan".
- Jangan hapus data flashcard atau progres pengguna saat memindahkan halaman; cukup ubah route dan tampilan.
- Alias route lama harus tetap hidup minimal satu rilis.
- Gaya Neo-Brutalism dipertahankan, tetapi warna dipakai dengan arti tetap (satu warna per skill).
