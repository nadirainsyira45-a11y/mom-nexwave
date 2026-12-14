const nodemailer = require('nodemailer');
const crypto = require('node:crypto');
const db = require('./database');

const SMTP_ENC_KEY = crypto
  .createHash('sha256')
  .update(process.env.SESSION_SECRET || 'mom-nexwave-smtp-secret-key-2026')
  .digest();

function encryptSecret(plainText) {
  if (!plainText) return '';
  const str = String(plainText);
  if (str.startsWith('enc:')) return str;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', SMTP_ENC_KEY, iv);
  const encrypted = Buffer.concat([cipher.update(str, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `enc:${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

function decryptSecret(storedText) {
  if (!storedText) return '';
  const str = String(storedText);
  if (!str.startsWith('enc:')) return str; // Kompatibel dengan data lama
  try {
    const parts = str.split(':');
    if (parts.length !== 4) return '';
    const iv = Buffer.from(parts[1], 'hex');
    const tag = Buffer.from(parts[2], 'hex');
    const encrypted = Buffer.from(parts[3], 'hex');
    const decipher = crypto.createDecipheriv('aes-256-gcm', SMTP_ENC_KEY, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
  } catch (e) {
    return '';
  }
}

// Ambil konfigurasi SMTP dari database
function getEmailSettings() {
  const rows = db.prepare("SELECT key, value FROM settings WHERE key LIKE 'smtp_%'").all();
  const settings = {
    smtp_host: 'smtp.gmail.com',
    smtp_port: '465',
    smtp_secure: 'true',
    smtp_user: '',
    smtp_pass: '',
    smtp_from_name: 'Notulensi Rapat (MOM)'
  };
  for (const r of rows) {
    settings[r.key] = r.key === 'smtp_pass' ? decryptSecret(r.value) : r.value;
  }
  return settings;
}

// Simpan konfigurasi SMTP ke database
function saveEmailSettings({ host, port, secure, user, pass, from_name }) {
  const upsert = db.prepare(`
    INSERT INTO settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);
  if (host !== undefined) upsert.run('smtp_host', String(host));
  if (port !== undefined) upsert.run('smtp_port', String(port));
  if (secure !== undefined) upsert.run('smtp_secure', String(secure));
  if (user !== undefined) upsert.run('smtp_user', String(user).trim());
  if (pass !== undefined && pass !== '***' && pass !== '') upsert.run('smtp_pass', encryptSecret(String(pass).trim()));
  if (from_name !== undefined) upsert.run('smtp_from_name', String(from_name).trim());
}

// Buat transporter Nodemailer
function createTransporter(customConfig = null) {
  const dbSettings = getEmailSettings();
  const config = customConfig ? { ...dbSettings, ...customConfig } : dbSettings;

  // Jika pass di customConfig kosong/undefined/masked, gunakan pass dari database
  if ((!config.smtp_pass || config.smtp_pass === '***' || config.smtp_pass.startsWith('•••')) && dbSettings.smtp_pass) {
    config.smtp_pass = dbSettings.smtp_pass;
  }

  if (!config.smtp_user || !config.smtp_pass) {
    return null;
  }

  // Bersihkan spasi dari Sandi Aplikasi Google (misal: "abcd efgh ijkl mnop" -> "abcdefghijklmnop")
  const cleanPass = String(config.smtp_pass).replace(/\s+/g, '');

  const isSecure = String(config.smtp_secure) === 'true' || String(config.smtp_port) === '465';
  return nodemailer.createTransport({
    host: config.smtp_host || 'smtp.gmail.com',
    port: parseInt(config.smtp_port, 10) || 465,
    secure: isSecure,
    auth: {
      user: config.smtp_user,
      pass: cleanPass
    },
    tls: {
      rejectUnauthorized: false
    }
  });
}

// Format Tanggal Indonesia
function formatIndonesianDate(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

// Buat Template HTML Undangan Rapat Profesional & Responsif
function buildInvitationHtml(meeting, attendeeName = 'Bapak/Ibu Peserta Rapat') {
  const dateFormatted = formatIndonesianDate(meeting.meeting_date);
  const locDetail = (meeting.location_detail || '').trim();
  const isMeet = locDetail.includes('meet.google.com') || meeting.location_type === 'google_meet';
  const isZoom = locDetail.includes('zoom.us') || meeting.location_type === 'zoom';
  const isTeams = locDetail.includes('teams.microsoft.com') || meeting.location_type === 'teams';
  const isOnlineLink = locDetail.startsWith('http://') || locDetail.startsWith('https://') || isMeet || isZoom || isTeams;

  const urlMatch = locDetail.match(/https?:\/\/[^\s]+/);
  const targetUrl = urlMatch ? urlMatch[0] : (isMeet && !locDetail.startsWith('http') ? `https://${locDetail}` : locDetail);

  let locationLabel = 'Tatap Muka (Offline)';
  if (isMeet) locationLabel = 'Google Meet (Online)';
  else if (isZoom) locationLabel = 'Zoom Meeting (Online)';
  else if (isTeams) locationLabel = 'Microsoft Teams (Online)';
  else if (meeting.location_type === 'hybrid') locationLabel = 'Hybrid (Tatap Muka & Daring)';
  else if (isOnlineLink) locationLabel = 'Daring (Online / Virtual)';
  
  const agendaItems = (meeting.agenda || 'Pembahasan agenda koordinasi kerja.')
    .split('\n')
    .filter(line => line.trim())
    .map(line => `<li style="margin-bottom: 6px; color: #334155;">${line}</li>`)
    .join('');

  let videoButtonHtml = '';
  if (isMeet && targetUrl) {
    videoButtonHtml = `
      <div style="text-align: center; margin: 24px 0;">
        <a href="${targetUrl}" target="_blank" style="display: inline-block; background-color: #059669; color: #ffffff; text-decoration: none; padding: 13px 28px; border-radius: 8px; font-size: 14px; font-weight: 700; box-shadow: 0 4px 8px -1px rgba(5, 150, 105, 0.3);">
          🎥 Gabung Google Meet (Klik di Sini) &rarr;
        </a>
        <p style="margin: 8px 0 0; font-size: 11px; color: #64748b;">
          Tautan: <a href="${targetUrl}" style="color: #059669; text-decoration: underline;">${targetUrl}</a>
        </p>
      </div>
    `;
  } else if (isZoom && targetUrl) {
    videoButtonHtml = `
      <div style="text-align: center; margin: 24px 0;">
        <a href="${targetUrl}" target="_blank" style="display: inline-block; background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 13px 28px; border-radius: 8px; font-size: 14px; font-weight: 700; box-shadow: 0 4px 8px -1px rgba(37, 99, 235, 0.3);">
          🎥 Gabung Zoom Meeting (Klik di Sini) &rarr;
        </a>
        <p style="margin: 8px 0 0; font-size: 11px; color: #64748b;">
          Tautan: <a href="${targetUrl}" style="color: #2563eb; text-decoration: underline;">${targetUrl}</a>
        </p>
      </div>
    `;
  } else if (isTeams && targetUrl) {
    videoButtonHtml = `
      <div style="text-align: center; margin: 24px 0;">
        <a href="${targetUrl}" target="_blank" style="display: inline-block; background-color: #505ac9; color: #ffffff; text-decoration: none; padding: 13px 28px; border-radius: 8px; font-size: 14px; font-weight: 700; box-shadow: 0 4px 8px -1px rgba(80, 90, 201, 0.3);">
          🎥 Gabung Microsoft Teams (Klik di Sini) &rarr;
        </a>
        <p style="margin: 8px 0 0; font-size: 11px; color: #64748b;">
          Tautan: <a href="${targetUrl}" style="color: #505ac9; text-decoration: underline;">${targetUrl}</a>
        </p>
      </div>
    `;
  } else if (isOnlineLink && targetUrl) {
    videoButtonHtml = `
      <div style="text-align: center; margin: 24px 0;">
        <a href="${targetUrl}" target="_blank" style="display: inline-block; background-color: #0f172a; color: #ffffff; text-decoration: none; padding: 13px 28px; border-radius: 8px; font-size: 14px; font-weight: 700;">
          🎥 Buka Tautan Video Call &rarr;
        </a>
        <p style="margin: 8px 0 0; font-size: 11px; color: #64748b;">
          Tautan: <a href="${targetUrl}" style="color: #0f172a; text-decoration: underline;">${targetUrl}</a>
        </p>
      </div>
    `;
  }

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Undangan Rapat</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f1f5f9; padding: 30px 10px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05); border: 1px solid #e2e8f0; max-width: 100%;">
            
            <!-- Header -->
            <tr>
              <td style="background-color: #0f172a; padding: 24px 32px; text-align: left;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td>
                      <span style="font-size: 20px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px;">MOM</span>
                      <span style="display: block; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-top: 2px;">Minutes of Meeting System</span>
                    </td>
                    <td align="right">
                      <span style="background-color: #334155; color: #e2e8f0; font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 6px;">
                        UNDANGAN RESMI
                      </span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding: 32px;">
                <p style="margin: 0 0 16px; font-size: 15px; color: #0f172a; font-weight: 600;">
                  Yth. ${attendeeName},
                </p>
                <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #475569;">
                  Anda diundang untuk menghadiri pertemuan rapat kedinasan/kantor dengan rincian jadwal sebagai berikut:
                </p>

                <!-- Box Detail Jadwal -->
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0; margin-bottom: 24px;">
                  <tr>
                    <td style="padding: 20px;">
                      <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 13px; line-height: 1.7;">
                        <tr>
                          <td width="140" style="color: #64748b; font-weight: 600; vertical-align: top; padding-bottom: 8px;">Topik Rapat</td>
                          <td style="color: #0f172a; font-weight: 700; vertical-align: top; padding-bottom: 8px;">${meeting.title}</td>
                        </tr>
                        <tr>
                          <td style="color: #64748b; font-weight: 600; vertical-align: top; padding-bottom: 8px;">Kategori</td>
                          <td style="color: #0f172a; vertical-align: top; padding-bottom: 8px;">${meeting.category || 'Koordinasi'}</td>
                        </tr>
                        <tr>
                          <td style="color: #64748b; font-weight: 600; vertical-align: top; padding-bottom: 8px;">Tanggal</td>
                          <td style="color: #0f172a; font-weight: 600; vertical-align: top; padding-bottom: 8px;">${dateFormatted}</td>
                        </tr>
                        <tr>
                          <td style="color: #64748b; font-weight: 600; vertical-align: top; padding-bottom: 8px;">Waktu</td>
                          <td style="color: #0f172a; font-weight: 600; vertical-align: top; padding-bottom: 8px;">${meeting.start_time} - ${meeting.end_time} WIB</td>
                        </tr>
                        <tr>
                          <td style="color: #64748b; font-weight: 600; vertical-align: top; padding-bottom: 8px;">Tipe / Lokasi</td>
                          <td style="color: #0f172a; vertical-align: top; padding-bottom: 8px;">
                            ${locationLabel} &bull; <strong>${meeting.location_detail || '-'}</strong>
                          </td>
                        </tr>
                        <tr>
                          <td style="color: #64748b; font-weight: 600; vertical-align: top;">No. Referensi</td>
                          <td style="color: #64748b; font-family: monospace; font-size: 12px; vertical-align: top;">${meeting.doc_number || `MOM-${meeting.id}`}</td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                ${videoButtonHtml}

                <!-- Agenda -->
                <div style="margin-bottom: 24px;">
                  <h4 style="margin: 0 0 10px; font-size: 13px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">Agenda Pembahasan:</h4>
                  <ul style="margin: 0; padding-left: 20px; font-size: 13px; line-height: 1.6;">
                    ${agendaItems}
                  </ul>
                </div>

                <p style="margin: 0; font-size: 12px; color: #64748b; line-height: 1.5; border-top: 1px dashed #e2e8f0; padding-top: 16px;">
                  Mohon hadir tepat waktu sesuai jadwal yang telah ditentukan. Notulensi dan butir tindak lanjut rapat akan didokumentasikan melalui sistem MOM.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 16px 32px; text-align: center;">
                <p style="margin: 0; font-size: 11px; color: #94a3b8;">
                  Pesan otomatis dibuat dan dikirim melalui Aplikasi <strong>MOM (Minutes of Meeting)</strong>.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
}

// Buat Template HTML Rangkuman Hasil Rapat (Notulensi & Keputusan)
function buildMeetingSummaryHtml(meeting, actionItems = [], attendeeName = 'Bapak/Ibu Peserta Rapat') {
  const dateFormatted = formatIndonesianDate(meeting.meeting_date);
  
  const notesFormatted = (meeting.notes || 'Belum ada catatan pembahasan.')
    .split('\n')
    .filter(line => line.trim())
    .map(line => `<p style="margin: 0 0 8px; color: #334155; line-height: 1.6;">${line}</p>`)
    .join('');

  const decisionsFormatted = (meeting.decisions || 'Belum ada keputusan tercatat.')
    .split('\n')
    .filter(line => line.trim())
    .map(line => `<li style="margin-bottom: 6px; color: #047857; font-weight: 500;">${line}</li>`)
    .join('');

  const actionRows = actionItems.length > 0 
    ? actionItems.map(item => `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 10px 12px; font-weight: 600; color: #0f172a;">${item.title}</td>
          <td style="padding: 10px 12px; color: #475569;">${item.pic_name || 'Tim Terkait'}</td>
          <td style="padding: 10px 12px; color: #64748b; font-family: monospace;">${item.due_date || '-'}</td>
        </tr>
      `).join('')
    : '<tr><td colspan="3" style="padding: 12px; text-align: center; color: #94a3b8; font-style: italic;">Tidak ada tugas tindak lanjut.</td></tr>';

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Rangkuman Notulensi Rapat</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f1f5f9; padding: 30px 10px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); border: 1px solid #e2e8f0; max-width: 100%;">
            
            <!-- Header -->
            <tr>
              <td style="background-color: #0f172a; padding: 24px 32px; text-align: left;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td>
                      <span style="font-size: 20px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px;">MOM</span>
                      <span style="display: block; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-top: 2px;">Minutes of Meeting System</span>
                    </td>
                    <td align="right">
                      <span style="background-color: #065f46; color: #d1fae5; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 6px;">
                        RISALAH & NOTULENSI
                      </span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding: 32px;">
                <p style="margin: 0 0 16px; font-size: 15px; color: #0f172a; font-weight: 600;">
                  Yth. ${attendeeName},
                </p>
                <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #475569;">
                  Berikut kami sampaikan rangkuman resmi jalannya rapat, butir keputusan, dan penugasan tindak lanjut dari pertemuan:
                </p>

                <!-- Box Detail Rapat -->
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0; margin-bottom: 24px;">
                  <tr>
                    <td style="padding: 16px 20px; font-size: 13px; line-height: 1.6;">
                      <div><strong style="color: #0f172a;">${meeting.title}</strong></div>
                      <div style="color: #64748b; font-size: 12px; margin-top: 4px;">
                        ${dateFormatted} &bull; ${meeting.start_time} - ${meeting.end_time} WIB &bull; Ref: ${meeting.doc_number || `MOM-${meeting.id}`}
                      </div>
                    </td>
                  </tr>
                </table>

                <!-- 1. Catatan Pembahasan -->
                <div style="margin-bottom: 24px;">
                  <h4 style="margin: 0 0 10px; font-size: 13px; font-weight: 700; color: #0f172a; text-transform: uppercase; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px;">
                    1. Catatan Pembahasan
                  </h4>
                  <div style="font-size: 13px; background-color: #ffffff; padding: 12px 0;">
                    ${notesFormatted}
                  </div>
                </div>

                <!-- 2. Keputusan Rapat -->
                <div style="margin-bottom: 24px;">
                  <h4 style="margin: 0 0 10px; font-size: 13px; font-weight: 700; color: #065f46; text-transform: uppercase; border-bottom: 2px solid #a7f3d0; padding-bottom: 6px;">
                    2. Butir Keputusan Final
                  </h4>
                  <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 14px 18px;">
                    <ul style="margin: 0; padding-left: 18px; font-size: 13px; line-height: 1.6;">
                      ${decisionsFormatted}
                    </ul>
                  </div>
                </div>

                <!-- 3. Tindak Lanjut (Action Items) -->
                <div style="margin-bottom: 24px;">
                  <h4 style="margin: 0 0 10px; font-size: 13px; font-weight: 700; color: #0f172a; text-transform: uppercase; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px;">
                    3. Penugasan Tindak Lanjut (Action Items)
                  </h4>
                  <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 12px; border-collapse: collapse; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden;">
                    <thead>
                      <tr style="background-color: #f1f5f9; text-align: left; color: #475569;">
                        <th style="padding: 10px 12px;">Tugas</th>
                        <th style="padding: 10px 12px;">PIC</th>
                        <th style="padding: 10px 12px;">Tenggat</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${actionRows}
                    </tbody>
                  </table>
                </div>

                <p style="margin: 0; font-size: 12px; color: #64748b; line-height: 1.5; border-top: 1px dashed #e2e8f0; padding-top: 16px;">
                  Dokumen ini merupakan arsip resmi risalah rapat yang tercatat pada sistem MOM.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 16px 32px; text-align: center;">
                <p style="margin: 0; font-size: 11px; color: #94a3b8;">
                  Dokumen otomatis dikirim melalui Sistem Notulensi Digital <strong>MOM (Minutes of Meeting)</strong>.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
}

// Kirim Rangkuman Rapat ke Seluruh Peserta
async function sendMeetingSummary(meetingId, targetEmails = null) {
  const meeting = db.prepare('SELECT * FROM meetings WHERE id = ?').get(meetingId);
  if (!meeting) {
    throw new Error('Jadwal rapat tidak ditemukan.');
  }

  const actionItems = db.prepare(`
    SELECT ai.*, u.name as pic_name
    FROM action_items ai
    LEFT JOIN users u ON ai.pic_id = u.id
    WHERE ai.meeting_id = ?
    ORDER BY ai.due_date ASC
  `).all(meetingId);

  const settings = getEmailSettings();
  const transporter = createTransporter(settings);

  if (!transporter) {
    return {
      success: false,
      configured: false,
      message: 'Koneksi email pengirim (SMTP) belum diatur. Silakan atur email & App Password Anda di menu Settings > Koneksi Email.',
      meeting
    };
  }

  // Ambil peserta rapat
  const attendees = db.prepare(`
    SELECT a.*, u.name, u.email, u.role
    FROM attendees a
    JOIN users u ON a.user_id = u.id
    WHERE a.meeting_id = ?
  `).all(meetingId);

  let recipients = [];
  if (targetEmails && Array.isArray(targetEmails) && targetEmails.length > 0) {
    recipients = targetEmails.map(e => ({ name: 'Peserta', email: e.trim() }));
  } else {
    recipients = attendees
      .filter(a => a.email && a.email.includes('@'))
      .map(a => ({ name: a.name, email: a.email }));
  }

  if (recipients.length === 0) {
    return {
      success: false,
      configured: true,
      message: 'Tidak ada email peserta yang valid untuk dikirimi rangkuman.'
    };
  }

  const results = [];
  const senderName = settings.smtp_from_name || 'MOM System';
  const senderEmail = settings.smtp_user;
  const fromAddress = `"${senderName}" <${senderEmail}>`;

  for (const r of recipients) {
    try {
      const htmlContent = buildMeetingSummaryHtml(meeting, actionItems, r.name);
      const info = await transporter.sendMail({
        from: fromAddress,
        to: r.email,
        subject: `[Notulensi & Keputusan] ${meeting.title} - ${meeting.meeting_date}`,
        html: htmlContent
      });

      results.push({ email: r.email, name: r.name, status: 'sent', messageId: info.messageId });
    } catch (err) {
      results.push({ email: r.email, name: r.name, status: 'failed', error: err.message });
    }
  }

  const sentCount = results.filter(r => r.status === 'sent').length;

  return {
    success: sentCount > 0,
    configured: true,
    sentCount,
    totalCount: recipients.length,
    results,
    message: sentCount > 0
      ? `Rangkuman rapat berhasil dikirim ke ${sentCount} dari ${recipients.length} peserta.`
      : `Gagal mengirim email: ${results[0]?.error || 'Periksa koneksi SMTP Anda.'}`
  };
}

// Kirim Undangan Rapat ke Seluruh Peserta atau Target Tertentu
async function sendMeetingInvitations(meetingId, targetEmails = null) {
  const meeting = db.prepare('SELECT * FROM meetings WHERE id = ?').get(meetingId);
  if (!meeting) {
    throw new Error('Jadwal rapat tidak ditemukan.');
  }

  const settings = getEmailSettings();
  const transporter = createTransporter(settings);

  if (!transporter) {
    return {
      success: false,
      configured: false,
      message: 'Koneksi email pengirim (SMTP) belum diatur. Silakan atur email & App Password Anda di menu Settings > Koneksi Email.',
      meeting
    };
  }

  // Dapatkan daftar peserta dari database
  const attendees = db.prepare(`
    SELECT a.*, u.name, u.email, u.role
    FROM attendees a
    JOIN users u ON a.user_id = u.id
    WHERE a.meeting_id = ?
  `).all(meetingId);

  // Filter email yang valid
  let recipients = [];
  if (targetEmails && Array.isArray(targetEmails) && targetEmails.length > 0) {
    recipients = targetEmails.map(e => ({ name: 'Peserta', email: e.trim() }));
  } else {
    recipients = attendees
      .filter(a => a.email && a.email.includes('@') && !a.email.endsWith('@kantor.id') && !a.email.endsWith('@kantor.com'))
      .map(a => ({ name: a.name, email: a.email }));
    
    // Jika semua peserta menggunakan email dummy internal (@kantor.id / @kantor.com),
    // kita tetap siapkan agar bisa dicoba jika ada email riil, atau kirim ke email pengirim sebagai salinan
    if (recipients.length === 0) {
      recipients = attendees
        .filter(a => a.email && a.email.includes('@'))
        .map(a => ({ name: a.name, email: a.email }));
    }
  }

  if (recipients.length === 0) {
    return {
      success: false,
      configured: true,
      message: 'Tidak ada email peserta yang valid untuk dikirimi undangan.'
    };
  }

  const results = [];
  const senderName = settings.smtp_from_name || 'MOM System';
  const senderEmail = settings.smtp_user;
  const fromAddress = `"${senderName}" <${senderEmail}>`;

  for (const r of recipients) {
    try {
      const htmlContent = buildInvitationHtml(meeting, r.name);
      const info = await transporter.sendMail({
        from: fromAddress,
        to: r.email,
        subject: `[Undangan Rapat] ${meeting.title} - ${meeting.meeting_date}`,
        html: htmlContent
      });

      results.push({ email: r.email, name: r.name, status: 'sent', messageId: info.messageId });
    } catch (err) {
      results.push({ email: r.email, name: r.name, status: 'failed', error: err.message });
    }
  }

  const sentCount = results.filter(r => r.status === 'sent').length;

  return {
    success: sentCount > 0,
    configured: true,
    sentCount,
    totalCount: recipients.length,
    results,
    message: sentCount > 0
      ? `Undangan rapat berhasil dikirim ke ${sentCount} dari ${recipients.length} peserta.`
      : `Gagal mengirim email: ${results[0]?.error || 'Periksa koneksi SMTP Anda.'}`
  };
}

// Uji coba koneksi SMTP (Kirim email percobaan)
async function testEmailConnection(testRecipient = null, customConfig = null) {
  const config = customConfig || getEmailSettings();
  const transporter = createTransporter(config);

  if (!transporter) {
    return {
      success: false,
      message: 'Email pengirim dan Password Aplikasi (App Password) tidak boleh kosong.'
    };
  }

  try {
    // 1. Verifikasi koneksi handshake SMTP
    await transporter.verify();

    // 2. Jika ada email tujuan tes, kirim email verifikasi
    const recipient = testRecipient || config.smtp_user;
    if (recipient) {
      const senderName = config.smtp_from_name || 'MOM System';
      await transporter.sendMail({
        from: `"${senderName}" <${config.smtp_user}>`,
        to: recipient,
        subject: 'Uji Coba Koneksi Email MOM Berhasil!',
        html: `
          <div style="font-family: sans-serif; padding: 20px; background: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0; max-width: 500px;">
            <h3 style="color: #0f172a; margin-top: 0;">🎉 Koneksi Email Berhasil Terhubung!</h3>
            <p style="color: #475569; font-size: 14px; line-height: 1.5;">
              Aplikasi <strong>MOM (Minutes of Meeting)</strong> Anda kini telah berhasil terhubung dengan akun email <strong>${config.smtp_user}</strong>.
            </p>
            <p style="color: #64748b; font-size: 13px;">
              Mulai sekarang, Anda dan tim dapat mengirimkan jadwal serta undangan rapat secara otomatis ke seluruh peserta.
            </p>
          </div>
        `
      });
    }

    return {
      success: true,
      message: `Koneksi SMTP berhasil! Email uji coba telah dikirim ke ${recipient}.`
    };
  } catch (err) {
    const msg = err.message || '';
    const isBadCredentials = msg.includes('535') || msg.includes('BadCredentials') || msg.includes('Username and Password not accepted');
    return {
      success: false,
      isBadCredentials,
      message: isBadCredentials
        ? 'Google menolak login. Untuk akun Gmail, Anda WAJIB menggunakan 16 digit Sandi Aplikasi (App Password), BUKAN password login akun biasa.'
        : `Koneksi gagal: ${msg}`
    };
  }
}

// Verifikasi koneksi SMTP saja tanpa kirim email
async function verifyConnection(customConfig = null) {
  const config = customConfig || getEmailSettings();
  const transporter = createTransporter(config);

  if (!transporter) {
    return {
      success: false,
      message: 'Email pengirim dan Password Aplikasi tidak boleh kosong.'
    };
  }

  try {
    await transporter.verify();
    return {
      success: true,
      message: 'Koneksi ke server email berhasil diverifikasi!'
    };
  } catch (err) {
    const msg = err.message || '';
    const isBadCredentials = msg.includes('535') || msg.includes('BadCredentials') || msg.includes('Username and Password not accepted');
    return {
      success: false,
      isBadCredentials,
      message: isBadCredentials
        ? 'Google menolak login. Untuk akun Gmail, Anda WAJIB menggunakan 16 digit Sandi Aplikasi (App Password), BUKAN password login akun biasa.'
        : `Gagal verifikasi: ${msg}`
    };
  }
}

module.exports = {
  getEmailSettings,
  saveEmailSettings,
  sendMeetingInvitations,
  sendMeetingSummary,
  testEmailConnection,
  verifyConnection,
  buildInvitationHtml,
  buildMeetingSummaryHtml
};

