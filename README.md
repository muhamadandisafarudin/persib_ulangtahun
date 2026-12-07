# Web Ulang Tahun Persib Bandung (Full-Stack: Express + SQLite)

Proyek ini terdiri dari frontend responsif (HTML, Tailwind CSS, JavaScript) serta backend **Node.js + Express** dan database **SQLite** (`persib.db`) untuk menyimpan ucapan Bobotoh dan apresiasi pemain secara permanen.

## Struktur Folder
- `package.json` — Daftar library (`express`, `sqlite3`, `cors`)
- `server.js` — Server backend & API REST + inisialisasi database `persib.db`
- `public/index.html` — Halaman web utama
- `public/assets/stadium-hero.jpg` — Gambar latar stadion hero

## Cara Menjalankan di Laptop
1. Pastikan **Node.js** sudah terinstal (`node -v`).
2. Buka terminal/CMD di folder ini, lalu jalankan:
   ```bash
   npm install
   ```
3. Jalankan server:
   ```bash
   npm start
   ```
4. Buka browser dan kunjungi:
   `http://localhost:3000`
