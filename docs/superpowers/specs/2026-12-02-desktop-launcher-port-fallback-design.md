# Desktop Launcher Port Fallback Design

## Context

`scripts/launch-desktop.sh` dipanggil oleh `~/.local/share/applications/rayeearc.desktop`.
Skrip saat ini memakai `PORT="${PORT:-3000}"`, lalu menyalakan `react-router-serve` dan membuka Chrome app window di `http://localhost:${PORT}/`.

Masalah: port 3000 bukan port khusus projek. Saat shortcut dibuka, aplikasi harus memakai port 3009 bila bebas, dan otomatis naik ke port berikutnya bila 3009 dipakai.

## Scope

Perubahan hanya di `scripts/launch-desktop.sh`.
File `.desktop`, `package.json`, `vite.config.ts`, dan kode aplikasi tidak diubah.

## Decisions

- Port awal: `3009`.
- Batas atas pencarian: `3029` (21 kandidat: 3009-3029).
- Env `PORT` tetap dihormati sebagai awal pencarian. Jika tidak di-set, awalnya `3009`.
- Port dianggap dipakai bila koneksi TCP ke `127.0.0.1:$port` berhasil.
- Port pertama yang bebas dipakai. Jika tidak ada, skrip menulis error ke stderr dan `exit 1`.
- URL dihitung setelah port terpilih: `http://localhost:${PORT}/`.
- Chrome tetap membuka root site, bukan path `/rayeearc`. `/rayeearc` berarti direktori projek, bukan URL path.

## Behavior

1. Skrip menentukan `START_PORT="${PORT:-3009}"` dan `MAX_PORT=3029`.
2. Skrip berulang dari `START_PORT` sampai `MAX_PORT`.
3. Untuk tiap kandidat, skrip mencoba koneksi TCP lokal.
4. Koneksi berarti port dipakai; skrip lanjut ke kandidat berikutnya.
5. Koneksi gagal berarti port bebas; skrip menetapkan `PORT` ke kandidat itu dan berhenti mencari.
6. Skrip menetapkan `URL` dari `PORT` terpilih.
7. Skrip melakukan build bila `build/server/index.js` belum ada.
8. Skrip menyalakan `react-router-serve`, menunggu server merespons, lalu membuka Chrome app window.
9. Alur cleanup yang sudah ada tetap dipakai.

## Error handling

- Semua port 3009-3029 dipakai: skrip menulis pesan yang menyebut rentang port ke stderr, lalu `exit 1`. Tidak ada server atau Chrome yang dijalankan.
- Server mati sebelum ready: perilaku `exit 1` yang sudah ada tetap dipakai.
- `PORT` dari environment bukan angka: skrip tetap mencoba kandidat itu; loop `/dev/tcp` akan gagal dan naik ke port berikutnya. Tidak ada validasi angka tambahan karena ini bukan kebutuhan shortcut normal.

## Testing

- `bash -n scripts/launch-desktop.sh`.
- Uji aturan pilih port dengan salinan skrip di `/tmp`; ganti perintah Chrome absolut dengan `echo` supaya tidak membuka jendela.
- Uji port 3009 bebas: salinan skrip memilih 3009 dan URL `http://localhost:3009/`.
- Uji port 3009 dipakai listener buatan: salinan skrip memilih 3010 dan URL `http://localhost:3010/`.
- Uji semua port 3009-3029 dipakai: salinan skrip keluar dengan error dan tidak menyalakan server.
- Tidak menjalankan Chrome sungguhan saat uji agar desktop user tidak terganggu.

## Out of scope

- PWA manifest, base path React Router, dan routing `/rayeearc`.
- Perubahan ikon desktop atau `StartupWMClass`.
- Penanganan bentrokan port setelah server berjalan.

## Self-review

- Tidak ada placeholder atau `TODO`.
- Rentang port, URL, dan perilaku error konsisten di seluruh bagian.
- Scope satu file dan cocok untuk satu rencana implementasi.
- Intent user sudah diklarifikasi: scan naik dari 3009 dan buka root site.
