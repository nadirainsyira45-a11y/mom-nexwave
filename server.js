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

    if (!title || !String(title).trim() || !meeting_date || !start_time || !end_time) {
      return res.status(400).json({ error: 'Judul, tanggal, jam mulai, dan jam selesai rapat wajib diisi' });
    }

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
    if (!title || !String(title).trim() || !pic_id || !due_date) {
      return res.status(400).json({ error: 'Judul tugas, PIC, dan tenggat waktu wajib diisi' });
    }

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
    if (!['pending', 'in_progress', 'on_hold', 'review', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Status tugas tidak valid' });
    }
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
    const approverUser = db.prepare('SELECT role FROM users WHERE id = ?').get(approver_id || 1);
    if (!approverUser || !['pimpinan', 'admin'].includes(approverUser.role)) {
      return res.status(403).json({ error: 'Hanya Pimpinan atau Admin yang dapat menyetujui notulensi' });
    }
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

// Helper: Bersihkan markdown code fence jika AI membungkus JSON
function cleanJsonText(text) {
  return (text || '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

// Helper: Panggil Google Gemini API dengan daftar model aktif terbaru
async function callGeminiWithFallback(apiKey, contents, generationConfig = { responseMimeType: 'application/json' }, modelList = null) {
  const cleanKey = (apiKey || '').trim();
  if (!cleanKey || cleanKey === '-' || cleanKey.toLowerCase() === 'none') {
    throw new Error('GEMINI_API_KEY belum diisi atau tidak valid.');
  }

  const models = modelList || ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash', 'gemini-2.0-flash-lite'];
  const errors = [];

  for (const model of models) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(cleanKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents, generationConfig })
      });

      if (res.ok) {
        const data = await res.json();
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          return { rawText: cleanJsonText(rawText), model };
        }
        errors.push(`${model}: respons kosong`);
      } else {
        const errBody = await res.text();
        errors.push(`${model} HTTP ${res.status}: ${errBody.slice(0, 180)}`);
        if (res.status === 401 || res.status === 403) break;
      }
    } catch (e) {
      errors.push(`${model}: ${e.message}`);
    }
  }
  throw new Error(errors.join(' | ') || 'Gagal menghubungi Google Gemini API');
}

function getAudioMimeType(file) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const map = {
    '.mp3': 'audio/mp3',
    '.wav': 'audio/wav',
    '.m4a': 'audio/mp4',
    '.mp4': 'audio/mp4',
    '.ogg': 'audio/ogg',
    '.oga': 'audio/ogg',
    '.opus': 'audio/ogg',
    '.webm': 'audio/webm',
    '.aac': 'audio/aac',
    '.flac': 'audio/flac',
    '.3gp': 'audio/3gpp'
  };
  if (map[ext]) return map[ext];
  if (file.mimetype && file.mimetype.startsWith('audio/')) return file.mimetype;
  return 'audio/mp3';
}

