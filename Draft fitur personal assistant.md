# Draft fitur personal assistant

Dec 1, 2026 · @Rayhanda Putra

Draft ini berisi fungsi, data, dan aturan tiap fitur, tanpa menentukan bentuk UI. Coret yang tidak perlu. Label P1 berarti rilis pertama, P2 menyusul, P3 nanti.

## Fondasi bersama

- **Modul:** tiap fitur berdiri sendiri dan mendaftarkan data, aksi cepat, ringkasan, serta remindernya. Fitur baru tidak mengubah fitur lama.
- **Satu mesin reminder:** semua fitur mengirim reminder ke antrean yang sama (sumber, judul, waktu, pengulangan, prioritas, status).
- **Aksi reminder:** Selesai, Tunda, Lewati.
- **Offline dulu:** data disimpan di IndexedDB, lalu disinkronkan ke server.
- **Notifikasi PWA:** saat aplikasi tertutup, kirim lewat Web Push dari server.
- **Keamanan:** login, kunci PIN untuk keuangan, ekspor dan backup data.
- **Zona waktu:** default Asia/Jakarta.

## Kerja dan fokus

### 1. Task kantor pribadi (P1)

Hanya untuk pekerjaanmu sendiri, bukan papan tim.

- **Data:** judul, proyek, status, prioritas, tenggat, estimasi, catatan, checklist.
- **Status:** Todo, Proses, Menunggu, Selesai.
- **Aksi:** tambah cepat, ubah status, jadwalkan ulang, ulangi berkala.
- **Reminder:** mulai kerja, tenggat H-1 dan hari H.
- **Laporan:** selesai hari ini, terlambat, rekap mingguan untuk bahan laporan kantor.

### 4. Pomodoro (P1)

- **Data:** durasi fokus dan istirahat (default 25/5, istirahat panjang 15), task terkait, jumlah sesi.
- **Aksi:** mulai, jeda, lewati, reset.
- **Aturan:** reminder ringan ditahan selama fokus; ibadah dan meeting tetap muncul.
- **Laporan:** menit fokus per hari dan per task.

### 9. Catatan ide sementara (P2)

- **Data:** isi, tag (portofolio, rencana, lainnya), tanggal, status.
- **Aksi:** tulis cepat, sematkan, ubah jadi task, arsipkan.
- **Aturan:** catatan tak disentuh 30 hari ditawarkan untuk ditinjau, tidak dihapus otomatis.

## Uang

### 2. Keuangan keluarga (P1)

- **Data:** akun/dompet, transaksi (nominal, kategori, tanggal, anggota), anggaran bulanan, tagihan, target tabungan, utang-piutang.
- **Aksi:** catat pemasukan, pengeluaran, transfer; foto struk (P3).
- **Reminder:** jatuh tempo tagihan, anggaran terpakai 80% dan 100%, catat pengeluaran malam hari.
- **Laporan:** sisa anggaran, arus kas bulanan, pengeluaran per kategori, progres tabungan.

### 3. Trading tools (P3)

| Bagian | Isi |
| --- | --- |
| Learning | Materi, tautan, progres belajar, rangkuman sendiri |
| News | Kalender ekonomi, berita per instrumen, penanda dampak tinggi |
| BIAS | Instrumen, timeframe, arah (bullish, bearish, netral), alasan, level batal, hasil |
| Jurnal | Entry, stop loss, target, lot, hasil, screenshot, emosi |
| Risk calculator | Ukuran posisi dari modal, persen risiko, jarak stop |
| Checklist | Syarat sebelum entry |

- **Reminder:** isi BIAS pagi, news berdampak tinggi, review jurnal mingguan.
- **Aturan:** modal trading dipisah dari uang keluarga. Fitur ini alat catat, bukan pemberi sinyal.
- **Perlu dipilih:** sumber data news dan syarat pemakaiannya.

## Waktu dan reminder

### 5. Kalender dan event (P1)

- **Data:** judul, waktu, jenis (meeting, flash sale, keluarga, tagihan), pengulangan, tautan, catatan.
- **Aksi:** tambah, ubah, ulangi; impor Google Calendar (P2).
- **Reminder:** bisa lebih dari satu, misalnya H-1, 1 jam, dan 5 menit sebelumnya.

### 6. Daily reminder per jam (P1)

Ini daftar gabungan semua reminder, dikelompokkan per jam.

- **Contoh 10.00:** mulai kerja, meeting, minum 250 ml, dalam satu notifikasi.
- **Prioritas:** (1) ibadah dan meeting, (2) tenggat dan tagihan, (3) minum dan kebiasaan.
- **Aturan:** jam tenang bisa diatur; yang terlewat masuk daftar tertunda, tidak berbunyi berulang.

### 7. Waktu ibadah (P1)

- **Data:** lokasi, metode hitung, koreksi menit, jadwal sholat, jadwal sholawat.
- **Aksi:** tandai sudah sholat, hitung sholawat.
- **Reminder:** sebelum dan saat waktu masuk, dengan hitung mundur.
- **Teknis:** library adhan bisa menghitung offline. Cocokkan hasilnya dengan jadwal Kemenag.

### 8. Minum dan liter tracker (P1)

- **Data:** target harian (kamu tentukan), ukuran gelas, jam aktif, catatan minum.
- **Aksi:** tambah sekali ketuk, batalkan, ubah target.
- **Reminder:** berkala pada jam aktif, berhenti setelah target tercapai.
- **Laporan:** liter hari ini, riwayat 7 hari.

## Fitur tambahan (nomor 10)

| Fitur | Fungsi | Prioritas |
| --- | --- | --- |
| Ringkasan pagi dan malam | Agenda hari ini, lalu apa yang selesai | P2 |
| Pencarian dan perintah cepat | Cari atau tambah apa saja dari satu tempat | P2 |
| Habit tracker | Olahraga, baca, tidur | P2 |
| Review mingguan | Task, uang, ibadah, fokus dalam satu rekap | P2 |
| Dokumen penting | Pengingat masa berlaku SIM, STNK, pajak, paspor | P2 |
| Tracker portofolio kerja | Proyek, progres, bahan showcase | P3 |

## Urutan rilis

1. Fondasi, task, mesin reminder, daily reminder.
2. Ibadah, minum, Pomodoro, kalender.
3. Keuangan keluarga.
4. Catatan ide dan fitur P2.
5. Trading tools dan fitur P3.

## Keputusan yang perlu kamu ambil

- [ ] Dipakai sendiri, atau pasangan juga bisa mencatat keuangan?
- [ ] Data cukup di satu perangkat, atau sinkron antar perangkat?
- [ ] Instrumen trading apa yang diikuti?
- [ ] Pengingat sholawat berdasarkan jam tetap atau setelah sholat?
- [ ] Backend memakai apa?
