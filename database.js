const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');

let dbPath = path.join(__dirname, 'mom_database.db');
let db;
try {
  fs.accessSync(__dirname, fs.constants.W_OK);
  db = new DatabaseSync(dbPath);
} catch (err) {
  dbPath = path.join(os.tmpdir(), 'mom_database.db');
  db = new DatabaseSync(dbPath);
}

// Enable WAL mode & foreign keys
db.exec('PRAGMA foreign_keys = ON;');

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nip TEXT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL, -- 'admin', 'pimpinan', 'notulis', 'peserta'
      department TEXT,
      position TEXT,
      avatar TEXT,
      signature TEXT
    );

    CREATE TABLE IF NOT EXISTS meetings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      doc_number TEXT,
      title TEXT NOT NULL,
      category TEXT DEFAULT 'Koordinasi',
      classification TEXT DEFAULT 'Biasa',
      meeting_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      location_type TEXT DEFAULT 'offline',
      location_detail TEXT,
      agenda TEXT,
      notes TEXT,
      decisions TEXT,
      status TEXT DEFAULT 'draft',
      review_notes TEXT,
      approved_by INTEGER,
      approved_at TEXT,
      qr_code TEXT,
      signature TEXT,
      created_by INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (approved_by) REFERENCES users(id),
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS attendees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      meeting_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      status TEXT DEFAULT 'pending',
      notes TEXT,
      FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS action_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      meeting_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      pic_id INTEGER NOT NULL,
      due_date TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      completed_at TEXT,
      FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE,
      FOREIGN KEY (pic_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS meeting_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      meeting_id INTEGER NOT NULL,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      file_size INTEGER,
      uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);

  // Ensure completion_notes & proof_file columns exist on action_items
  try {
    db.prepare('ALTER TABLE action_items ADD COLUMN completion_notes TEXT').run();
  } catch (e) {
    // Column already exists
  }
  try {
    db.prepare('ALTER TABLE action_items ADD COLUMN proof_file TEXT').run();
  } catch (e) {}

  // Ensure signature & signed_at columns exist on attendees for mobile digital presence
  try {
    db.prepare('ALTER TABLE attendees ADD COLUMN signature TEXT').run();
  } catch (e) {}
  try {
    db.prepare('ALTER TABLE attendees ADD COLUMN signed_at TEXT').run();
  } catch (e) {}

  // Check if users need seeding
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount === 0) {
    console.log('Menginisialisasi data akun peran netral & template draf...');
    
    // 1. Akun Pengguna Netral (Berdasarkan Peran/Role Fungsional)
    const insertUser = db.prepare(`
      INSERT INTO users (nip, name, email, role, department, position, avatar) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertUser.run('-', 'Pimpinan Rapat', 'pimpinan@kantor.id', 'pimpinan', '-', 'Pimpinan / Peninjau Rapat', 'PR');
    insertUser.run('-', 'Notulis Rapat', 'notulis@kantor.id', 'notulis', '-', 'Notulis & Pencatat', 'NR');
    insertUser.run('-', 'Peserta Rapat 1', 'peserta1@kantor.id', 'peserta', '-', 'Anggota / Peserta Rapat', 'P1');
    insertUser.run('-', 'Peserta Rapat 2', 'peserta2@kantor.id', 'peserta', '-', 'Anggota / Peserta Rapat', 'P2');
    insertUser.run('-', 'Administrator Sistem', 'admin@kantor.id', 'admin', '-', 'Pengelola Sistem', 'ADM');

    // 2. Rapat Template Draf (Bukan data karangan, status murni Draf Awal)
    const today = new Date().toISOString().split('T')[0];
    const insertMeeting = db.prepare(`
      INSERT INTO meetings (
        doc_number, title, category, classification, meeting_date, start_time, end_time, 
        location_type, location_detail, agenda, notes, decisions, 
        status, review_notes, approved_by, approved_at, qr_code, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insertMeeting.run(
      'MOM/DRAF/001',
      '[Contoh Draf] Rapat Koordinasi Internal',
      'Koordinasi',
      'Biasa',
      today,
      '09:00',
      '10:00',
      'offline',
      'Ruang Rapat (Dapat disesuaikan)',
      '1. Pembahasan agenda rapat (sesuaikan dengan topik)\n2. Sesi diskusi dan koordinasi\n3. Penentuan tugas tindak lanjut',
      '[Contoh Format Catatan Pembahasan]\n\nBagian ini digunakan untuk mencatat jalannya diskusi saat rapat berlangsung. Notulis dapat mengetik rangkuman pembahasan di sini atau menggunakan tombol Dikte Suara (mikrofon) untuk mencatat ucapan secara otomatis.',
      '[Contoh Format Keputusan Akhir]\n\nTuliskan butir-butir kesepakatan atau keputusan final yang disetujui bersama oleh peserta rapat.',
      'draft',
      null,
      null,
      null,
      null,
      2
    );

    const meetingId = result.lastInsertRowid;

    // 3. Attendees (Presensi)
    const insertAttendee = db.prepare(`
      INSERT INTO attendees (meeting_id, user_id, status, notes) VALUES (?, ?, ?, ?)
    `);
    insertAttendee.run(meetingId, 1, 'hadir', '');
    insertAttendee.run(meetingId, 2, 'hadir', '');
    insertAttendee.run(meetingId, 3, 'hadir', '');
    insertAttendee.run(meetingId, 4, 'hadir', '');

    // 4. Action Items (Contoh format panduan tugas)
    const insertActionItem = db.prepare(`
      INSERT INTO action_items (meeting_id, title, description, pic_id, due_date, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertActionItem.run(
      meetingId, 
      '[Contoh Tugas] Menyiapkan materi laporan hasil rapat', 
      'Contoh pengisian tugas: uraikan deskripsi pekerjaan yang perlu diselesaikan setelah rapat.', 
      3, 
      today, 
      'pending'
    );

    console.log('Inisialisasi data template netral berhasil!');
  }
}

initDatabase();

module.exports = db;