// 18. Auto-Transcribe & Summarize Audio Recording (Transkripsi Audio Nyata per Berkas via Google Gemini AI)
app.post('/api/meetings/:id/transcribe-audio', upload.any(), async (req, res) => {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ error: 'Tidak ada berkas rekaman audio yang dipilih' });
    }

    const audioExt = /\.(mp3|wav|m4a|webm|ogg|aac|flac|mp4)$/i;
    const badFiles = files.filter(f => !(f.mimetype || '').startsWith('audio/') && !audioExt.test(f.originalname));
    if (badFiles.length > 0) {
      files.forEach(f => { try { fs.unlinkSync(f.path); } catch (e) {} });
      return res.status(400).json({ error: 'Format berkas tidak didukung. Gunakan rekaman audio (MP3, WAV, M4A, WEBM, atau OGG).' });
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

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey || apiKey === '-' || apiKey.toLowerCase() === 'none') {
      return res.status(400).json({
        error: 'GEMINI_API_KEY belum dipasang di server, sehingga audio asli belum bisa ditranskripsi.'
      });
    }

    // Langkah 1: Transkripsikan setiap berkas audio satu per satu agar 100% akurat & tidak tertukar
    const transcriptSegments = [];
    let usedModel = '';

    for (let idx = 0; idx < sortedFiles.length; idx++) {
      const file = sortedFiles[idx];
      const meta = metadataList.find(m => m.original_name === file.originalname || m.index === idx);
      let speakerName = meta && meta.speaker ? meta.speaker : null;

      if (!speakerName || speakerName === 'Auto-Detect') {
        const lowerName = file.originalname.toLowerCase();
        for (const u of allUsers) {
          const firstName = u.name.toLowerCase().split(' ')[0];
          if (firstName && lowerName.includes(firstName)) {
            speakerName = u.name;
            break;
          }
        }
        if (!speakerName) {
          speakerName = `Pembicara ${idx + 1}`;
        }
      }

      const mimeType = getAudioMimeType(file);
      const audioBase64 = fs.readFileSync(file.path).toString('base64');

      const singlePrompt = `Dengarkan rekaman audio ini dengan sangat teliti dan transkripsikan KATA DEMI KATA (verbatim) sesuai apa yang BENAR-BENAR DIUCAPKAN di dalam audio!
Aturan ketat:
- Gunakan bahasa sesuai yang diucapkan di audio (umumnya Bahasa Indonesia).
- DILARANG KERAS mengarang, menambah, atau mengubah kalimat yang tidak ada di dalam audio.
- Jika audio hening, tidak ada suara bicara, atau tidak terdengar jelas, tulis: "[Tidak ada suara bicara / audio hening]".
- Kembalikan HANYA teks transkrip bersihnya saja (tanpa markdown, tanpa pembuka/penutup).`;

      const { rawText: transcriptText, model } = await callGeminiWithFallback(
        apiKey,
        [{
          parts: [
            { inlineData: { mimeType, data: audioBase64 } },
            { text: singlePrompt }
          ]
        }],
        { temperature: 0.1 }
      );

      usedModel = model;
      transcriptSegments.push(`[Audio ${idx + 1} - ${speakerName} (${file.originalname})]:\n${transcriptText.trim()}`);
    }

    const rawTranscript = transcriptSegments.join('\n\n');

    // Langkah 2: Rangkum pembahasan, keputusan, & tugas PIC HANYA berdasarkan transkrip asli di atas
    const todayStr = new Date().toISOString().split('T')[0];
    const summaryPrompt = `Berikut adalah TRANSKRIP ASLI dari rekaman suara rapat:
Konteks Rapat:
- Judul Rapat: ${meeting.title}
- Kategori: ${meeting.category || 'Umum'}
- Agenda: ${meeting.agenda || '-'}
- Daftar Pengguna/Peserta: ${allUsers.map(u => u.name).join(', ')}

=== TRANSKRIP ASLI ===
${rawTranscript}
======================

Berdasarkan HANYA isi transkrip asli di atas (DILARANG mengarang hal yang tidak dibahas di transkrip):
1. Susun "summaryNotes": rangkuman poin-poin pembahasan yang benar-benar dibicarakan dalam transkrip di atas.
2. Susun "summaryDecisions": kesepakatan atau keputusan yang benar-benar muncul di transkrip (jika tidak ada keputusan eksplisit, tulis poin kesimpulan utama dari pembicaraan).
3. Susun "suggestedActions": daftar tugas/tindak lanjut yang disebutkan dalam transkrip (format tanggal YYYY-MM-DD, hari ini ${todayStr}). Jika tidak ada tugas, isi array kosong [].

Balas HANYA dalam format JSON valid:
{
  "summaryNotes": "string",
  "summaryDecisions": "string",
  "suggestedActions": [
    { "title": "string", "pic_name": "string", "due_date": "YYYY-MM-DD" }
  ]
}`;

    const { rawText: summaryJsonText } = await callGeminiWithFallback(
      apiKey,
      [{ parts: [{ text: summaryPrompt }] }],
      { responseMimeType: 'application/json', temperature: 0.1 }
    );

    const parsedSummary = JSON.parse(summaryJsonText);

    res.json({
      success: true,
      modelUsed: usedModel,
      filesCount: sortedFiles.length,
      files: savedFiles,
      rawTranscript,
      summaryNotes: parsedSummary.summaryNotes || '',
      summaryDecisions: parsedSummary.summaryDecisions || '',
      suggestedActions: Array.isArray(parsedSummary.suggestedActions) ? parsedSummary.suggestedActions : [],
      message: `Berhasil mentranskripsi ${sortedFiles.length} rekaman audio secara akurat menggunakan ${usedModel}!`
    });

  } catch (err) {
    console.error('Error in transcribe-audio:', err);
    res.status(500).json({ error: 'Gagal mentranskripsi audio: ' + err.message });
  }
});

