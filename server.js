const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Inisialisasi Database SQLite (persib.db)
const db = new sqlite3.Database(path.join(__dirname, 'persib.db'), (err) => {
  if (err) {
    console.error('Gagal membuka database SQLite:', err.message);
  } else {
    console.log('Terhubung ke database SQLite (persib.db)');
    initDatabase();
  }
});

function initDatabase() {
  db.serialize(() => {
    // Tabel Ucapan Bobotoh
    db.run(`
      CREATE TABLE IF NOT EXISTS wishes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        city TEXT NOT NULL,
        message TEXT NOT NULL,
        likes INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Tabel Apresiasi Pemain
    db.run(`
      CREATE TABLE IF NOT EXISTS player_claps (
        player_id TEXT PRIMARY KEY,
        claps INTEGER DEFAULT 0
      )
    `);

    // Seed data awal ucapan jika masih kosong
    db.get('SELECT COUNT(*) AS count FROM wishes', (err, row) => {
      if (!err && row && row.count === 0) {
        const stmt = db.prepare('INSERT INTO wishes (name, city, message, likes) VALUES (?, ?, ?, ?)');
        stmt.run('Kang Dedi', 'Bandung', 'Wilujeng tepang taun ka-108 Persib Bandung! Terus bawa harum nama Jawa Barat di Liga Super dan Asia!', 24);
        stmt.run('Teh Rina', 'Cianjur', 'Dari Cianjur selalu setia mendukung Pangeran Biru. Jaya terus Maung Bandung!', 18);
        stmt.run('Mang Ujang', 'Garut', 'Bangga melihat perjalanan dari 1919 sampai hattrick juara. Biru di hati selamanya!', 15);
        stmt.finalize();
      }
    });

    // Seed data awal apresiasi pemain jika masih kosong
    const initialClaps = [
      ['marc-klok', 108],
      ['thom-haye', 95],
      ['beckham-putra', 120],
      ['teja-paku-alam', 88],
      ['sandy-walsh', 92],
      ['ciro-alves', 114],
      ['david-da-silva', 130]
    ];
    const clapStmt = db.prepare('INSERT OR IGNORE INTO player_claps (player_id, claps) VALUES (?, ?)');
    for (const [id, count] of initialClaps) {
      clapStmt.run(id, count);
    }
    clapStmt.finalize();
  });
}

// --- API ENDPOINTS ---

// Ambil semua ucapan Bobotoh
app.get('/api/wishes', (req, res) => {
  db.all('SELECT * FROM wishes ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Tambah ucapan baru
app.post('/api/wishes', (req, res) => {
  const { name, city, message } = req.body;
  if (!name || !city || !message) {
    return res.status(400).json({ error: 'Nama, kota, dan ucapan wajib diisi.' });
  }
  db.run(
    'INSERT INTO wishes (name, city, message, likes) VALUES (?, ?, ?, 1)',
    [name.trim().slice(0, 40), city.trim().slice(0, 40), message.trim().slice(0, 240)],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get('SELECT * FROM wishes WHERE id = ?', [this.lastID], (err2, row) => {
        if (err2) return res.status(500).json({ error: err2.message });
        res.status(201).json(row);
      });
    }
  );
});

// Like ucapan Bobotoh
app.post('/api/wishes/:id/like', (req, res) => {
  const id = Number(req.params.id);
  db.run('UPDATE wishes SET likes = likes + 1 WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Ucapan tidak ditemukan.' });
    db.get('SELECT * FROM wishes WHERE id = ?', [id], (err2, row) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.json(row);
    });
  });
});

// Ambil semua jumlah apresiasi pemain
app.get('/api/claps', (req, res) => {
  db.all('SELECT * FROM player_claps', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const map = {};
    rows.forEach((r) => { map[r.player_id] = r.claps; });
    res.json(map);
  });
});

// Tambah apresiasi untuk pemain
app.post('/api/players/:id/clap', (req, res) => {
  const playerId = req.params.id;
  db.run(
    'INSERT INTO player_claps (player_id, claps) VALUES (?, 1) ON CONFLICT(player_id) DO UPDATE SET claps = claps + 1',
    [playerId],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get('SELECT * FROM player_claps WHERE player_id = ?', [playerId], (err2, row) => {
        if (err2) return res.status(500).json({ error: err2.message });
        res.json(row);
      });
    }
  );
});

// Jalankan server
app.listen(PORT, () => {
  console.log(`Server Persib Anniversary berjalan di http://localhost:${PORT}`);
});
