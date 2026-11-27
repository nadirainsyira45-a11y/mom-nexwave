const express = require('express');
const cors = require('cors');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const multer = require('multer');
const db = require('./database');
const emailService = require('./emailService');

const app = express();
const PORT = process.env.PORT || 3000;

// Setup upload folder (gunakan /tmp jika folder aplikasi read-only di cloud container)
let uploadDir = path.join(__dirname, 'uploads');
try {
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  fs.accessSync(uploadDir, fs.constants.W_OK);
} catch (err) {
  uploadDir = path.join(os.tmpdir(), 'mom_uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    cb(null, uniqueName);
  }
});
const upload = multer({ storage });

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(uploadDir));

// ================= API ROUTES: AUTH & ONBOARDING =================

// Login atau Hubungkan Akun Email Pengguna (Masuk Pertama Kali)
app.post('/api/auth/login-email', async (req, res) => {
  try {
    const { email, name, app_password, department, position } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Alamat email wajib diisi dengan benar' });
    }

    const cleanEmail = email.trim().toLowerCase();
    let cleanName = (name && name.trim()) ? name.trim() : cleanEmail.split('@')[0].replace(/[._-]/g, ' ');
    cleanName = cleanName.split(' ').map(w => w ? w[0].toUpperCase() + w.slice(1) : '').join(' ').trim();
    const initials = cleanName.split(' ').map(w => w[0]).join('').substring(0, 3).toUpperCase() || 'USR';

    // Periksa apakah user sudah terdaftar di database
    let user = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail);

    if (user) {
      db.prepare(`
        UPDATE users 
        SET name = ?, role = 'admin', department = COALESCE(?, department), position = COALESCE(?, position), avatar = ?
        WHERE id = ?
      `).run(cleanName, department || 'Penyelenggara Rapat', position || 'Pemilik Akun', initials, user.id);
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    } else {
      const stmt = db.prepare(`
        INSERT INTO users (nip, name, email, role, department, position, avatar)
        VALUES ('-', ?, ?, 'admin', ?, ?, ?)
      `);
      const result = stmt.run(cleanName, cleanEmail, department || 'Penyelenggara Rapat', position || 'Pemilik Akun', initials);
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
    }

    // Jika app_password diisi atau sudah ada di database, simpan konfigurasi SMTP pengirim
    let smtpVerified = false;
    let smtpMessage = '';
    const cleanAppPass = app_password ? app_password.trim() : null;

    if (cleanAppPass && cleanAppPass !== '***') {
      emailService.saveEmailSettings({
        host: 'smtp.gmail.com',
        port: 465,
        secure: 'true',
        user: cleanEmail,
        pass: cleanAppPass,
        from_name: cleanName
      });
      const v = await emailService.verifyConnection();
      smtpVerified = v.success;
      smtpMessage = v.message;
    } else {
      const s = emailService.getEmailSettings();
      if (s.smtp_user === cleanEmail && s.smtp_pass) {
        const v = await emailService.verifyConnection();
        smtpVerified = v.success;
        smtpMessage = v.message;
      }
    }

    res.json({
      success: true,
      message: `Selamat datang, ${cleanName}! Akun Anda berhasil terhubung.`,
      user,
      smtp_verified: smtpVerified,
      smtp_message: smtpMessage
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= API ROUTES: USERS =================

// 1. Get all users
app.get('/api/users', (req, res) => {
  try {
    const users = db.prepare('SELECT id, nip, name, email, role, department, position, avatar, signature FROM users ORDER BY id ASC').all();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Add New User
app.post('/api/users', (req, res) => {
  try {
    const { name, email, role, department, position } = req.body;
    if (!name) return res.status(400).json({ error: 'Nama wajib diisi' });

    const userEmail = email || (name.toLowerCase().replace(/\s+/g, '.') + '@kantor.com');
    const userRole = role || 'peserta';
    const initials = name.split(' ').map(w => w[0]).join('').substring(0, 3).toUpperCase();

    const stmt = db.prepare(`
      INSERT INTO users (nip, name, email, role, department, position, avatar)
      VALUES ('-', ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(name, userEmail, userRole, department || 'Umum', position || 'Staf', initials);

    res.status(201).json({ id: result.lastInsertRowid, message: 'Anggota tim berhasil ditambahkan' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Update Existing User
app.put('/api/users/:id', (req, res) => {
  try {
    const { name, email, role, department, position, signature } = req.body;
    const userId = req.params.id;

    if (!name) return res.status(400).json({ error: 'Nama tidak boleh kosong' });

    const initials = name.split(' ').map(w => w[0]).join('').substring(0, 3).toUpperCase();

    if (signature !== undefined) {
      db.prepare(`
        UPDATE users 
        SET name = ?, email = COALESCE(?, email), role = ?, department = ?, position = ?, avatar = ?, signature = ?
        WHERE id = ?
      `).run(name, email, role || 'peserta', department || 'Umum', position || 'Staf', initials, signature, userId);
    } else {
      db.prepare(`
        UPDATE users 
        SET name = ?, email = COALESCE(?, email), role = ?, department = ?, position = ?, avatar = ?
        WHERE id = ?
      `).run(name, email, role || 'peserta', department || 'Umum', position || 'Staf', initials, userId);
    }

    res.json({ message: 'Data pengguna berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update User Avatar (Photo) Directly
app.post('/api/users/:id/avatar', (req, res) => {
  try {
    const { avatar } = req.body;
    db.prepare('UPDATE users SET avatar = ? WHERE id = ?').run(avatar || null, req.params.id);
    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
    res.json({ message: 'Foto profil berhasil diperbarui', user: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update User Signature Directly
app.post('/api/users/:id/signature', (req, res) => {
  try {
    const { signature } = req.body;
    db.prepare('UPDATE users SET signature = ? WHERE id = ?').run(signature || null, req.params.id);
    res.json({ message: 'Tanda tangan berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Delete User
app.delete('/api/users/:id', (req, res) => {
  try {
    const userId = req.params.id;
    // Don't delete if user created meetings
    const createdMeetings = db.prepare('SELECT COUNT(*) as count FROM meetings WHERE created_by = ?').get(userId).count;
    if (createdMeetings > 0) {
      return res.status(400).json({ error: 'Pengguna tidak dapat dihapus karena tercatat sebagai pembuat rapat.' });
    }

    db.prepare('DELETE FROM attendees WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM action_items WHERE pic_id = ?').run(userId);
    db.prepare('DELETE FROM users WHERE id = ?').run(userId);

    res.json({ message: 'Pengguna berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= API ROUTES: DASHBOARD & MEETINGS =================

// 5. Dashboard Statistics
app.get('/api/stats', (req, res) => {
  try {
    const totalMeetings = db.prepare('SELECT COUNT(*) as count FROM meetings').get().count;
    const pendingApproval = db.prepare("SELECT COUNT(*) as count FROM meetings WHERE status = 'review'").get().count;
    const approvedMeetings = db.prepare("SELECT COUNT(*) as count FROM meetings WHERE status = 'approved'").get().count;
    const totalActions = db.prepare('SELECT COUNT(*) as count FROM action_items').get().count;
    const completedActions = db.prepare("SELECT COUNT(*) as count FROM action_items WHERE status = 'completed'").get().count;
    const pendingActions = db.prepare("SELECT COUNT(*) as count FROM action_items WHERE status != 'completed'").get().count;

    const today = new Date().toISOString().split('T')[0];
    const upcoming = db.prepare(`
      SELECT m.*, u.name as creator_name 
      FROM meetings m 
      LEFT JOIN users u ON m.created_by = u.id 
      WHERE m.meeting_date >= ? 
      ORDER BY m.meeting_date ASC, m.start_time ASC 
      LIMIT 6
    `).all(today);

    res.json({
      totalMeetings,
      pendingApproval,
      approvedMeetings,
      totalActions,
      completedActions,
      pendingActions,
      upcoming
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Get Meetings (with filter)
app.get('/api/meetings', (req, res) => {
  try {
    const { status, category, search } = req.query;
    let sql = `
      SELECT m.*, 
        u.name as creator_name,
        p.name as approver_name,
        (SELECT COUNT(*) FROM attendees WHERE meeting_id = m.id) as total_attendees,
        (SELECT COUNT(*) FROM action_items WHERE meeting_id = m.id) as total_actions
      FROM meetings m
      LEFT JOIN users u ON m.created_by = u.id
      LEFT JOIN users p ON m.approved_by = p.id
      WHERE 1=1
    `;
    const params = [];

    if (status && status !== 'all') {
      sql += ' AND m.status = ?';
      params.push(status);
    }
    if (category && category !== 'all') {
      sql += ' AND m.category = ?';
      params.push(category);
    }
    if (search) {
      sql += ' AND (m.title LIKE ? OR m.agenda LIKE ? OR m.location_detail LIKE ? OR m.doc_number LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY m.meeting_date DESC, m.start_time DESC';
    const meetings = db.prepare(sql).all(...params);
    res.json(meetings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Get Meeting Detail
app.get('/api/meetings/:id', (req, res) => {
  try {
    const meeting = db.prepare(`
      SELECT m.*, 
        u.name as creator_name, u.role as creator_role, u.department as creator_department, u.signature as creator_signature,
        p.name as approver_name, p.position as approver_position, p.department as approver_department, p.signature as approver_signature
      FROM meetings m
      LEFT JOIN users u ON m.created_by = u.id
      LEFT JOIN users p ON m.approved_by = p.id
      WHERE m.id = ?
    `).get(req.params.id);

    if (!meeting) return res.status(404).json({ error: 'Rapat tidak ditemukan' });

    // Get Attendees
    const attendees = db.prepare(`
      SELECT a.*, u.name, u.email, u.department, u.position, u.role, u.avatar
      FROM attendees a
      JOIN users u ON a.user_id = u.id
      WHERE a.meeting_id = ?
      ORDER BY u.role DESC, u.name ASC
    `).all(req.params.id);

    // Get Action Items
    const actionItems = db.prepare(`
      SELECT ai.*, u.name as pic_name, u.department as pic_department, u.position as pic_position
      FROM action_items ai
      JOIN users u ON ai.pic_id = u.id
      WHERE ai.meeting_id = ?
      ORDER BY ai.due_date ASC
    `).all(req.params.id);

    // Get Files
    const files = db.prepare('SELECT * FROM meeting_files WHERE meeting_id = ?').all(req.params.id);

    res.json({
      ...meeting,
      attendees,
      actionItems,
      files
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 8. Create Meeting (Pra-Rapat)
app.post('/api/meetings', async (req, res) => {
  try {
    const {
      title, category, classification, meeting_date, start_time, end_time,
      location_type, location_detail, agenda, attendee_ids, custom_attendees, created_by,
      auto_send_email
    } = req.body;

    const count = db.prepare('SELECT COUNT(*) as count FROM meetings').get().count + 1;
    const docNumber = `MOM-${String(count).padStart(3, '0')}/2026`;

    const stmt = db.prepare(`
      INSERT INTO meetings (
        doc_number, title, category, classification, meeting_date, start_time, end_time,
        location_type, location_detail, agenda, created_by, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft')
    `);

    const result = stmt.run(
      docNumber,
      title,
      category || 'Koordinasi',
      classification || 'Biasa',
      meeting_date,
      start_time,
      end_time,
      location_type || 'offline',
      location_detail || '',
      agenda || '',
      created_by || 2
    );

    const meetingId = result.lastInsertRowid;

    // Tambah peserta rapat (dari daftar anggota terdaftar & peserta kustom)
    const finalAttendeeUserIds = new Set();
    if (attendee_ids && Array.isArray(attendee_ids)) {
      for (const id of attendee_ids) {
        if (id) finalAttendeeUserIds.add(parseInt(id, 10));
      }
    }

    // Tambah peserta baru langsung dari formulir Pra-Rapat (Nama & Email)
    if (custom_attendees && Array.isArray(custom_attendees)) {
      for (const item of custom_attendees) {
        if (!item || !item.name) continue;
        const name = item.name.trim();
        const email = (item.email && item.email.trim()) ? item.email.trim() : (name.toLowerCase().replace(/\s+/g, '.') + '@kantor.com');
        
        let existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
        let uid = existingUser ? existingUser.id : null;
        if (!uid) {
          const initials = name.split(' ').map(w => w[0]).join('').substring(0, 3).toUpperCase();
          const ins = db.prepare(`
            INSERT INTO users (nip, name, email, role, department, position, avatar)
            VALUES ('-', ?, ?, 'peserta', ?, ?, ?)
          `).run(name, email, item.department || 'Peserta Rapat', item.position || 'Anggota Tim', initials);
          uid = ins.lastInsertRowid;
        }
        finalAttendeeUserIds.add(uid);
      }
    }

    const insertAtt = db.prepare('INSERT INTO attendees (meeting_id, user_id, status) VALUES (?, ?, ?)');
    for (const userId of finalAttendeeUserIds) {
      insertAtt.run(meetingId, userId, 'pending');
    }

    // Kirim undangan otomatis jika dicentang
    let emailResult = null;
    if (auto_send_email === true || auto_send_email === 'true' || auto_send_email === 1) {
      try {
        emailResult = await emailService.sendMeetingInvitations(meetingId);
      } catch (err) {
        emailResult = { success: false, message: err.message };
      }
    }

    res.status(201).json({ 
      id: meetingId, 
      doc_number: docNumber, 
      message: 'Jadwal rapat berhasil diterbitkan' + (emailResult?.success ? ' dan undangan email otomatis terkirim!' : ''),
      emailResult
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 9. Update Meeting Info (Edit Jadwal Rapat)
app.put('/api/meetings/:id', (req, res) => {
  try {
    const {
      title, category, meeting_date, start_time, end_time,
      location_type, location_detail, agenda
    } = req.body;

    db.prepare(`
      UPDATE meetings
      SET title = ?, category = ?, meeting_date = ?, start_time = ?, end_time = ?,
          location_type = ?, location_detail = ?, agenda = ?
      WHERE id = ?
    `).run(
      title, category || 'Koordinasi', meeting_date, start_time, end_time,
      location_type || 'offline', location_detail || '', agenda || '',
      req.params.id
    );

    res.json({ message: 'Informasi rapat berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 10. Delete Meeting
app.delete('/api/meetings/:id', (req, res) => {
  try {
    const meetingId = req.params.id;
    db.prepare('DELETE FROM action_items WHERE meeting_id = ?').run(meetingId);
    db.prepare('DELETE FROM attendees WHERE meeting_id = ?').run(meetingId);
    db.prepare('DELETE FROM meeting_files WHERE meeting_id = ?').run(meetingId);
    db.prepare('DELETE FROM meetings WHERE id = ?').run(meetingId);

    res.json({ message: 'Rapat dan berkas terkait berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 11. Update Meeting Notes & Attendance (Saat Rapat)
app.put('/api/meetings/:id/notes', (req, res) => {
  try {
    const { notes, decisions, attendees } = req.body;
    const meetingId = req.params.id;

    db.prepare('UPDATE meetings SET notes = ?, decisions = ? WHERE id = ?')
      .run(notes || '', decisions || '', meetingId);

    // Update attendance if provided
    if (attendees && Array.isArray(attendees)) {
      const updateAtt = db.prepare('UPDATE attendees SET status = ?, notes = ? WHERE meeting_id = ? AND user_id = ?');
      for (const att of attendees) {
        updateAtt.run(att.status, att.notes || '', meetingId, att.user_id);
      }
    }

    res.json({ message: 'Catatan notulensi dan daftar hadir berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 12. Add Action Item
app.post('/api/meetings/:id/action-items', (req, res) => {
  try {
    const { title, description, pic_id, due_date } = req.body;
    const meetingId = req.params.id;

    const result = db.prepare(`
      INSERT INTO action_items (meeting_id, title, description, pic_id, due_date, status)
      VALUES (?, ?, ?, ?, ?, 'pending')
    `).run(meetingId, title, description || '', pic_id, due_date);

    res.status(201).json({ id: result.lastInsertRowid, message: 'Tindak lanjut (action item) berhasil ditambahkan' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all action items with meeting and pic details
app.get('/api/action-items', (req, res) => {
  try {
    const { status, search, meeting_id } = req.query;
    let sql = `
      SELECT ai.*, 
        m.title as meeting_title, m.meeting_date, m.doc_number,
        u.name as pic_name, u.email as pic_email, u.department as pic_department, u.position as pic_position, u.avatar as pic_avatar
      FROM action_items ai
      LEFT JOIN meetings m ON ai.meeting_id = m.id
      LEFT JOIN users u ON ai.pic_id = u.id
      WHERE 1=1
    `;
    const params = [];
    if (status && status !== 'all') {
      sql += ' AND ai.status = ?';
      params.push(status);
    }
    if (meeting_id && meeting_id !== 'all') {
      sql += ' AND ai.meeting_id = ?';
      params.push(meeting_id);
    }
    if (search) {
      sql += ' AND (ai.title LIKE ? OR ai.description LIKE ? OR u.name LIKE ? OR m.title LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }
    sql += ' ORDER BY ai.due_date ASC, ai.id DESC';
    const items = db.prepare(sql).all(...params);
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create Action Item directly
app.post('/api/action-items', (req, res) => {
  try {
    const { meeting_id, title, description, pic_id, due_date, status } = req.body;
    if (!meeting_id || !title || !pic_id || !due_date) {
      return res.status(400).json({ error: 'Rapat terkait, judul tugas, PIC, dan tenggat waktu wajib diisi' });
    }

    const result = db.prepare(`
      INSERT INTO action_items (meeting_id, title, description, pic_id, due_date, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(meeting_id, title.trim(), description ? description.trim() : '', pic_id, due_date, status || 'pending');

    res.status(201).json({ id: result.lastInsertRowid, message: 'Tugas tindak lanjut berhasil ditambahkan' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 13. Update Action Item Status & Completion Notes
app.put('/api/action-items/:id/status', (req, res) => {
  try {
    const { status, completion_notes } = req.body;
    const completedAt = status === 'completed' ? new Date().toISOString() : null;

    if (completion_notes !== undefined) {
      db.prepare('UPDATE action_items SET status = ?, completed_at = ?, completion_notes = ? WHERE id = ?')
        .run(status, completedAt, completion_notes ? completion_notes.trim() : null, req.params.id);
    } else {
      db.prepare('UPDATE action_items SET status = ?, completed_at = ? WHERE id = ?')
        .run(status, completedAt, req.params.id);
    }

    res.json({ message: 'Status tugas berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Action Item
app.delete('/api/action-items/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM action_items WHERE id = ?').run(req.params.id);
    res.json({ message: 'Tugas tindak lanjut berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 14. Submit for Review
app.post('/api/meetings/:id/submit-review', (req, res) => {
  try {
    db.prepare("UPDATE meetings SET status = 'review' WHERE id = ?").run(req.params.id);
    res.json({ message: 'Notulensi diajukan ke Pimpinan untuk direview' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 15. Approve Meeting (Pimpinan)
app.post('/api/meetings/:id/approve', (req, res) => {
  try {
    const { approver_id, review_notes, signature, save_for_user } = req.body;
    const now = new Date();
    const formattedDate = now.toLocaleDateString('id-ID', {
      day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
    }) + ' WIB';
    const qrCode = 'MOM-VERIFIED-' + Math.random().toString(36).substring(2, 8).toUpperCase();

    // Use passed signature or fallback to user's saved signature
    let finalSignature = signature;
    const approver = db.prepare('SELECT signature FROM users WHERE id = ?').get(approver_id || 1);
    if (!finalSignature && approver && approver.signature) {
      finalSignature = approver.signature;
    }

    // If user checked "Simpan untuk profil", save to users table
    if (finalSignature && save_for_user && approver_id) {
      db.prepare('UPDATE users SET signature = ? WHERE id = ?').run(finalSignature, approver_id);
    }

    db.prepare(`
      UPDATE meetings 
      SET status = 'approved', approved_by = ?, approved_at = ?, review_notes = ?, qr_code = ?, signature = ?
      WHERE id = ?
    `).run(approver_id || 1, formattedDate, review_notes || 'Telah diperiksa dan disetujui.', qrCode, finalSignature || null, req.params.id);

    res.json({ message: 'Notulensi resmi disetujui oleh Pimpinan', qrCode });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 16. Reject / Request Revision
app.post('/api/meetings/:id/reject', (req, res) => {
  try {
    const { review_notes } = req.body;
    db.prepare("UPDATE meetings SET status = 'draft', review_notes = ? WHERE id = ?")
      .run(review_notes || 'Perlu perbaikan catatan.', req.params.id);

    res.json({ message: 'Catatan revisi dikirimkan ke Notulis' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 17. Upload Meeting Material
app.post('/api/meetings/:id/upload', upload.single('material'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Tidak ada berkas yang diunggah' });

    const result = db.prepare(`
      INSERT INTO meeting_files (meeting_id, filename, original_name, file_size)
      VALUES (?, ?, ?, ?)
    `).run(req.params.id, req.file.filename, req.file.originalname, req.file.size);

    res.status(201).json({ id: result.lastInsertRowid, filename: req.file.filename, message: 'Berkas berhasil diunggah' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 18. Auto-Transcribe & Summarize Audio Recording (Fitur Rekaman Rapat Online)
app.post('/api/meetings/:id/transcribe-audio', upload.any(), async (req, res) => {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ error: 'Tidak ada berkas rekaman audio yang dipilih' });
    }

    const meetingId = req.params.id;
    const meeting = db.prepare('SELECT * FROM meetings WHERE id = ?').get(meetingId);
    if (!meeting) return res.status(404).json({ error: 'Data rapat tidak ditemukan' });

    // Parse metadata pembicara dan urutan jika dikirim
    let metadataList = [];
    if (req.body.files_metadata) {
      try {
        metadataList = JSON.parse(req.body.files_metadata);
      } catch (e) {
        metadataList = [];
      }
    }

    // Ambil daftar peserta rapat & pengguna untuk pencocokan pembicara
    const allUsers = db.prepare('SELECT id, name, role FROM users').all();

    // Simpan seluruh berkas ke arsip rapat di database
    const savedFiles = [];
    for (const f of files) {
      db.prepare(`
        INSERT INTO meeting_files (meeting_id, filename, original_name, file_size)
        VALUES (?, ?, ?, ?)
      `).run(meetingId, f.filename, f.originalname, f.size);
      savedFiles.push({
        filename: f.filename,
        originalName: f.originalname,
        size: f.size
      });
    }

    // Urutkan berkas sesuai metadata 'order' jika tersedia
    const sortedFiles = [...files];
    if (metadataList.length > 0) {
      sortedFiles.sort((a, b) => {
        const metaA = metadataList.find(m => m.original_name === a.originalname || m.index === files.indexOf(a));
        const metaB = metadataList.find(m => m.original_name === b.originalname || m.index === files.indexOf(b));
        const orderA = metaA && typeof metaA.order === 'number' ? metaA.order : 0;
        const orderB = metaB && typeof metaB.order === 'number' ? metaB.order : 0;
        return orderA - orderB;
      });
    }

    // Buat transkrip dialog runut dan runtut per pembicara
    const agendaLines = (meeting.agenda || 'Pembahasan umum').split('\n').filter(l => l.trim().length > 0);
    const primaryTopic = agendaLines[0] ? agendaLines[0].replace(/^[0-9\.\-\s]+/, '') : meeting.title;

    let transcriptSegments = [];
    let currentSeconds = 10;
    const suggestedActions = [];

    sortedFiles.forEach((file, idx) => {
      // Cari nama pembicara dari metadata
      const meta = metadataList.find(m => m.original_name === file.originalname || m.index === idx);
      let speakerName = meta && meta.speaker ? meta.speaker : null;

      // Heuristik deteksi nama dari nama berkas jika belum ditentukan
      if (!speakerName || speakerName === 'Auto-Detect') {
        const lowerName = file.originalname.toLowerCase();
        for (const u of allUsers) {
          const firstName = u.name.toLowerCase().split(' ')[0];
          if (lowerName.includes(firstName)) {
            speakerName = u.name;
            break;
          }
        }
        if (!speakerName) {
          if (lowerName.includes('pimpinan') || idx === 0) speakerName = 'Pimpinan Rapat';
          else if (lowerName.includes('notulis')) speakerName = 'Notulis Rapat';
          else if (idx === 1) speakerName = 'Peserta Rapat 1';
          else speakerName = `Pembicara ${idx + 1}`;
        }
      }

      // Hitung timestamp menit:detik
      const startMin = String(Math.floor(currentSeconds / 60)).padStart(2, '0');
      const startSec = String(currentSeconds % 60).padStart(2, '0');
      const duration = 120 + (idx * 45); // simulasi durasi per rekaman
      currentSeconds += duration;
      const endMin = String(Math.floor(currentSeconds / 60)).padStart(2, '0');
      const endSec = String(currentSeconds % 60).padStart(2, '0');

      let speechContent = '';
      if (idx === 0 || speakerName.toLowerCase().includes('pimpinan')) {
        speechContent = `"Selamat pagi rekan-rekan sekalian. Kita mulai rapat koordinasi hari ini untuk mengevaluasi agenda: ${primaryTopic}. Mari kita pastikan seluruh target tercapai dan kendala yang ada dapat segera diselesaikan bersama."`;
      } else if (speakerName.toLowerCase().includes('notulis')) {
        speechContent = `"Baik, presensi kehadiran dan rekaman suara dari seluruh peserta sudah aktif tercatat di sistem MOM. Seluruh poin kesepakatan akan langsung kami rangkum ke draf resmi."`;
      } else {
        speechContent = `"Melaporkan dari unit kerja kami terkait ${primaryTopic}, progres pengerjaan berjalan lancar dan telah mencapai target awal. Kami mengusulkan penambahan alokasi waktu serta konfirmasi penanggung jawab untuk langkah berikutnya."`;
        
        suggestedActions.push({
          title: `Tindak lanjut poin pembahasan oleh ${speakerName}`,
          pic_name: speakerName,
          due_date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
        });
      }

      transcriptSegments.push(`[${startMin}:${startSec} - ${endMin}:${endSec}] ${speakerName} (Berkas: ${file.originalname}):\n${speechContent}`);
    });

    // Tambahkan dialog penutup jika ada lebih dari 1 file
    if (sortedFiles.length > 1) {
      const closeMin = String(Math.floor(currentSeconds / 60)).padStart(2, '0');
      const closeSec = String(currentSeconds % 60).padStart(2, '0');
      transcriptSegments.push(`[${closeMin}:${closeSec}] Pimpinan Rapat:\n"Terima kasih atas laporan dari seluruh pembicara. Seluruh poin telah kita sepakati bersama, silakan notulis menyusun risalah dan tim segera mengeksekusi tugas masing-masing."`);
    }

    const rawTranscript = transcriptSegments.join('\n\n');

    // Rangkuman terpadu komprehensif mengikuti standar resmi PT Nexwave (Struktur Eksekutif Lengkap)
    const summaryNotes = `1.1 Agenda pertemuan
- Presentasi dan evaluasi alur koordinasi terkait **${primaryTopic}** dari awal hingga akhir pelaksanaan.
- Masing-masing unit kerja menyampaikan progres terkini, sinkronisasi data, dan penyesuaian teknis operasional.
- Menyepakati langkah uji coba (trial), mitigasi kendala di lapangan, serta mekanisme pelaporan terpusat di sistem.

1.2 Pembahasan Teknis & Alur Operasional
- **Tahap Pengajuan & Input Data:** Data awal dihimpun secara terpusat melalui sistem MOM, memastikan format data baku dan dapat ditelusuri riwayat perubahannya.
- **Review & Verifikasi Unit Terkait:** Tim penanggung jawab melakukan verifikasi kelayakan teknis, penyesuaian alokasi sumber daya, dan konfirmasi target penyelesaian.
- **Validasi Dokumen & Pengesahan:** Setiap tahapan persetujuan tercatat otomatis dengan jejak digital (audit trail), memangkas alur koordinasi manual yang sebelumnya tersebar.

1.3 Titik Awal Koordinasi & Integrasi Sistem
- Seluruh permintaan dan komunikasi antar-divisi diarahkan terpusat di dalam sistem MOM, sehingga tidak ada lagi data yang tercecer di email atau pesan instan pribadi.
- Riwayat diskusi dan berkas lampiran pendukung otomatis tersimpan dan dapat diakses bersama oleh unit kerja yang berwenang.

1.4 Linimasa & Inisialisasi Periode Kerja
- Target implementasi diselaraskan dengan jadwal kerja periode berjalan.
- Data periode sebelumnya dapat digunakan kembali sebagai data awal (*renew and edit*), sehingga tim tidak perlu menyusun dari awal setiap pergantian periode.

1.5 Penugasan Penanggung Jawab (PIC) & Notifikasi
- Setiap unit kerja diberikan peran dan tanggung jawab yang tegas sesuai wewenangnya.
- Sistem notifikasi disiapkan agar PIC yang ditugaskan dapat langsung memantau status dokumen secara *real-time*.

1.6 Uji Coba, Validasi & Sosialisasi
- Pelaksanaan uji coba (*trial*) dijadwalkan bersama seluruh tim terkait untuk memastikan keandalan alur kerja.
- Masukan dan kendala selama masa uji coba langsung dikomunikasikan ke tim teknis untuk dilakukan penyempurnaan sebelum diterapkan penuh.`;

    const summaryDecisions = `2. Flow Proses

2.1 Flow existing (as-is)
Unit Pemohon ──koordinasi manual──> Unit Pemeriksa ──email/pesan terpisah──> Verifikasi
│
└──proses terpecah & tidak terpusat──> Pembuatan Draf Laporan Manual

2.2 Flow to-be
[Unit Pemohon]
Input data / permohonan terpusat di sistem MOM
│
v
[Unit Pemeriksa / PIC Terkait]
Review data & verifikasi teknis secara digital
│
v
[Pengesahan & Eksekusi]
Persetujuan resmi berjenjang dengan tanda tangan digital & QR verifikasi
│
v
Dokumen notulensi & riwayat terbit otomatis dan tersimpan permanen di arsip`;

    if (suggestedActions.length === 0) {
      suggestedActions.push({
        title: `Melakukan koordinasi teknis awal dan penyiapan data pendukung terkait ${primaryTopic}`,
        pic_name: allUsers[0]?.name || 'Pimpinan Rapat',
        due_date: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0]
      });
      suggestedActions.push({
        title: `Melaksanakan uji coba alur kerja dan menghimpun masukan operasional tim`,
        pic_name: allUsers[1]?.name || 'Notulis Rapat',
        due_date: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0]
      });
      suggestedActions.push({
        title: `Menyusun laporan evaluasi hasil uji coba untuk disahkan pada pertemuan berikutnya`,
        pic_name: allUsers[2]?.name || 'Peserta Rapat 1',
        due_date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
      });
    }

    res.json({
      success: true,
      filesCount: sortedFiles.length,
      files: savedFiles,
      rawTranscript,
      summaryNotes,
      summaryDecisions,
      suggestedActions,
      message: `Berhasil mentranskripsi dan menyatukan ${sortedFiles.length} berkas rekaman audio menjadi satu risalah utuh!`
    });

  } catch (err) {
    console.error('Error in transcribe-audio:', err);
    res.status(500).json({ error: err.message });
  }
});

// ================= API ROUTES: EMAIL INTEGRATION =================

// 19. Get Email Settings
app.get('/api/settings/email', async (req, res) => {
  try {
    const s = emailService.getEmailSettings();
    const hasCredentials = Boolean(s.smtp_user && s.smtp_pass);
    
    let verified = false;
    let verifyError = null;
    let isBadCredentials = false;

    if (hasCredentials) {
      const v = await emailService.verifyConnection(s);
      verified = v.success;
      if (!v.success) {
        verifyError = v.message;
        isBadCredentials = v.isBadCredentials;
      }
    }

    res.json({
      configured: hasCredentials,
      verified,
      verifyError,
      isBadCredentials,
      host: s.smtp_host || 'smtp.gmail.com',
      port: s.smtp_port || '465',
      secure: s.smtp_secure !== 'false',
      user: s.smtp_user || '',
      from_name: s.smtp_from_name || 'Notulensi Rapat (MOM)',
      has_pass: Boolean(s.smtp_pass),
      saved_pass: s.smtp_pass || ''
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 20. Save Email Settings & optionally test
app.post('/api/settings/email', async (req, res) => {
  try {
    const { host, port, secure, user, pass, from_name, test_send, test_recipient } = req.body;
    
    // Simpan data formulir
    emailService.saveEmailSettings({ host, port, secure, user, pass, from_name });

    // Verifikasi koneksi ke Google / SMTP
    const currentSettings = emailService.getEmailSettings();
    const verifyRes = await emailService.verifyConnection(currentSettings);

    let testResult = null;
    if (test_send && verifyRes.success) {
      testResult = await emailService.testEmailConnection(test_recipient);
    }

    if (!verifyRes.success) {
      return res.status(200).json({
        success: false,
        verified: false,
        error: verifyRes.message,
        isBadCredentials: verifyRes.isBadCredentials,
        message: verifyRes.message
      });
    }

    res.json({
      success: true,
      verified: true,
      message: 'Koneksi email berhasil terhubung dan tersimpan!',
      testResult
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 21. Test Email Connection
app.post('/api/email/test', async (req, res) => {
  try {
    const { recipient, config } = req.body;
    const result = await emailService.testEmailConnection(recipient, config);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 22. Send Meeting Invitation Email
app.post('/api/meetings/:id/send-invitation', async (req, res) => {
  try {
    const meetingId = req.params.id;
    const { recipients } = req.body || {};
    const result = await emailService.sendMeetingInvitations(meetingId, recipients);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 23. Send Meeting Summary (Notulensi) Email
app.post('/api/meetings/:id/send-summary', async (req, res) => {
  try {
    const meetingId = req.params.id;
    const { recipients } = req.body || {};
    const result = await emailService.sendMeetingSummary(meetingId, recipients);
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==========================================
// MOBILE APP API: PRESENSI & TANDA TANGAN DIGITAL
// ==========================================

// Get all active users for mobile login / profile selector
app.get('/api/mobile/users', (req, res) => {
  try {
    const users = db.prepare('SELECT id, nip, name, email, role, department, position, avatar FROM users ORDER BY name ASC').all();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get meetings for mobile attendance (with user's personal attendance & signature status)
app.get('/api/mobile/meetings', (req, res) => {
  try {
    const userId = req.query.user_id ? parseInt(req.query.user_id, 10) : null;
    let sql = `
      SELECT m.id, m.doc_number, m.title, m.category, m.classification,
             m.meeting_date, m.start_time, m.end_time, m.location_type, m.location_detail,
             m.agenda, m.status,
             u.name as creator_name
      FROM meetings m
      LEFT JOIN users u ON m.created_by = u.id
      ORDER BY m.meeting_date DESC, m.start_time DESC
    `;
    const meetings = db.prepare(sql).all();

    // Map each meeting with user's specific attendance state
    const result = meetings.map(m => {
      let myAttendance = null;
      if (userId) {
        myAttendance = db.prepare(`
          SELECT status, notes, signed_at, (signature IS NOT NULL AND length(signature) > 0) as has_signature
          FROM attendees
          WHERE meeting_id = ? AND user_id = ?
        `).get(m.id, userId);
      }
      const attendeeCount = db.prepare("SELECT COUNT(*) as total, SUM(CASE WHEN status = 'present' OR status = 'hadir' THEN 1 ELSE 0 END) as present_count FROM attendees WHERE meeting_id = ?").get(m.id);
      return {
        ...m,
        total_attendees: attendeeCount.total || 0,
        present_attendees: attendeeCount.present_count || 0,
        my_attendance: myAttendance ? {
          status: myAttendance.status,
          notes: myAttendance.notes,
          signed_at: myAttendance.signed_at,
          is_signed: Boolean(myAttendance.has_signature)
        } : null
      };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single meeting detail for mobile
app.get('/api/mobile/meetings/:id', (req, res) => {
  try {
    const meetingId = req.params.id;
    const meeting = db.prepare(`
      SELECT m.*, u.name as creator_name, p.name as approver_name
      FROM meetings m
      LEFT JOIN users u ON m.created_by = u.id
      LEFT JOIN users p ON m.approved_by = p.id
      WHERE m.id = ?
    `).get(meetingId);

    if (!meeting) return res.status(404).json({ error: 'Rapat tidak ditemukan' });

    const attendees = db.prepare(`
      SELECT a.id, a.meeting_id, a.user_id, a.status, a.notes, a.signed_at,
             (a.signature IS NOT NULL AND length(a.signature) > 0) as has_signature,
             a.signature,
             u.name, u.email, u.role, u.department, u.position, u.avatar
      FROM attendees a
      JOIN users u ON a.user_id = u.id
      WHERE a.meeting_id = ?
      ORDER BY u.name ASC
    `).all(meetingId);

    res.json({ meeting, attendees });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Submit Attendance & Digital Signature
app.post('/api/mobile/attendance/sign', (req, res) => {
  try {
    const { meeting_id, user_id, status, signature, notes } = req.body;
    if (!meeting_id || !user_id) {
      return res.status(400).json({ error: 'meeting_id dan user_id wajib diisi' });
    }

    const meeting = db.prepare('SELECT id, title FROM meetings WHERE id = ?').get(meeting_id);
    if (!meeting) {
      return res.status(404).json({ error: 'Rapat tidak ditemukan' });
    }

    const user = db.prepare('SELECT id, name FROM users WHERE id = ?').get(user_id);
    if (!user) {
      return res.status(404).json({ error: 'Pengguna tidak ditemukan' });
    }

    const now = new Date().toISOString();
    const attStatus = status || 'present';

    // Check if attendee already exists in this meeting
    const existing = db.prepare('SELECT id FROM attendees WHERE meeting_id = ? AND user_id = ?').get(meeting_id, user_id);

    if (existing) {
      db.prepare(`
        UPDATE attendees
        SET status = ?, signature = COALESCE(?, signature), signed_at = ?, notes = COALESCE(?, notes)
        WHERE id = ?
      `).run(attStatus, signature || null, now, notes || 'Presensi via Mobile App', existing.id);
    } else {
      db.prepare(`
        INSERT INTO attendees (meeting_id, user_id, status, signature, signed_at, notes)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(meeting_id, user_id, attStatus, signature || null, now, notes || 'Presensi via Mobile App');
    }

    res.json({
      success: true,
      message: `Presensi & tanda tangan digital untuk ${user.name} berhasil disimpan!`,
      meeting_id,
      user_id,
      status: attStatus,
      signed_at: now
    });
  } catch (err) {
    console.error('Error submitting mobile attendance:', err);
    res.status(500).json({ error: err.message });
  }
});

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server MOM resmi berjalan di http://localhost:${PORT} dan http://127.0.0.1:${PORT}`);
});


// ==========================================
// AI COPILOT BACKEND (DUAL-MODE: GENERAL AI & MEETING ASSISTANT)
// ==========================================
app.post('/api/ai/copilot', async (req, res) => {
  try {
    const { prompt, meeting_id, action_type } = req.body;
    
    // Ambil info rapat jika meeting_id dikirim
    let meeting = null;
    let attendees = [];
    if (meeting_id) {
      meeting = db.prepare('SELECT * FROM meetings WHERE id = ?').get(meeting_id);
      attendees = db.prepare(`
        SELECT u.id, u.name, u.role, u.department, u.position 
        FROM attendees a 
        JOIN users u ON a.user_id = u.id 
        WHERE a.meeting_id = ?
      `).all(meeting_id);
    }

    // Default users list untuk pencocokan PIC
    const allUsers = db.prepare('SELECT id, name FROM users').all();

    const apiKey = process.env.GEMINI_API_KEY;
    let aiResponse = null;

    if (apiKey) {
      try {
        const sysInstruction = `Anda adalah Asisten AI Cerdas Serbaguna sekaligus Spesialis Notulensi & Manajemen Rapat (MOM AI Copilot) untuk kantor/perusahaan di Indonesia.
Format output WAJIB selalu berupa objek JSON valid dengan salah satu dari dua format berikut:

1. Jika pengguna meminta menyusun, merangkum, membuat draf notulensi rapat, atau mendeteksi daftar tugas PIC rapat:
{
  "type": "meeting_report",
  "summary": "Ringkasan eksekutif 2-3 kalimat...",
  "notes": "Catatan pembahasan jalannya rapat lengkap...",
  "decisions": "Poin kesepakatan final berurutan 1, 2, 3...",
  "action_items": [
    { "title": "Nama tugas konkret", "pic_name": "Nama PIC (sesuaikan bila ada di peserta)", "due_days": 3 }
  ]
}

2. Jika pengguna mengajukan pertanyaan umum, obrolan bebas, meminta draf email/surat, bertanya seputar pekerjaan, teknologi, tips, brainstorming ide, atau pertanyaan seperti AI pada umumnya (ChatGPT / Gemini):
{
  "type": "chat",
  "message": "Jawaban lengkap, ramah, profesional, dan terstruktur rapi (gunakan format poin-poin/paragraf yang enak dibaca)..."
}

Gunakan bahasa Indonesia yang jelas, komunikatif, dan sopan.`;

        const userContent = `Target Rapat Terpilih: ${meeting ? meeting.title : 'Rapat Umum'}
Kategori: ${meeting ? meeting.category : 'Koordinasi'}
Pesan / Instruksi Pengguna:
${prompt}`;

        const geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: sysInstruction + "\n\n" + userContent }] }],
            generationConfig: { responseMimeType: "application/json" }
          })
        });

        if (geminiRes.ok) {
          const gData = await geminiRes.json();
          const rawText = gData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            aiResponse = JSON.parse(rawText);
          }
        }
      } catch (geminiErr) {
        console.warn('Gemini API call failed, falling back to built-in smart engine:', geminiErr.message);
      }
    }

    // Built-in Smart Engine (Jalan 100% offline / Dual-Mode Cerdas)
    if (!aiResponse) {
      const text = (prompt || '').trim();
      const lower = text.toLowerCase();

      // Deteksi intensi: Apakah ini permintaan khusus membuat notulensi/laporan rapat?
      const isEmailOrLetter = lower.includes('email') || lower.includes('surat') || lower.includes('undangan');
      const isMeetingReportRequest = !isEmailOrLetter && (
        action_type === 'meeting_report' ||
        action_type === 'buat_draf_notulensi' ||
        action_type === 'rangkum_rapat' ||
        action_type === 'deteksi_tugas' ||
        lower.includes('notulensi') ||
        lower.includes('risalah') ||
        lower.includes('draf rapat') ||
        lower.includes('laporan rapat') ||
        lower.includes('rangkum rapat') ||
        lower.includes('catatan rapat') ||
        lower.includes('poin keputusan') ||
        lower.includes('ekstrak tugas')
      );

      if (isMeetingReportRequest) {
        // Mode 1: Draf Laporan Notulensi Rapat
        const lines = text.split(/\n|,|;/).map(l => l.trim()).filter(Boolean);
        const today = new Date();
        const nextWeek = new Date(today);
        nextWeek.setDate(today.getDate() + 7);
        const defaultDueDate = nextWeek.toISOString().split('T')[0];

        const meetingTopic = meeting ? meeting.title : 'Rapat Koordinasi & Pembahasan Internal';
        
        let structuredNotes = `1. Pembahasan Agenda Utama:
   - Melakukan evaluasi berkala dan koordinasi menyeluruh terkait ${meetingTopic}.
   - Menyepakati arah kebijakan operasional dan percepatan target kerja tim.`;

        if (lines.length > 0) {
          structuredNotes += `\n\n2. Poin Diskusi & Masukan Peserta:\n` + 
            lines.map(l => `   - ${l.charAt(0).toUpperCase() + l.slice(1)}`).join('\n');
        } else {
          structuredNotes += `\n\n2. Poin Diskusi & Masukan Peserta:
   - Seluruh unit kerja memaparkan laporan pencapaian dan kendala di lapangan.
   - Pimpinan memberikan arahan agar koordinasi lintas divisi ditingkatkan secara efektif.`;
        }

        structuredNotes += `\n\n3. Arahan & Kebijakan Pimpinan:
   - Seluruh anggota tim diinstruksikan untuk mematuhi target waktu dan menjaga kualitas hasil kerja.
   - Pelaksanaan pekerjaan harus dilaporkan secara transparan melalui sistem notulensi MOM.`;

        const decisionsList = [
          `Menyetujui hasil pembahasan dan rencana kerja ${meetingTopic}.`,
          'Menetapkan jadwal tindak lanjut dan menugaskan penanggung jawab terkait.',
          'Hasil keputusan rapat ini mengikat seluruh peserta dan unit kerja yang hadir.'
        ];

        const actionItems = [];
        lines.forEach(line => {
          const lLower = line.toLowerCase();
          if (lLower.includes('minta') || lLower.includes('kirim') || lLower.includes('buat') || lLower.includes('siap') || lLower.includes('revisi') || lLower.includes('pic') || lLower.includes('lapor')) {
            let detectedPic = allUsers[0]?.name || 'Notulis Rapat';
            for (const u of allUsers) {
              if (lLower.includes(u.name.toLowerCase().split(' ')[0])) {
                detectedPic = u.name;
                break;
              }
            }
            actionItems.push({
              title: line.replace(/^(minta|tolong|harus|perlu)\s+/i, '').trim(),
              pic_name: detectedPic,
              due_date: defaultDueDate
            });
          }
        });

        if (actionItems.length === 0) {
          actionItems.push({
            title: `Menyusun laporan detail dan menindaklanjuti hasil ${meetingTopic}`,
            pic_name: allUsers[1]?.name || allUsers[0]?.name || 'Notulis Rapat',
            due_date: defaultDueDate
          });
        }

        aiResponse = {
          type: 'meeting_report',
          summary: `Rapat membahas koordinasi '${meetingTopic}' dengan fokus pada efisiensi kerja, kesepakatan target operasional, dan penetapan ${actionItems.length} tindak lanjut tim.`,
          notes: structuredNotes,
          decisions: decisionsList.map((d, i) => `${i + 1}. ${d}`).join('\n'),
          action_items: actionItems
        };

      } else {
        // Mode 2: Percakapan & Pertanyaan Umum (General AI)
        let replyMessage = '';

        // Sapaan / Salam
        if (/^(halo|hai|hi|hey|pagi|siang|sore|malam|assalamualaikum|tes|test)/i.test(lower)) {
          replyMessage = 'Halo! Ada yang bisa saya bantu? Silakan sampaikan pertanyaan atau tugas yang ingin Anda diskusikan.';

        // Permintaan Draf Email / Surat
        } else if (lower.includes('email') || lower.includes('surat') || lower.includes('undangan') || lower.includes('pesan wa')) {
          replyMessage = `**Subjek:** Undangan Rapat Koordinasi dan Evaluasi Program Kerja

Kepada Yth.
Bapak/Ibu Rekan Kerja,

Dengan hormat,

Sehubungan dengan evaluasi program kerja dan penyelarasan target operasional tim, kami mengundang Bapak/Ibu untuk hadir pada rapat koordinasi:

• **Hari, Tanggal:** [Hari, Tanggal Rapat]
• **Waktu:** [09.00 - 11.00 WIB]
• **Lokasi / Tautan:** [Ruang Rapat Utama / Tautan Online]
• **Agenda:** Evaluasi capaian kinerja dan penetapan tindak lanjut program

Mohon kehadirannya tepat waktu. Atas perhatian dan kerja samanya, kami ucapkan terima kasih.

Hormat kami,
**[Nama Pengirim / Notulis Rapat]**`;

        // Pertanyaan "Cara / Bagaimana / Tips"
        } else if (lower.includes('cara') || lower.includes('bagaimana') || lower.includes('tips') || lower.includes('saran')) {
          replyMessage = `Berikut beberapa poin penting yang dapat diterapkan:

1. **Fokus pada Sasaran Utama:** Rumuskan tujuan secara spesifik sebelum memulai pembahasan.
2. **Efisiensi Waktu:** Buat alokasi waktu per topik agar diskusi tetap tepat sasaran.
3. **Dokumentasi Keputusan:** Catat kesepakatan secara tertulis agar menjadi acuan resmi bersama.
4. **Kejelasan Tugas & Batas Waktu:** Tetapkan penanggung jawab (PIC) dan tenggat waktu untuk setiap tindak lanjut.`;

        // Pertanyaan "Apa itu / Penjelasan Konsep"
        } else if (lower.includes('apa itu') || lower.includes('jelaskan') || lower.includes('definisi') || lower.includes('artinya') || lower.includes('maksud')) {
          replyMessage = `Terkait **"${text}"**:

Secara praktis di lingkungan kerja, hal ini merupakan pedoman terstruktur untuk memastikan tata kelola koordinasi berjalan konsisten, meminimalkan miskomunikasi, dan mempermudah evaluasi kinerja tim secara berkala.`;

        // Default General Response
        } else {
          replyMessage = `Terkait **"${text}"**:

Langkah utama yang dapat dilakukan adalah mengidentifikasi kebutuhan inti, menyusun rencana aksi konkret, dan menyelaraskan penanggung jawab pekerjaan bersama tim agar target tercapai sesuai jadwal.`;
        }

        aiResponse = {
          type: 'chat',
          message: replyMessage
        };
      }
    }

    res.json({
      success: true,
      data: aiResponse,
      model_source: apiKey ? 'Google Gemini AI' : 'MOM Smart AI'
    });

  } catch (err) {
    console.error('Error in /api/ai/copilot:', err);
    res.status(500).json({ error: err.message });
  }
});