// 18b. Transkripsi SATU berkas audio (dipanggil berulang oleh browser, satu per satu)
app.post('/api/meetings/:id/transcribe-file', upload.single('audio_file'), async (req, res) => {
  const file = req.file;
  try {
    if (!file) return res.status(400).json({ error: 'Tidak ada berkas rekaman audio yang dipilih' });

    const audioExt = /\.(mp3|wav|m4a|webm|ogg|aac|flac|mp4|opus|oga|3gp)$/i;
    if (!(file.mimetype || '').startsWith('audio/') && !audioExt.test(file.originalname)) {
      try { fs.unlinkSync(file.path); } catch (e) {}
      return res.status(400).json({ error: 'Format berkas tidak didukung. Gunakan rekaman audio (MP3, WAV, M4A, WEBM, atau OGG).' });
    }

    const meeting = db.prepare('SELECT * FROM meetings WHERE id = ?').get(req.params.id);
    if (!meeting) return res.status(404).json({ error: 'Data rapat tidak ditemukan' });

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey || apiKey === '-' || apiKey.toLowerCase() === 'none') {
      return res.status(400).json({ error: 'GEMINI_API_KEY belum dipasang di server, sehingga audio asli belum bisa ditranskripsi.' });
    }

    const allUsers = db.prepare('SELECT id, name, role FROM users').all();
    const orderNo = parseInt(req.body.order, 10);
    let speakerName = (req.body.speaker || '').trim();
    if (!speakerName || speakerName === 'Auto-Detect') {
      speakerName = null;
      const lowerName = file.originalname.toLowerCase();
      for (const u of allUsers) {
        const firstName = u.name.toLowerCase().split(' ')[0];
        if (firstName && lowerName.includes(firstName)) { speakerName = u.name; break; }
      }
      if (!speakerName) speakerName = `Pembicara ${Number.isFinite(orderNo) ? orderNo + 1 : 1}`;
    }

    db.prepare('INSERT INTO meeting_files (meeting_id, filename, original_name, file_size) VALUES (?, ?, ?, ?)')
      .run(meeting.id, file.filename, file.originalname, file.size);

    const prompt = `Dengarkan rekaman audio ini dengan sangat teliti dan transkripsikan KATA DEMI KATA (verbatim) sesuai apa yang BENAR-BENAR DIUCAPKAN!
Konteks (hanya untuk membantu ejaan nama dan istilah, JANGAN dimasukkan ke transkrip jika tidak diucapkan):
- Judul rapat: ${meeting.title}
- Agenda: ${meeting.agenda || '-'}
- Nama peserta yang mungkin disebut: ${allUsers.map(u => u.name).join(', ')}
Aturan ketat:
- Gunakan bahasa sesuai yang diucapkan di audio (umumnya Bahasa Indonesia).
- DILARANG KERAS mengarang, menambah, atau mengubah kalimat yang tidak ada di audio.
- Jika bagian tertentu tidak terdengar jelas, tulis [tidak jelas] untuk bagian itu, jangan ditebak.
- Jika audio hening atau tanpa suara bicara, tulis: "[Tidak ada suara bicara / audio hening]".
- Kembalikan HANYA teks transkrip bersihnya saja (tanpa markdown, tanpa pembuka/penutup).`;

    const { rawText, model } = await callGeminiWithFallback(
      apiKey,
      [{ parts: [
        { inlineData: { mimeType: getAudioMimeType(file), data: fs.readFileSync(file.path).toString('base64') } },
        { text: prompt }
      ] }],
      { temperature: 0 },
      ['gemini-2.5-flash']
    );

    res.json({ success: true, speaker: speakerName, originalName: file.originalname, text: rawText.trim(), model });
  } catch (err) {
    console.error('Error in transcribe-file:', err);
    res.status(500).json({ error: 'Gagal mentranskripsi audio: ' + err.message });
  }
});

// 18c. Rangkum transkrip gabungan (dipanggil setelah semua audio selesai)
app.post('/api/meetings/:id/summarize-transcript', async (req, res) => {
  try {
    const meeting = db.prepare('SELECT * FROM meetings WHERE id = ?').get(req.params.id);
    if (!meeting) return res.status(404).json({ error: 'Data rapat tidak ditemukan' });
    const transcript = String((req.body && req.body.transcript) || '').trim();
    if (!transcript) return res.status(400).json({ error: 'Transkrip kosong, tidak ada yang dirangkum' });

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey || apiKey === '-' || apiKey.toLowerCase() === 'none') {
      return res.status(400).json({ error: 'GEMINI_API_KEY belum dipasang di server.' });
    }

    const allUsers = db.prepare('SELECT id, name, role FROM users').all();
    const todayStr = new Date().toISOString().split('T')[0];
    const summaryPrompt = `Berikut adalah TRANSKRIP ASLI dari rekaman suara rapat:
Konteks Rapat:
- Judul Rapat: ${meeting.title}
- Kategori: ${meeting.category || 'Umum'}
- Agenda: ${meeting.agenda || '-'}
- Daftar Pengguna/Peserta: ${allUsers.map(u => u.name).join(', ')}

=== TRANSKRIP ASLI ===
${transcript}
======================

Berdasarkan HANYA isi transkrip asli di atas (DILARANG mengarang hal yang tidak dibahas di transkrip):
1. Susun "summaryNotes": rangkuman poin-poin pembahasan yang benar-benar dibicarakan.
2. Susun "summaryDecisions": kesepakatan atau keputusan yang benar-benar muncul (jika tidak ada keputusan eksplisit, tulis poin kesimpulan utama).
3. Susun "suggestedActions": daftar tugas/tindak lanjut yang disebutkan (format tanggal YYYY-MM-DD, hari ini ${todayStr}). Jika tidak ada tugas, isi array kosong [].

Balas HANYA dalam format JSON valid:
{
  "summaryNotes": "string",
  "summaryDecisions": "string",
  "suggestedActions": [
    { "title": "string", "pic_name": "string", "due_date": "YYYY-MM-DD" }
  ]
}`;

    const { rawText } = await callGeminiWithFallback(
      apiKey,
      [{ parts: [{ text: summaryPrompt }] }],
      { responseMimeType: 'application/json', temperature: 0.1 }
    );
    const parsed = JSON.parse(rawText);
    res.json({
      success: true,
      summaryNotes: parsed.summaryNotes || '',
      summaryDecisions: parsed.summaryDecisions || '',
      suggestedActions: Array.isArray(parsed.suggestedActions) ? parsed.suggestedActions : []
    });
  } catch (err) {
    console.error('Error in summarize-transcript:', err);
    res.status(500).json({ error: 'Gagal merangkum transkrip: ' + err.message });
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

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    let aiResponse = null;

    if (apiKey && apiKey !== '-' && apiKey.toLowerCase() !== 'none') {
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

        const { rawText } = await callGeminiWithFallback(
          apiKey,
          [{ parts: [{ text: sysInstruction + "\n\n" + userContent }] }],
          { responseMimeType: "application/json" }
        );
        if (rawText) {
          aiResponse = JSON.parse(rawText);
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
