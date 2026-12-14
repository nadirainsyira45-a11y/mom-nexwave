
// Sub-Tab Switcher Pra-Rapat (Jadwal Rapat vs Kelola Anggota)
function switchPraRapatSubTab(subTab) {
  const tabJadwal = document.getElementById('praRapatSubJadwal');
  const tabAnggota = document.getElementById('praRapatSubAnggota');
  const btnJadwal = document.getElementById('subtab-btn-jadwal');
  const btnAnggota = document.getElementById('subtab-btn-anggota');



  if (subTab === 'anggota') {
    if (tabJadwal) tabJadwal.classList.add('hidden');
    if (tabAnggota) tabAnggota.classList.remove('hidden');
    if (btnJadwal) {
      btnJadwal.className = 'px-3.5 py-1.5 rounded-md font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition';
    }
    if (btnAnggota) {
      btnAnggota.className = 'px-3.5 py-1.5 rounded-md font-semibold bg-white text-slate-900 shadow-2xs flex items-center gap-1.5 transition';
    }
    renderUsersTable();
  } else {
    if (tabAnggota) tabAnggota.classList.add('hidden');
    if (tabJadwal) tabJadwal.classList.remove('hidden');
    if (btnJadwal) {
      btnJadwal.className = 'px-3.5 py-1.5 rounded-md font-semibold bg-white text-slate-900 shadow-2xs flex items-center gap-1.5 transition';
    }
    if (btnAnggota) {
      btnAnggota.className = 'px-3.5 py-1.5 rounded-md font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition';
    }
    renderAttendeeCheckboxes();
  }
}
// ================= MULTI-LANGUAGE / I18N SYSTEM (ID & EN) =================
let currentAppLang = localStorage.getItem('mom_app_lang') || 'id';

const I18N_DICT = {
  id: {
    momTitle: 'Minutes of Meeting',
    btnSettings: 'Settings',
    settingsTitle: 'Pengaturan Tampilan',
    screenOrient: 'Orientasi Layar Kerja:',
    orientAuto: 'Otomatis (Sesuai Layar)',
    orientLandscape: 'Landscape (Berdampingan)',
    orientPortrait: 'Portrait (Vertikal Penuh)',
    langLabel: 'Bahasa / Language:',
    emailConn: 'Koneksi Email',
    assistantAi: 'Asisten AI',
    account: 'Akun',

    navDashboard: 'Dashboard',
    navPreMeeting: 'Pra-Rapat',
    navInMeeting: 'Ruang Notulensi',
    navTranscribe: 'Transkripsi Audio',
    navActions: 'Tindak Lanjut',
    navApprovals: 'Persetujuan',
    navArchive: 'Arsip Notulensi',

    actionsHeaderTitle: 'Pelacakan Tindak Lanjut',
    actionsHeaderSubtitle: 'Pantau eksekusi tugas hasil notulensi rapat PT Nexwave secara terpusat',
    btnNewAction: 'Tambah Tugas Baru',
    statTotal: 'Total Tugas:',
    statPending: 'Menunggu:',
    statInProgress: 'Dikerjakan:',
    statOnHold: 'Terkendala:',
    statReview: 'Butuh Review:',
    statCompleted: 'Selesai:',
    completionRate: 'Tingkat Penyelesaian:',

    searchPlaceholder: 'Cari tugas, PIC, atau rapat...',
    allMeetings: 'Semua Rapat',
    allStatuses: 'Semua Status',
    myTasks: 'Tugas Saya',
    viewKanban: 'Papan Kanban',
    viewTable: 'Tabel Ringkasan',

    colPending: 'Menunggu',
    colInProgress: 'Dikerjakan',
    colOnHold: 'Terkendala',
    colReview: 'Butuh Review',
    colCompleted: 'Selesai',

    btnStart: 'Mulai Kerjakan',
    btnOnHold: 'Tandai Kendala',
    btnOnHoldShort: 'Kendala',
    btnSubmitReview: 'Ajukan Review',
    btnResume: 'Lanjutkan Kerjakan',
    btnRevise: 'Revisi',
    btnComplete: 'Selesaikan',
    btnReturnQueue: 'Kembalikan ke antrean',
    queueText: 'Antrean',
    statusDoneText: 'Tuntas',
    btnChange: 'Ubah',

    onHoldTitle: 'STATUS: TERKENDALA / ON HOLD',
    onHoldDesc: 'Pengerjaan tertunda sementara menunggu koordinasi eksternal atau vendor.',
    completionTitle: 'HASIL PENGERJAAN:',

    noPending: 'Tidak ada tugas menunggu',
    noInProgress: 'Tidak ada tugas dikerjakan',
    noOnHold: 'Tidak ada tugas terkendala',
    noReview: 'Tidak ada tugas butuh review',
    noCompleted: 'Tidak ada tugas selesai',

    thTask: 'Tugas Tindak Lanjut',
    thMeeting: 'Rapat Asal',
    thPic: 'PIC Penanggung Jawab',
    thDueDate: 'Tenggat Waktu',
    thStatus: 'Status',
    thNotes: 'Bukti / Catatan Hasil',
    thAction: 'Aksi',
    tableBtnStart: 'Mulai',
    tableBtnReview: 'Review',
    tableBtnResume: 'Lanjutkan',

    langSwitched: 'Bahasa berhasil diubah ke Bahasa Indonesia'
  },
  en: {
    momTitle: 'Minutes of Meeting',
    btnSettings: 'Settings',
    settingsTitle: 'Settings',
    screenOrient: 'Layout:',
    orientAuto: 'Auto',
    orientLandscape: 'Landscape',
    orientPortrait: 'Portrait',
    langLabel: 'Language:',
    emailConn: 'Email',
    assistantAi: 'AI Copilot',
    account: 'Account',

    navDashboard: 'Dashboard',
    navPreMeeting: 'Schedule',
    navInMeeting: 'Meeting',
    navTranscribe: 'Transcript',
    navActions: 'Action Items',
    navApprovals: 'Approvals',
    navArchive: 'Archive',

    actionsHeaderTitle: 'Action Items',
    actionsHeaderSubtitle: 'Track and manage all meeting tasks in one place.',
    btnNewAction: '+ New Task',
    statTotal: 'Total:',
    statPending: 'To Do:',
    statInProgress: 'In Progress:',
    statOnHold: 'On Hold:',
    statReview: 'Review:',
    statCompleted: 'Done:',
    completionRate: 'Progress:',

    searchPlaceholder: 'Search task, PIC...',
    allMeetings: 'All Meetings',
    allStatuses: 'All Status',
    myTasks: 'My Tasks',
    viewKanban: 'Kanban',
    viewTable: 'Table',

    colPending: 'To Do',
    colInProgress: 'In Progress',
    colOnHold: 'On Hold',
    colReview: 'Review',
    colCompleted: 'Done',

    btnStart: 'Start',
    btnOnHold: 'Hold',
    btnOnHoldShort: 'Hold',
    btnSubmitReview: 'Send Review',
    btnResume: 'Resume',
    btnRevise: 'Revise',
    btnComplete: 'Done',
    btnReturnQueue: 'Back',
    queueText: 'Back',
    statusDoneText: 'Done',
    btnChange: 'Edit',

    onHoldTitle: 'ON HOLD',
    onHoldDesc: 'Waiting for vendor or third party response.',
    completionTitle: 'RESULT / PROOF:',

    noPending: 'No tasks',
    noInProgress: 'No tasks',
    noOnHold: 'No tasks on hold',
    noReview: 'No tasks in review',
    noCompleted: 'No finished tasks',

    thTask: 'Task',
    thMeeting: 'Meeting',
    thPic: 'PIC',
    thDueDate: 'Due Date',
    thStatus: 'Status',
    thNotes: 'Result Note',
    thAction: 'Action',
    tableBtnStart: 'Start',
    tableBtnReview: 'Review',
    tableBtnResume: 'Resume',

    langSwitched: 'Switched to English'
  }
};

function t(key) {
  const dict = I18N_DICT[currentAppLang] || I18N_DICT.id;
  return dict[key] || key;
}

function setAppLanguage(lang) {
  currentAppLang = (lang === 'en') ? 'en' : 'id';
  localStorage.setItem('mom_app_lang', currentAppLang);
  applyTranslations();
  applyActionItemFilters();
  showToast(t('langSwitched'));
}

function toggleAppLanguage() {
  setAppLanguage(currentAppLang === 'id' ? 'en' : 'id');
}

function applyTranslations() {
  const dict = I18N_DICT[currentAppLang] || I18N_DICT.id;

  // 1. Text content elements
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });

  // 2. Input placeholder elements
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (dict[key]) el.placeholder = dict[key];
  });

  // 3. Navbar language toggle badge
  const navFlag = document.getElementById('navLangFlag');
  const navLabel = document.getElementById('navLangLabel');
  if (navFlag) navFlag.textContent = currentAppLang === 'en' ? '🇬🇧' : '🇮🇩';
  if (navLabel) navLabel.textContent = currentAppLang === 'en' ? 'EN' : 'ID';

  // 4. Settings menu language buttons style
  const optId = document.getElementById('optLangId');
  const optEn = document.getElementById('optLangEn');
  if (optId && optEn) {
    if (currentAppLang === 'id') {
      optId.className = 'px-2 py-1.5 rounded text-xs font-semibold flex items-center justify-center gap-1 border border-slate-300 bg-slate-100 text-slate-900 transition';
      optEn.className = 'px-2 py-1.5 rounded text-xs font-medium flex items-center justify-center gap-1 border border-transparent hover:bg-slate-50 text-slate-600 transition';
    } else {
      optEn.className = 'px-2 py-1.5 rounded text-xs font-semibold flex items-center justify-center gap-1 border border-slate-300 bg-slate-100 text-slate-900 transition';
      optId.className = 'px-2 py-1.5 rounded text-xs font-medium flex items-center justify-center gap-1 border border-transparent hover:bg-slate-50 text-slate-600 transition';
    }
  }

  // 5. Update Status Filter Dropdown Text
  const statusFilter = document.getElementById('actionStatusFilter');
  if (statusFilter) {
    const opts = statusFilter.options;
    for (let i = 0; i < opts.length; i++) {
      const val = opts[i].value;
      if (val === 'all') opts[i].textContent = dict.allStatuses;
      else if (val === 'pending') opts[i].textContent = dict.colPending;
      else if (val === 'in_progress') opts[i].textContent = dict.colInProgress;
      else if (val === 'on_hold') opts[i].textContent = dict.colOnHold;
      else if (val === 'review') opts[i].textContent = dict.colReview;
      else if (val === 'completed') opts[i].textContent = dict.colCompleted;
    }
  }

  // 6. Refresh Meeting Filter text if loaded
  if (typeof populateActionMeetingFilter === 'function' && typeof allLoadedActions !== 'undefined') {
    populateActionMeetingFilter();
  }
}

// State Application
let currentUser = null;
let allUsers = [];
let allMeetings = [];
let currentMeeting = null;
let speechRecognition = null;
let isRecording = false;

// DOM Ready
document.addEventListener('DOMContentLoaded', async () => {
  applyTranslations();
  initSplashScreen();
  await loadUsers();
  await loadDashboard();
  initSpeechRecognition();
  initSignatureCanvas();
  checkEmailStatus();
  checkLoginOnboarding();
  selectMeetingPlatform('google_meet');

  // Auto Keep-Alive: jaga agar server cloud tidak tertidur selama aplikasi dibuka
  setInterval(() => {
    fetch('/api/users', { cache: 'no-store' }).catch(() => {});
  }, 8 * 60 * 1000);
});

// ================= CINEMATIC PARTICLE SPLASH SCREEN (SERPIHAN PARTIKEL ASSEMBLE & WIND DISINTEGRATE) =================
let splashParticles = [];
let splashAnimationId = null;
let splashPhase = 'idle'; // 'assembling', 'formed', 'disintegrating', 'done'
let splashStartTime = 0;
let splashDisintegrateTime = 0;
const splashAssemblyDuration = 1300; // ms

function initSplashScreen() {
  const splash = document.getElementById('splashScreen');
  const canvas = document.getElementById('splashParticleCanvas');
  const textGroup = document.getElementById('splashTextGroup');
  const realLogo = document.getElementById('splashRealLogo');
  if (!splash) return;

  // Clear any previous running state
  if (splashAnimationId) cancelAnimationFrame(splashAnimationId);
  splash.style.display = 'flex';
  splash.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
  if (textGroup) textGroup.classList.add('opacity-0');
  if (realLogo) {
    realLogo.classList.add('opacity-0');
    realLogo.style.transform = 'translateY(0px)';
  }

  // Auto-dismiss otomatis dalam 2.8 detik agar tidak pernah macet
  setTimeout(() => {
    if (splashPhase !== 'done' && splashPhase !== 'disintegrating') {
      triggerSplashDisintegration();
    }
  }, 2800);

  if (!canvas) {
    if (realLogo) realLogo.classList.remove('opacity-0');
    if (textGroup) textGroup.classList.remove('opacity-0');
    return;
  }

  const img = new Image();
  img.src = '/mom_logo.svg';
  img.onload = () => {
    try {
      buildSplashParticlesFromImage(img);
    } catch (e) {
      if (realLogo) realLogo.classList.remove('opacity-0');
      if (textGroup) textGroup.classList.remove('opacity-0');
    }
  };
  img.onerror = () => {
    if (realLogo) realLogo.classList.remove('opacity-0');
    if (textGroup) textGroup.classList.remove('opacity-0');
  };
}

function buildSplashParticlesFromImage(img) {
  const off = document.createElement('canvas');
  off.width = 600;
  off.height = 200;
  const octx = off.getContext('2d');

  // MOM vector logo aspect ratio 800 / 320 = 2.5
  const aspect = (img.width && img.height) ? (img.width / img.height) : 2.5;
  const targetW = 420;
  const targetH = targetW / aspect;
  const startX = (600 - targetW) / 2;
  const startY = (200 - targetH) / 2;

  octx.drawImage(img, startX, startY, targetW, targetH);
  const imgData = octx.getImageData(0, 0, 600, 200).data;

  splashParticles = [];
  const step = 4; // smooth, delicate particles

  for (let y = 0; y < 200; y += step) {
    for (let x = 0; x < 600; x += step) {
      const idx = (y * 600 + x) * 4;
      const a = imgData[idx + 3];
      if (a > 40) {
        const r = imgData[idx];
        const g = imgData[idx + 1];
        const b = imgData[idx + 2];

        let colorStr = `${r}, ${g}, ${b}`;
        if (g > 150 && b > 200) {
          colorStr = '56, 189, 248'; // electric cyan
        } else if (b > 180) {
          colorStr = '37, 99, 235'; // royal blue
        } else {
          colorStr = '224, 242, 254'; // ice cyan white
        }

        // Random starting origin scattered outward
        const angle = Math.random() * Math.PI * 2;
        const dist = 140 + Math.random() * 260;
        const originX = x + Math.cos(angle) * dist;
        const originY = y + Math.sin(angle) * dist;

        splashParticles.push({
          originX: originX,
          originY: originY,
          targetX: x,
          targetY: y,
          x: originX,
          y: originY,
          color: colorStr,
          size: Math.random() * 1.6 + 1.2,
          alpha: 0,
          delay: Math.random() * 0.35,
          windSpeed: Math.random() * 6.5 + 4,
          windAngle: (Math.random() - 0.5) * 2 - 0.6,
          windDelay: Math.random() * 0.3
        });
      }
    }
  }

  splashStartTime = performance.now();
  splashPhase = 'assembling';
  splashAnimationId = requestAnimationFrame(animateSplashParticles);
}

function animateSplashParticles(now) {
  const canvas = document.getElementById('splashParticleCanvas');
  const realLogo = document.getElementById('splashRealLogo');
  const textGroup = document.getElementById('splashTextGroup');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const elapsed = now - splashStartTime;

  if (splashPhase === 'assembling') {
    const progress = Math.min(1, elapsed / splashAssemblyDuration);

    // As particles converge past 65%, cross-fade the real crisp logo in!
    if (progress >= 0.65 && realLogo && realLogo.classList.contains('opacity-0')) {
      realLogo.classList.remove('opacity-0');
    }

    for (let i = 0; i < splashParticles.length; i++) {
      const p = splashParticles[i];
      const pProgress = Math.max(0, Math.min(1, (progress - p.delay) / (1 - p.delay)));
      const ease = 1 - Math.pow(1 - pProgress, 3);

      p.x = p.originX + (p.targetX - p.originX) * ease;
      p.y = p.originY + (p.targetY - p.originY) * ease;
      // Fade out particles as real logo takes over
      p.alpha = progress >= 0.75 ? Math.max(0, 1 - (progress - 0.75) * 4) : ease;

      if (p.alpha > 0) {
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
    }

    if (progress >= 1) {
      splashPhase = 'formed';
      if (realLogo) realLogo.classList.remove('opacity-0');
      if (textGroup) textGroup.classList.remove('opacity-0');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    splashAnimationId = requestAnimationFrame(animateSplashParticles);
  } else if (splashPhase === 'formed') {
    // Logo is formed: real, crisp, solid logo is displayed with a gentle float
    const breathe = Math.sin(now * 0.0025) * 2;
    if (realLogo) {
      realLogo.style.transform = `translateY(${breathe}px)`;
    }
    splashAnimationId = requestAnimationFrame(animateSplashParticles);
  } else if (splashPhase === 'disintegrating') {
    let alive = 0;
    const dElapsed = (now - splashDisintegrateTime) / 1000;

    for (let i = 0; i < splashParticles.length; i++) {
      const p = splashParticles[i];
      if (dElapsed >= p.windDelay) {
        p.x += p.windSpeed;
        p.y += p.windAngle;
        p.alpha -= 0.028;
      }

      if (p.alpha > 0) {
        alive++;
        ctx.fillStyle = `rgba(${p.color}, ${Math.max(0, p.alpha)})`;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
    }

    if (alive > 0) {
      splashAnimationId = requestAnimationFrame(animateSplashParticles);
    } else {
      finishSplashDismiss();
    }
  }
}

function handleSplashClick() {
  triggerSplashDisintegration();
}

function triggerSplashDisintegration() {
  if (splashPhase === 'disintegrating' || splashPhase === 'done') return;

  splashPhase = 'disintegrating';
  splashDisintegrateTime = performance.now();

  const realLogo = document.getElementById('splashRealLogo');
  const textGroup = document.getElementById('splashTextGroup');
  const splash = document.getElementById('splashScreen');

  // Immediately hide real solid logo so particles explode in its place!
  if (realLogo) realLogo.classList.add('opacity-0');
  if (textGroup) textGroup.classList.add('opacity-0');

  // Reset particles onto their exact logo positions for the disintegration burst
  for (let i = 0; i < splashParticles.length; i++) {
    const p = splashParticles[i];
    p.x = p.targetX + (Math.random() - 0.5) * 4;
    p.y = p.targetY + (Math.random() - 0.5) * 4;
    p.alpha = 0.95;
    p.windSpeed = Math.random() * 7 + 4.5;
    p.windAngle = (Math.random() - 0.5) * 2.5 - 0.8; // upward gust
    p.windDelay = Math.random() * 0.35; // staggered dissolution
  }

  // Fade out splash background overlay to reveal workspace
  if (splash) splash.classList.add('opacity-0', 'pointer-events-none');

  setTimeout(finishSplashDismiss, 900);
}

function finishSplashDismiss() {
  splashPhase = 'done';
  if (splashAnimationId) {
    cancelAnimationFrame(splashAnimationId);
    splashAnimationId = null;
  }
  const splash = document.getElementById('splashScreen');
  if (splash) {
    splash.classList.add('hidden', 'opacity-0', 'pointer-events-none');
    splash.style.display = 'none';
  }
}

function dismissSplashScreen() {
  triggerSplashDisintegration();
}

function replaySplashScreen() {
  initSplashScreen();
}

// Toast notification
function showToast(message, isError = false) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  const toastIcon = document.getElementById('toastIcon');

  toastMsg.textContent = message;
  toastIcon.className = isError
    ? 'fa-solid fa-circle-exclamation text-rose-400 text-sm'
    : 'fa-solid fa-circle-check text-emerald-400 text-sm';

  toast.classList.remove('translate-y-20', 'opacity-0');
  setTimeout(() => {
    toast.classList.add('translate-y-20', 'opacity-0');
  }, 3500);
}

// 1. Load Users & Switch Roles
async function loadUsers() {
  try {
    const res = await fetch('/api/users');
    allUsers = await res.json();

    const roleSelector = document.getElementById('roleSelector');
    roleSelector.innerHTML = allUsers.map(u => `
      <option value="${u.id}">${u.name} (${u.role.toUpperCase()})</option>
    `).join('');

    // Prioritaskan akun yang tersimpan di perangkat lokal, jika perangkat baru gunakan akun netral (tidak membocorkan akun pribadi)
    const savedUserId = localStorage.getItem('mom_logged_in_user_id');
    let defaultUser = null;
    if (savedUserId && allUsers.some(u => u.id == savedUserId)) {
      defaultUser = allUsers.find(u => u.id == savedUserId);
    } else {
      // Akun netral untuk perangkat baru (kosongan)
      defaultUser = allUsers.find(u => u.role === 'peserta') || allUsers.find(u => u.role === 'notulis') || allUsers[0];
    }

    if (!currentUser || !allUsers.some(u => u.id === currentUser.id)) {
      currentUser = defaultUser;
    } else {
      currentUser = allUsers.find(u => u.id === currentUser.id);
    }

    if (currentUser) {
      roleSelector.value = currentUser.id;
      updateUserBadge();
    }

    // Populate attendees in form Pra-Rapat
    renderAttendeeCheckboxes();
    // Populate PIC in quick action
    renderPicSelect();
    // Populate Users Table
    renderUsersTable();
  } catch (err) {
    console.error('Gagal memuat master pengguna:', err);
  }
}

function switchUserRole(userId) {
  currentUser = allUsers.find(u => u.id == userId);
  if (currentUser) {
    localStorage.setItem('mom_logged_in_user_id', currentUser.id);
  }
  updateUserBadge();
  showToast(`Beralih akun: ${currentUser.name} (${currentUser.role})`);

  loadDashboard();
  loadApprovals();
}

function updateUserBadge() {
  if (!currentUser) return;
  const nameEl = document.getElementById('userFullName');
  const roleEl = document.getElementById('userRolePosition');
  const avatarEl = document.getElementById('currentUserAvatar');

  if (nameEl) nameEl.textContent = currentUser.name;
  if (roleEl) {
    if (currentUser.email && !currentUser.email.endsWith('@kantor.id')) {
      roleEl.textContent = currentUser.email;
    } else {
      let label = capitalize(currentUser.role);
      if (currentUser.position && currentUser.position !== '-') {
        label += ` • ${currentUser.position}`;
      } else if (currentUser.department && currentUser.department !== '-') {
        label += ` • ${currentUser.department}`;
      }
      roleEl.textContent = label;
    }
  }

  if (avatarEl) {
    const isPhoto = currentUser.avatar && (currentUser.avatar.startsWith('data:image/') || currentUser.avatar.startsWith('http') || currentUser.avatar.startsWith('/'));
    if (isPhoto) {
      avatarEl.innerHTML = `<img src="${currentUser.avatar}" alt="${escapeHtml(currentUser.name)}" class="w-full h-full rounded-full object-cover">`;
    } else {
      const initials = (currentUser.avatar && currentUser.avatar.length <= 4)
        ? currentUser.avatar
        : (currentUser.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() || 'NI');
      avatarEl.innerHTML = `<span class="font-bold text-[11px] text-white leading-none">${escapeHtml(initials)}</span>`;
    }
  }
}

// Buka file dialog untuk pasang foto profil
function triggerAvatarUpload() {
  const fileInput = document.getElementById('userAvatarFileInput');
  if (fileInput) fileInput.click();
}

// Proses file foto profil pengguna (Resize otomatis & simpan ke akun)
async function handleAvatarFileChange(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    showToast('Harap pilih file gambar (JPG, PNG, atau WEBP)', true);
    return;
  }

  showToast('Sedang memproses foto profil...');

  const reader = new FileReader();
  reader.onload = function (e) {
    const img = new Image();
    img.onload = async function () {
      const canvas = document.createElement('canvas');
      const size = 256;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');

      // Crop tengah menjadi bujursangkar
      const minDim = Math.min(img.width, img.height);
      const sx = (img.width - minDim) / 2;
      const sy = (img.height - minDim) / 2;
      ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

      const base64Data = canvas.toDataURL('image/jpeg', 0.85);

      try {
        const userId = currentUser ? currentUser.id : 7;
        const res = await fetch(`/api/users/${userId}/avatar`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ avatar: base64Data })
        });
        const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();
        if (data.user) {
          currentUser = data.user;
          // Update in allUsers array
          const idx = allUsers.findIndex(u => u.id === currentUser.id);
          if (idx !== -1) allUsers[idx] = currentUser;

          updateUserBadge();
          renderUsersTable();
          showToast('🎉 Foto profil Anda berhasil dipasang!');
        } else {
          showToast(data.error || 'Gagal menyimpan foto profil', true);
        }
      } catch (err) {
        showToast('Gagal menghubungi server: ' + err.message, true);
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// ================= MODAL LOGIN & ONBOARDING EMAIL =================

// Toggle Lihat / Sembunyikan Password
function togglePasswordVisibility(inputId, iconId) {
  const input = document.getElementById(inputId);
  const icon = document.getElementById(iconId);
  if (!input) return;

  if (input.type === 'password') {
    input.type = 'text';
    if (icon) {
      icon.className = 'fa-solid fa-eye-slash text-xs text-indigo-600';
    }
  } else {
    input.type = 'password';
    if (icon) {
      icon.className = 'fa-solid fa-eye text-xs text-slate-400';
    }
  }
}

// Buka Modal Login / Hubungkan Email
function openLoginModal() {
  const modal = document.getElementById('loginModal');
  if (!modal) return;
  modal.classList.remove('hidden');

  const btnClose = document.getElementById('btnCloseLoginModal');
  if (btnClose) {
    btnClose.classList.remove('hidden');
  }

  // Pre-fill fields jika sudah ada data akun tersimpan
  const emailInput = document.getElementById('loginEmail');
  const nameInput = document.getElementById('loginName');
  const passInput = document.getElementById('loginAppPassword');

  if (emailInput && !emailInput.value) {
    if (currentUser && currentUser.email && !currentUser.email.endsWith('@kantor.id')) {
      emailInput.value = currentUser.email;
    } else {
      emailInput.value = '';
    }
  }

  if (nameInput && !nameInput.value) {
    if (currentUser && currentUser.name && !currentUser.name.includes('Rapat')) {
      nameInput.value = currentUser.name;
    } else {
      nameInput.value = '';
    }
  }

  if (passInput) {
    if (emailConfigCache?.saved_pass) {
      passInput.value = emailConfigCache.saved_pass;
    }
    passInput.placeholder = '16 digit sandi aplikasi Google';
  }
}

// Tab Switcher Modal Login (Pilih Hak Akses vs Hubungkan Email)
function switchLoginModalTab(tab) {
  const roleView = document.getElementById('loginRoleView');
  const emailView = document.getElementById('formLoginEmail');
  const tabBtnRole = document.getElementById('tabBtnRoleLogin');
  const tabBtnEmail = document.getElementById('tabBtnEmailLogin');

  if (tab === 'role') {
    if (roleView) roleView.classList.remove('hidden');
    if (emailView) emailView.classList.add('hidden');
    if (tabBtnRole) {
      tabBtnRole.className = 'flex-1 py-2.5 font-bold text-slate-900 border-b-2 border-slate-900 bg-white flex items-center justify-center gap-1.5 transition';
    }
    if (tabBtnEmail) {
      tabBtnEmail.className = 'flex-1 py-2.5 font-medium text-slate-500 hover:text-slate-800 border-b-2 border-transparent flex items-center justify-center gap-1.5 transition';
    }
  } else {
    if (roleView) roleView.classList.add('hidden');
    if (emailView) emailView.classList.remove('hidden');
    if (tabBtnRole) {
      tabBtnRole.className = 'flex-1 py-2.5 font-medium text-slate-500 hover:text-slate-800 border-b-2 border-transparent flex items-center justify-center gap-1.5 transition';
    }
    if (tabBtnEmail) {
      tabBtnEmail.className = 'flex-1 py-2.5 font-bold text-slate-900 border-b-2 border-slate-900 bg-white flex items-center justify-center gap-1.5 transition';
    }
  }
}

// Pilih Hak Akses Cepat (Admin / Pimpinan / Notulis / Peserta)
function quickSelectRoleAndLogin(userId) {
  const user = allUsers.find(u => u.id == userId);
  if (user) {
    currentUser = user;
    localStorage.setItem('mom_logged_in_user_id', user.id);
    const roleSel = document.getElementById('roleSelector');
    if (roleSel) roleSel.value = user.id;
    updateUserBadge();
    closeLoginModal();
    showToast(`✅ Berhasil masuk sebagai ${user.name} (${user.role.toUpperCase()})`);
    loadDashboard();
  }
}

// Tutup Modal Login
function closeLoginModal() {
  const modal = document.getElementById('loginModal');
  if (modal) modal.classList.add('hidden');
}

// Lewati Login (Gunakan Akun Demo)
function skipLoginDemo() {
  closeLoginModal();
  localStorage.setItem('mom_skipped_login', 'true');
  showToast('Masuk sebagai mode demo. Klik tombol "Akun" di navbar kapan saja untuk hubungkan email Anda.');
}

// Submit Form Login / Hubungkan Email
async function handleLoginEmail(e) {
  e.preventDefault();
  const btn = document.getElementById('btnLoginSubmit');
  const originalText = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1.5"></i> Menghubungkan ke Google...';

  const email = document.getElementById('loginEmail').value.trim();
  const name = document.getElementById('loginName').value.trim();
  const app_password = document.getElementById('loginAppPassword').value.trim();

  try {
    const res = await fetch('/api/auth/login-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name, app_password })
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();

    if (data.success && data.user) {
      localStorage.setItem('mom_logged_in_user_id', data.user.id);
      localStorage.removeItem('mom_skipped_login');

      await loadUsers();
      currentUser = allUsers.find(u => u.id == data.user.id) || data.user;
      document.getElementById('roleSelector').value = currentUser.id;
      updateUserBadge();

      closeLoginModal();

      if (data.smtp_verified) {
        showToast(`🎉 Selamat datang, ${data.user.name}! Akun & email Gmail Anda berhasil terhubung.`);
      } else {
        showToast(`🎉 Selamat datang, ${data.user.name}! Akun Anda berhasil terhubung.`);
      }

      await checkEmailStatus();
      loadDashboard();
    } else {
      showToast(data.error || 'Gagal menghubungkan akun', true);
    }
  } catch (err) {
    showToast('Terjadi kesalahan jaringan: ' + err.message, true);
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalText;
  }
}

// Periksa apakah user belum login saat pertama kali buka aplikasi
async function checkLoginOnboarding() {
  const savedId = localStorage.getItem('mom_logged_in_user_id');
  const skipped = localStorage.getItem('mom_skipped_login');

  if (savedId) {
    // User sudah pernah login, pastikan data masih ada
    try {
      const res = await fetch(`/api/users`);
      const users = await res.json();
      const found = users.find(u => u.id == savedId);
      if (found) {
        currentUser = found;
        document.getElementById('roleSelector').value = found.id;
        updateUserBadge();
        return; // Sudah login, tidak perlu tampilkan modal
      }
    } catch (e) {
      console.warn('Could not verify saved user:', e);
    }
  }

  if (!savedId) {
    if (!currentUser && allUsers && allUsers.length > 0) {
      currentUser = allUsers[0];
      const roleSel = document.getElementById('roleSelector');
      if (roleSel) roleSel.value = currentUser.id;
      updateUserBadge();
    }
    // Di layar desktop tampilkan panduan, namun di HP biarkan langsung masuk ke dashboard
    if (window.innerWidth >= 1024 && !skipped) {
      setTimeout(() => {
        openLoginModal();
      }, 300);
    }
  }
}

// Buka / Tutup Drawer Sidebar di Layar HP
function toggleMobileSidebar() {
  const sidebar = document.getElementById('mainSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (!sidebar) return;
  const isClosed = sidebar.classList.contains('-translate-x-full');
  if (isClosed) {
    sidebar.classList.remove('-translate-x-full');
    if (backdrop) backdrop.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  } else {
    sidebar.classList.add('-translate-x-full');
    if (backdrop) backdrop.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }
}

// 2. Tab Navigation
function switchTab(tabId) {
  // Tutup drawer sidebar jika sedang di layar HP
  if (window.innerWidth < 768) {
    const sidebar = document.getElementById('mainSidebar');
    const backdrop = document.getElementById('sidebarBackdrop');
    if (sidebar) sidebar.classList.add('-translate-x-full');
    if (backdrop) backdrop.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }

  if (tabId === 'team') {
    switchTab('schedule');
    switchPraRapatSubTab('anggota');
    return;
  }
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.className = 'nav-btn w-full flex items-center justify-between px-3.5 py-3 rounded-lg text-xs sm:text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition border-l-2 border-transparent';
    const icon = btn.querySelector('i');
    if (icon) icon.className = icon.className.replace('text-slate-800', 'text-slate-400');
  });

  const activeNav = document.getElementById(`nav-${tabId}`);
  if (activeNav) {
    activeNav.className = 'nav-btn w-full flex items-center justify-between px-3.5 py-3 rounded-lg text-xs sm:text-[13px] font-semibold text-blue-950 bg-blue-50/80 transition border-l-2 border-[#0b192c]';
    const icon = activeNav.querySelector('i');
    if (icon) icon.className = icon.className.replace('text-slate-400', 'text-blue-900');
  }

  // Update submenu Pra-Rapat di sidebar
  const submenu = document.getElementById('praRapatSubmenu');
  const chevron = document.getElementById('praRapatChevron');
  if (submenu) {
    if (tabId === 'schedule') {
      submenu.classList.remove('hidden');
      if (chevron) chevron.style.transform = 'rotate(180deg)';
      const curType = document.getElementById('meetLocationType')?.value || 'google_meet';
      updateSubnavHighlight(curType);
    } else {
      submenu.classList.add('hidden');
      if (chevron) chevron.style.transform = 'rotate(0deg)';
    }
  }

  // Update Panes
  document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.add('hidden'));
  const activePane = document.getElementById(`tab-${tabId}`);
  if (activePane) activePane.classList.remove('hidden');

  // Trigger tab data refreshes
  if (tabId === 'dashboard') loadDashboard();
  if (tabId === 'in-meeting') loadMeetingSelect();
  if (tabId === 'transcribe') loadTranscribeMeetingSelect();
  if (tabId === 'actions') loadKanbanActions();
  if (tabId === 'approvals') loadApprovals();
  if (tabId === 'archive') loadArchiveMeetings();
  if (tabId === 'schedule') { renderAttendeeCheckboxes(); renderUsersTable(); }
}

// Buka/Tutup Submenu Pra-Rapat di Sidebar
function togglePraRapatMenu(forceOpen = null) {
  const submenu = document.getElementById('praRapatSubmenu');
  const chevron = document.getElementById('praRapatChevron');
  if (!submenu) return;

  const currentTab = document.getElementById('tab-schedule');
  const isScheduleActive = currentTab && !currentTab.classList.contains('hidden');

  let shouldOpen = forceOpen !== null ? forceOpen : submenu.classList.contains('hidden');

  if (!isScheduleActive) {
    switchTab('schedule');
    switchPraRapatSubTab('jadwal');
    shouldOpen = true;
  }

  if (shouldOpen) {
    submenu.classList.remove('hidden');
    if (chevron) chevron.style.transform = 'rotate(180deg)';
    const curType = document.getElementById('meetLocationType')?.value || 'google_meet';
    updateSubnavHighlight(curType);
  } else {
    submenu.classList.add('hidden');
    if (chevron) chevron.style.transform = 'rotate(0deg)';
  }
}

// Pilih Aplikasi dari Submenu di Bawah 1. Pra-Rapat
function selectPraRapatApp(platform) {
  switchTab('schedule');
  switchPraRapatSubTab('jadwal');
  togglePraRapatMenu(true);
  selectMeetingPlatform(platform);
  updateSubnavHighlight(platform);

  // Scroll halus ke area form link/ruangan rapat
  const banner = document.getElementById('platformLauncherBanner');
  if (banner) {
    banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

// Sorot tombol aplikasi yang aktif di submenu sidebar
function updateSubnavHighlight(platform) {
  document.querySelectorAll('.subnav-app-btn').forEach(btn => {
    btn.className = 'subnav-app-btn w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-200/70 border border-transparent transition';
  });

  const activeBtn = document.getElementById(`subnav-${platform}`);
  if (activeBtn) {
    if (platform === 'google_meet') {
      activeBtn.className = 'subnav-app-btn w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-bold text-emerald-950 bg-emerald-100 border border-emerald-300 shadow-2xs transition';
    } else if (platform === 'zoom') {
      activeBtn.className = 'subnav-app-btn w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-bold text-sky-950 bg-sky-100 border border-sky-300 shadow-2xs transition';
    } else if (platform === 'teams') {
      activeBtn.className = 'subnav-app-btn w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-bold text-indigo-950 bg-indigo-100 border border-indigo-300 shadow-2xs transition';
    } else {
      activeBtn.className = 'subnav-app-btn w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-bold text-slate-900 bg-slate-200 border border-slate-300 shadow-2xs transition';
    }
  }
}

// 3. Dashboard Logic
async function loadDashboard() {
  try {
    const [statsRes, meetingsRes] = await Promise.all([
      fetch('/api/stats'),
      fetch('/api/meetings')
    ]);

    const stats = await statsRes.json();
    allMeetings = await meetingsRes.json();

    document.getElementById('statTotalMeetings').textContent = stats.totalMeetings;
    document.getElementById('statPendingApproval').textContent = stats.pendingApproval;
    document.getElementById('statPendingActions').textContent = stats.pendingActions;
    document.getElementById('statCompletedActions').textContent = stats.completedActions;

    document.getElementById('badgePendingApprovals').textContent = stats.pendingApproval;
    document.getElementById('badgePendingActions').textContent = stats.pendingActions;

    // Render Dashboard Meetings Table
    const tbody = document.getElementById('dashboardMeetingsTable');
    if (allMeetings.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-slate-400">Belum ada jadwal rapat. Silakan buat rapat baru di menu Jadwal Rapat.</td></tr>`;
      return;
    }

    tbody.innerHTML = allMeetings.slice(0, 8).map(m => {
      let statusBadge = '';
      if (m.status === 'approved') {
        statusBadge = '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"><i class="fa-solid fa-check text-[10px]"></i> Disetujui</span>';
      } else if (m.status === 'review') {
        statusBadge = '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200"><i class="fa-solid fa-clock text-[10px]"></i> Menunggu Review</span>';
      } else {
        statusBadge = '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">Draf Notulensi</span>';
      }

      const refNo = m.doc_number || `MOM-${String(m.id).padStart(3, '0')}`;

      return `
        <tr class="hover:bg-slate-50 transition border-b border-slate-100">
          <td class="p-3 pl-4">
            <span class="text-[10px] text-slate-400 font-mono block">${refNo}</span>
            <span class="font-semibold text-slate-900">${escapeHtml(m.title)}</span>
          </td>
          <td class="p-3">
            <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium text-[11px]">${m.category}</span>
          </td>
          <td class="p-3 text-slate-600 text-xs">
            ${formatDate(m.meeting_date)}<br>
            <span class="text-slate-400 text-[11px]">${m.start_time} - ${m.end_time}</span>
          </td>
          <td class="p-3">${formatMeetingLocationBadge(m)}</td>
          <td class="p-3">${statusBadge}</td>
          <td class="p-3 pr-4 text-right space-x-1">
            <button onclick="shareMeetingToWhatsApp(${m.id})" class="px-2 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded transition border border-emerald-200" title="Kirim Undangan via WhatsApp">
              <i class="fa-brands fa-whatsapp text-xs"></i> WA
            </button>
            <button onclick="shareMeetingToTelegram(${m.id})" class="px-2 py-1 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded transition border border-sky-200" title="Kirim Undangan via Telegram">
              <i class="fa-brands fa-telegram text-xs"></i> Tele
            </button>
            <button onclick="handleSendMeetingInvitation(${m.id})" class="px-2 py-1 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded transition border border-indigo-200" title="Kirim Undangan Otomatis ke Email Peserta">
              <i class="fa-solid fa-envelope mr-1 text-[10px]"></i> Undangan
            </button>
            <button onclick="goToMeetingNote(${m.id})" class="px-2 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100 rounded transition border border-slate-200" title="Catat Notulensi">
              <i class="fa-solid fa-pen-to-square mr-1 text-slate-600"></i> Notulensi
            </button>
            <button onclick="openEditMeetingModal(${m.id})" class="px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded transition border border-slate-200" title="Edit Jadwal">
              <i class="fa-solid fa-pen text-[10px]"></i> Edit
            </button>
            <button onclick="openPrintModal(${m.id})" class="px-2 py-1 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded transition shadow-2xs" title="Unduh PDF">
              <i class="fa-solid fa-print"></i> PDF
            </button>
            <button onclick="handleDeleteMeeting(${m.id})" class="px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded transition border border-rose-200" title="Batalkan / Hapus Rapat">
              <i class="fa-solid fa-trash-can text-[10px]"></i> Hapus
            </button>
          </td>
        </tr>
      `;
    }).join('');

  } catch (err) {
    console.error('Error loading dashboard:', err);
  }
}

// 4. Pra-Rapat Form Handlers
function renderAttendeeCheckboxes() {
  const container = document.getElementById('attendeesCheckboxList');
  if (!container) return;
  container.innerHTML = allUsers.map(u => `
    <label class="flex items-start space-x-2 text-xs bg-white p-2 rounded border border-slate-200 cursor-pointer hover:bg-slate-50">
      <input type="checkbox" name="attendees" value="${u.id}" class="rounded text-slate-800 focus:ring-slate-700 mt-0.5" checked>
      <div class="truncate">
        <span class="font-semibold text-slate-800 block truncate">${u.name}</span>
        <span class="text-[10px] text-slate-400 block truncate">${u.department || u.position}</span>
      </div>
    </label>
  `).join('');
}

function selectAllAttendees() {
  document.querySelectorAll('input[name="attendees"]').forEach(cb => cb.checked = true);
}

// ================= CUSTOM ATTENDEES (NAMA & EMAIL LANGSUNG DI PRA-RAPAT) =================
let customAttendeesList = [];

function addCustomAttendee() {
  const nameInput = document.getElementById('customAttName');
  const emailInput = document.getElementById('customAttEmail');
  if (!nameInput || !emailInput) return;

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();

  if (!name) {
    showToast('Masukkan nama peserta terlebih dahulu', true);
    nameInput.focus();
    return;
  }
  if (!email || !email.includes('@')) {
    showToast('Masukkan format email yang valid (contoh: nama@gmail.com)', true);
    emailInput.focus();
    return;
  }

  // Cek duplikasi di daftar kustom
  if (customAttendeesList.some(a => a.email.toLowerCase() === email.toLowerCase())) {
    showToast('Email tersebut sudah ada di daftar peserta tambahan.', true);
    return;
  }

  customAttendeesList.push({ name, email, department: 'Peserta Rapat' });
  nameInput.value = '';
  emailInput.value = '';
  renderCustomAttendeesTags();
  nameInput.focus();
}

function removeCustomAttendee(idx) {
  customAttendeesList.splice(idx, 1);
  renderCustomAttendeesTags();
}

function renderCustomAttendeesTags() {
  const container = document.getElementById('customAttendeesTagList');
  if (!container) return;

  if (customAttendeesList.length === 0) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = customAttendeesList.map((a, i) => `
    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-950 border border-indigo-200 text-xs shadow-2xs">
      <i class="fa-solid fa-user-check text-[10px] text-indigo-700"></i>
      <span class="font-semibold">${escapeHtml(a.name)}</span>
      <span class="text-indigo-600 font-mono text-[10px]">(${escapeHtml(a.email)})</span>
      <button type="button" onclick="removeCustomAttendee(${i})" class="text-indigo-400 hover:text-rose-600 ml-1 transition" title="Hapus">
        <i class="fa-solid fa-xmark text-xs"></i>
      </button>
    </span>
  `).join('');
}

// ================= PLATFORM & MEDIA PERTEMUAN (GOOGLE MEET, ZOOM, MS TEAMS, OFFLINE) =================

const BRAND_SVGS = {
  meet: `<svg class="w-4 h-4 shrink-0 inline-block align-middle" viewBox="0 0 24 24"><path fill="#EA4335" d="M12.5 5H3.5A1.5 1.5 0 0 0 2 6.5V10h12V6.5A1.5 1.5 0 0 0 12.5 5z"/><path fill="#0066DA" d="M20 5l-6 4.5v5l6 4.5V5z"/><path fill="#00AC47" d="M2 10h12v4H2z"/><path fill="#00832D" d="M14 6.5v11a1.5 1.5 0 0 1-1.5 1.5H3.5A1.5 1.5 0 0 1 2 17.5V14h12V6.5z"/><path fill="#FFBA00" d="M14 14H2v3.5A1.5 1.5 0 0 0 3.5 19h9a1.5 1.5 0 0 0 1.5-1.5V14z"/></svg>`,
  zoom: `<svg class="w-4 h-4 shrink-0 inline-block align-middle" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#2D8CFF"/><path fill="#ffffff" d="M6.5 9.2A1.2 1.2 0 0 1 7.7 8h5.6a1.2 1.2 0 0 1 1.2 1.2v5.6a1.2 1.2 0 0 1-1.2 1.2H7.7a1.2 1.2 0 0 1-1.2-1.2V9.2z"/><path fill="#ffffff" d="M15 10.5l2.5-1.8c.4-.3.9 0 .9.5v5.6c0 .5-.5.8-.9.5L15 13.5v-3z"/></svg>`,
  teams: `<svg class="w-4 h-4 shrink-0 inline-block align-middle" viewBox="0 0 24 24"><rect width="21" height="21" x="1.5" y="1.5" rx="4.5" fill="#505AC9"/><path fill="#ffffff" d="M14 8h3a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-3V8zm-2-2H7a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1z"/><circle cx="9.5" cy="9.5" r="1.3" fill="#505AC9"/><path fill="#505AC9" d="M7.5 12.5a2 2 0 0 1 4 0V14h-4v-1.5z"/><circle cx="15.5" cy="10.5" r="1" fill="#ffffff"/><path fill="#ffffff" d="M14 13a1.5 1.5 0 0 1 3 0V14h-3v-1z"/></svg>`,
  office: `<i class="fa-solid fa-building text-slate-700 text-xs"></i>`
};

function openAppMeetLater() {
  window.open('https://meet.google.com/', '_blank');
}

function openAppMeetNow() {
  window.open('https://meet.google.com/new', '_blank');
}

function openAppMeet() {
  openAppMeetLater();
}

function openAppZoomSchedule() {
  window.open('https://zoom.us/meeting/schedule', '_blank');
}

function openAppZoomNow() {
  window.open('https://zoom.us/start/videomeeting', '_blank');
}

function openAppZoom() {
  openAppZoomSchedule();
}

function openAppTeamsSchedule() {
  window.open('https://teams.microsoft.com/', '_blank');
}

function openAppTeamsNow() {
  window.open('https://teams.microsoft.com/', '_blank');
}

function openAppTeams() {
  openAppTeamsSchedule();
}

async function pasteLocationLink(isEdit = false) {
  const detailInput = document.getElementById(isEdit ? 'editMeetLocationDetail' : 'meetLocationDetail');
  if (!detailInput) return;
  try {
    const text = await navigator.clipboard.readText();
    if (text && text.trim()) {
      detailInput.value = text.trim();
      showToast('Tautan berhasil ditempel dari clipboard!');
    } else {
      detailInput.focus();
      showToast('Clipboard masih kosong. Silakan salin link rapat terlebih dahulu.', true);
    }
  } catch (err) {
    detailInput.focus();
    showToast('Silakan tekan Ctrl+V untuk menempel tautan.');
  }
}

function selectMeetingPlatform(platform, isEdit = false) {
  const typeInput = document.getElementById(isEdit ? 'editMeetLocationType' : 'meetLocationType');
  const detailInput = document.getElementById(isEdit ? 'editMeetLocationDetail' : 'meetLocationDetail');
  const labelEl = document.getElementById(isEdit ? 'editLocationDetailLabel' : 'locationDetailLabel');
  const bannerEl = document.getElementById(isEdit ? 'editPlatformLauncherBanner' : 'platformLauncherBanner');
  const roomsContainer = document.getElementById(isEdit ? 'editQuickRoomsContainer' : 'quickRoomsContainer');

  if (typeInput) typeInput.value = platform;

  const btnMeet = document.getElementById(isEdit ? 'btnEditPlatformMeet' : 'btnPlatformMeet');
  const btnZoom = document.getElementById(isEdit ? 'btnEditPlatformZoom' : 'btnPlatformZoom');
  const btnTeams = document.getElementById(isEdit ? 'btnEditPlatformTeams' : 'btnPlatformTeams');
  const btnOffline = document.getElementById(isEdit ? 'btnEditPlatformOffline' : 'btnPlatformOffline');

  const activeMeetCls = 'flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border-2 border-emerald-500 bg-emerald-50 text-emerald-950 text-xs font-bold transition shadow-2xs';
  const activeZoomCls = 'flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border-2 border-sky-500 bg-sky-50 text-sky-950 text-xs font-bold transition shadow-2xs';
  const activeTeamsCls = 'flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border-2 border-indigo-600 bg-indigo-50 text-indigo-950 text-xs font-bold transition shadow-2xs';
  const activeOfflineCls = 'flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border-2 border-slate-800 bg-slate-100 text-slate-900 text-xs font-bold transition shadow-2xs';

  const idleMeetCls = 'flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-emerald-50 text-slate-700 text-xs font-semibold transition';
  const idleZoomCls = 'flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-sky-50 text-slate-700 text-xs font-semibold transition';
  const idleTeamsCls = 'flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-indigo-50 text-slate-700 text-xs font-semibold transition';
  const idleOfflineCls = 'flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold transition';

  if (btnMeet) btnMeet.className = platform === 'google_meet' ? activeMeetCls : idleMeetCls;
  if (btnZoom) btnZoom.className = platform === 'zoom' ? activeZoomCls : idleZoomCls;
  if (btnTeams) btnTeams.className = platform === 'teams' ? activeTeamsCls : idleTeamsCls;
  if (btnOffline) btnOffline.className = platform === 'offline' ? activeOfflineCls : idleOfflineCls;

  const currentVal = detailInput ? detailInput.value.trim() : '';

  if (platform === 'google_meet') {
    if (labelEl) labelEl.textContent = 'Link Google Meet:';
    if (detailInput) detailInput.placeholder = 'Tempel link Google Meet di sini (contoh: https://meet.google.com/xxx-yyyy-zzz)';
    if (roomsContainer) roomsContainer.classList.add('hidden');
    if (bannerEl) {
      bannerEl.classList.remove('hidden');
      bannerEl.className = 'p-2.5 rounded-lg bg-emerald-50/90 border border-emerald-200 text-xs shadow-2xs transition';
      bannerEl.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            ${BRAND_SVGS.meet}
            <span class="text-emerald-950 font-bold text-xs">Buka Google Meet:</span>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" onclick="openAppMeetLater()" class="px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-2xs" title="Buka Google Meet untuk mendapatkan link nanti">
              <i class="fa-regular fa-clock text-xs"></i>
              <span>Buat Link untuk Nanti</span>
              <i class="fa-solid fa-arrow-up-right-from-square text-[10px] opacity-80"></i>
            </button>
            <button type="button" onclick="openAppMeetNow()" class="px-3 py-1.5 rounded-md border border-emerald-300 bg-white hover:bg-emerald-100 text-emerald-950 font-semibold text-xs transition flex items-center gap-1.5 shadow-2xs" title="Langsung buka video call sekarang">
              <i class="fa-solid fa-bolt text-amber-500 text-xs"></i>
              <span>Mulai Rapat Sekarang</span>
              <i class="fa-solid fa-arrow-up-right-from-square text-[10px] opacity-60"></i>
            </button>
          </div>
        </div>
      `;
    }
  } else if (platform === 'zoom') {
    if (labelEl) labelEl.textContent = 'Link Zoom Meeting:';
    if (detailInput) detailInput.placeholder = 'Tempel link Zoom di sini (contoh: https://zoom.us/j/1234567890?pwd=...)';
    if (roomsContainer) roomsContainer.classList.add('hidden');
    if (bannerEl) {
      bannerEl.classList.remove('hidden');
      bannerEl.className = 'p-2.5 rounded-lg bg-sky-50/90 border border-sky-200 text-xs shadow-2xs transition';
      bannerEl.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            ${BRAND_SVGS.zoom}
            <span class="text-sky-950 font-bold text-xs">Buka Zoom:</span>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" onclick="openAppZoomSchedule()" class="px-3 py-1.5 rounded-md bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-2xs" title="Jadwalkan rapat di Zoom untuk mendapatkan link nanti">
              <i class="fa-regular fa-calendar-plus text-xs"></i>
              <span>Jadwalkan untuk Nanti</span>
              <i class="fa-solid fa-arrow-up-right-from-square text-[10px] opacity-80"></i>
            </button>
            <button type="button" onclick="openAppZoomNow()" class="px-3 py-1.5 rounded-md border border-sky-300 bg-white hover:bg-sky-100 text-sky-950 font-semibold text-xs transition flex items-center gap-1.5 shadow-2xs" title="Langsung buka Zoom sekarang">
              <i class="fa-solid fa-bolt text-amber-500 text-xs"></i>
              <span>Mulai Rapat Sekarang</span>
              <i class="fa-solid fa-arrow-up-right-from-square text-[10px] opacity-60"></i>
            </button>
          </div>
        </div>
      `;
    }
  } else if (platform === 'teams') {
    if (labelEl) labelEl.textContent = 'Link Microsoft Teams:';
    if (detailInput) detailInput.placeholder = 'Tempel link Microsoft Teams di sini (contoh: https://teams.microsoft.com/...)';
    if (roomsContainer) roomsContainer.classList.add('hidden');
    if (bannerEl) {
      bannerEl.classList.remove('hidden');
      bannerEl.className = 'p-2.5 rounded-lg bg-indigo-50/90 border border-indigo-200 text-xs shadow-2xs transition';
      bannerEl.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            ${BRAND_SVGS.teams}
            <span class="text-indigo-950 font-bold text-xs">Buka MS Teams:</span>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" onclick="openAppTeamsSchedule()" class="px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-2xs" title="Jadwalkan rapat di Microsoft Teams">
              <i class="fa-regular fa-calendar-check text-xs"></i>
              <span>Jadwalkan di Teams</span>
              <i class="fa-solid fa-arrow-up-right-from-square text-[10px] opacity-80"></i>
            </button>
            <button type="button" onclick="openAppTeamsNow()" class="px-3 py-1.5 rounded-md border border-indigo-300 bg-white hover:bg-indigo-100 text-indigo-950 font-semibold text-xs transition flex items-center gap-1.5 shadow-2xs" title="Buka aplikasi MS Teams">
              <i class="fa-solid fa-bolt text-amber-500 text-xs"></i>
              <span>Mulai Rapat Sekarang</span>
              <i class="fa-solid fa-arrow-up-right-from-square text-[10px] opacity-60"></i>
            </button>
          </div>
        </div>
      `;
    }
  } else if (platform === 'offline') {
    if (labelEl) labelEl.textContent = 'Ruangan Rapat Kantor:';
    if (detailInput) {
      detailInput.placeholder = 'Pilih tombol ruangan di atas atau ketik nama ruangan kantor...';
      if (!currentVal || currentVal.startsWith('http')) {
        detailInput.value = 'Ruang Rapat Utama (Lt. 2)';
      }
    }
    if (bannerEl) {
      bannerEl.classList.add('hidden');
      bannerEl.innerHTML = '';
    }
    if (roomsContainer) roomsContainer.classList.remove('hidden');
  }

  if (!isEdit) {
    updateSubnavHighlight(platform);
  }
}

function testLocationLink(isEdit = false) {
  const detailInput = document.getElementById(isEdit ? 'editMeetLocationDetail' : 'meetLocationDetail');
  if (!detailInput || !detailInput.value.trim()) {
    showToast('Masukkan link pertemuan terlebih dahulu', true);
    return;
  }
  const val = detailInput.value.trim();
  const match = val.match(/https?:\/\/[^\s]+/);
  if (match) {
    window.open(match[0], '_blank');
  } else {
    showToast('Nilai ini adalah nama ruangan fisik kantor, bukan link video call.');
  }
}

function fillRoomQuick(roomName, isEdit = false) {
  const detailInput = document.getElementById(isEdit ? 'editMeetLocationDetail' : 'meetLocationDetail');
  if (detailInput) {
    detailInput.value = roomName;
    showToast(`Ruangan dipilih: ${roomName}`);
  }
}

function formatMeetingLocationBadge(m) {
  const locDetail = (m.location_detail || '').trim();
  const locType = m.location_type || '';

  if (locDetail.includes('meet.google.com') || locType === 'google_meet') {
    const match = locDetail.match(/https?:\/\/[^\s]+/) || [locDetail];
    const meetUrl = match[0].startsWith('http') ? match[0] : `https://${match[0]}`;
    return `
      <a href="${escapeHtml(meetUrl)}" target="_blank" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200 text-xs font-bold transition group shadow-2xs" title="Sekali klik langsung masuk ke Google Meet">
        ${BRAND_SVGS.meet}
        <span>Google Meet</span>
        <i class="fa-solid fa-arrow-up-right-from-square text-[9px] text-emerald-600 group-hover:translate-x-0.5 transition-transform"></i>
      </a>
    `;
  }

  if (locDetail.includes('zoom.us') || locType === 'zoom') {
    const match = locDetail.match(/https?:\/\/[^\s]+/) || [locDetail];
    const zoomUrl = match[0].startsWith('http') ? match[0] : `https://${match[0]}`;
    return `
      <a href="${escapeHtml(zoomUrl)}" target="_blank" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-sky-50 text-sky-900 hover:bg-sky-100 border border-sky-200 text-xs font-bold transition group shadow-2xs" title="Sekali klik langsung masuk ke Zoom">
        ${BRAND_SVGS.zoom}
        <span>Zoom Meet</span>
        <i class="fa-solid fa-arrow-up-right-from-square text-[9px] text-sky-600 group-hover:translate-x-0.5 transition-transform"></i>
      </a>
    `;
  }

  if (locDetail.includes('teams.microsoft.com') || locType === 'teams') {
    const match = locDetail.match(/https?:\/\/[^\s]+/) || [locDetail];
    const teamsUrl = match[0].startsWith('http') ? match[0] : `https://${match[0]}`;
    return `
      <a href="${escapeHtml(teamsUrl)}" target="_blank" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-900 hover:bg-indigo-100 border border-indigo-200 text-xs font-bold transition group shadow-2xs" title="Sekali klik langsung masuk ke MS Teams">
        ${BRAND_SVGS.teams}
        <span>MS Teams</span>
        <i class="fa-solid fa-arrow-up-right-from-square text-[9px] text-indigo-600 group-hover:translate-x-0.5 transition-transform"></i>
      </a>
    `;
  }

  if (locDetail.startsWith('http://') || locDetail.startsWith('https://')) {
    return `
      <a href="${escapeHtml(locDetail)}" target="_blank" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-900 hover:bg-indigo-100 border border-indigo-200 text-xs font-bold transition group shadow-2xs" title="Buka Video Call">
        <i class="fa-solid fa-video text-indigo-600 text-xs"></i>
        <span>Video Call</span>
        <i class="fa-solid fa-arrow-up-right-from-square text-[9px]"></i>
      </a>
    `;
  }

  return `
    <span class="inline-flex items-center gap-1.5 text-xs text-slate-700 font-medium">
      <i class="fa-solid fa-building text-slate-400 text-[11px]"></i> ${escapeHtml(locDetail || 'Tatap Muka di Kantor')}
    </span>
  `;
}

async function handleCreateMeeting(e) {
  e.preventDefault();

  const selectedAttendees = Array.from(document.querySelectorAll('input[name="attendees"]:checked')).map(cb => parseInt(cb.value));

  const payload = {
    title: document.getElementById('meetTitle').value,
    category: document.getElementById('meetCategory').value,
    meeting_date: document.getElementById('meetDate').value,
    start_time: document.getElementById('meetStartTime').value,
    end_time: document.getElementById('meetEndTime').value,
    location_type: document.getElementById('meetLocationType').value,
    location_detail: document.getElementById('meetLocationDetail').value,
    agenda: document.getElementById('meetAgenda').value,
    attendee_ids: selectedAttendees,
    custom_attendees: customAttendeesList,
    created_by: currentUser ? currentUser.id : 2,
    auto_send_email: document.getElementById('chkAutoSendEmail')?.checked || false
  };

  try {
    const res = await fetch('/api/meetings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();

    if (res.ok) {
      if (data.emailResult && data.emailResult.configured) {
        if (data.emailResult.success) {
          showToast(`Jadwal dibuat & undangan email terkirim ke ${data.emailResult.sentCount} peserta!`);
        } else {
          showToast(`Jadwal dibuat, namun gagal kirim email: ${data.emailResult.message}`, true);
        }
      } else {
        showToast('Jadwal rapat berhasil dibuat!');
      }
      document.getElementById('formNewMeeting').reset();
      selectMeetingPlatform('google_meet');
      customAttendeesList = [];
      renderCustomAttendeesTags();
      await loadMeetingSelect();
      goToMeetingNote(data.id);
    } else {
      showToast(data.error || 'Gagal membuat rapat', true);
    }
  } catch (err) {
    showToast('Terjadi gangguan jaringan', true);
  }
}

// 5. In-Meeting (Saat Rapat) Logic
async function loadMeetingSelect() {
  try {
    const res = await fetch('/api/meetings');
    allMeetings = await res.json();

    const select = document.getElementById('activeMeetingSelect');
    select.innerHTML = allMeetings.map(m => `
      <option value="${m.id}">${escapeHtml(m.title)} (${formatDate(m.meeting_date)})</option>
    `).join('');

    if (allMeetings.length > 0) {
      const selectedId = currentMeeting ? currentMeeting.id : allMeetings[0].id;
      select.value = selectedId;
      await loadMeetingForNoting(selectedId);
    }
  } catch (err) {
    console.error('Error loading meeting select:', err);
  }
}

function goToMeetingNote(meetingId) {
  switchTab('in-meeting');
  const select = document.getElementById('activeMeetingSelect');
  select.value = meetingId;
  loadMeetingForNoting(meetingId);
}

async function loadMeetingForNoting(meetingId) {
  try {
    const res = await fetch(`/api/meetings/${meetingId}`);
    currentMeeting = await res.json();
    updateAiMeetingContextLabel();

    const statusLabel = currentMeeting.status === 'approved'
      ? '<span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">Disetujui</span>'
      : currentMeeting.status === 'review'
        ? '<span class="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-semibold border border-amber-200">Sedang Direview</span>'
        : '<span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold border border-slate-200">Draf</span>';

    const locDetail = (currentMeeting.location_detail || '').trim();
    const locType = currentMeeting.location_type || '';
    let videoCallBtn = '';
    if (locDetail.includes('meet.google.com') || locType === 'google_meet') {
      const match = locDetail.match(/https?:\/\/[^\s]+/) || [locDetail];
      const meetUrl = match[0].startsWith('http') ? match[0] : `https://${match[0]}`;
      videoCallBtn = `
        <a href="${escapeHtml(meetUrl)}" target="_blank" class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-2xs transition transform hover:scale-[1.02]">
          ${BRAND_SVGS.meet}
          <span>Masuk Google Meet</span>
          <i class="fa-solid fa-arrow-up-right-from-square text-[10px] text-emerald-200"></i>
        </a>
      `;
    } else if (locDetail.includes('zoom.us') || locType === 'zoom') {
      const match = locDetail.match(/https?:\/\/[^\s]+/) || [locDetail];
      const zoomUrl = match[0].startsWith('http') ? match[0] : `https://${match[0]}`;
      videoCallBtn = `
        <a href="${escapeHtml(zoomUrl)}" target="_blank" class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-2xs transition transform hover:scale-[1.02]">
          ${BRAND_SVGS.zoom}
          <span>Masuk Zoom Meet</span>
          <i class="fa-solid fa-arrow-up-right-from-square text-[10px] text-sky-200"></i>
        </a>
      `;
    } else if (locDetail.includes('teams.microsoft.com') || locType === 'teams') {
      const match = locDetail.match(/https?:\/\/[^\s]+/) || [locDetail];
      const teamsUrl = match[0].startsWith('http') ? match[0] : `https://${match[0]}`;
      videoCallBtn = `
        <a href="${escapeHtml(teamsUrl)}" target="_blank" class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-2xs transition transform hover:scale-[1.02]">
          ${BRAND_SVGS.teams}
          <span>Masuk MS Teams</span>
          <i class="fa-solid fa-arrow-up-right-from-square text-[10px] text-indigo-200"></i>
        </a>
      `;
    } else if (locDetail.startsWith('http://') || locDetail.startsWith('https://')) {
      videoCallBtn = `
        <a href="${escapeHtml(locDetail)}" target="_blank" class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-2xs transition transform hover:scale-[1.02]">
          <i class="fa-solid fa-video text-white text-xs"></i>
          <span>Masuk Video Call</span>
          <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
        </a>
      `;
    }

    document.getElementById('activeMeetingCard').innerHTML = `
      <div class="space-y-1">
        <div class="flex items-center gap-2">
          <span class="font-bold text-slate-900 text-sm">${escapeHtml(currentMeeting.title)}</span>
          ${statusLabel}
        </div>
        <p class="text-slate-500 text-xs flex items-center gap-2 flex-wrap">
          <span><i class="fa-regular fa-calendar mr-1"></i> ${formatDateLong(currentMeeting.meeting_date)}</span>
          <span>&bull;</span>
          <span><i class="fa-regular fa-clock mr-1"></i> ${currentMeeting.start_time} - ${currentMeeting.end_time}</span>
          <span>&bull;</span>
          <span>${formatMeetingLocationBadge(currentMeeting)}</span>
        </p>
      </div>
      <div class="text-right flex items-center justify-end gap-1.5 flex-wrap">
        ${videoCallBtn}
        <button onclick="openEditMeetingModal(${currentMeeting.id})" class="px-2.5 py-1.5 rounded bg-white border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition text-xs shadow-2xs">
          <i class="fa-solid fa-pen text-slate-500 mr-1"></i> Edit Jadwal
        </button>
        <button onclick="openPrintModal(${currentMeeting.id})" class="px-3 py-1.5 rounded bg-white border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition text-xs shadow-2xs">
          <i class="fa-solid fa-print text-slate-700 mr-1"></i> Pratinjau PDF
        </button>
      </div>
    `;

    // Populate Editors
    document.getElementById('liveNotes').value = currentMeeting.notes || '';
    document.getElementById('liveDecisions').value = currentMeeting.decisions || '';

    // Populate Attendance List
    renderAttendanceList(currentMeeting.attendees);

    // Populate Action Items List in Meeting
    renderLiveActionList(currentMeeting.actionItems);

  } catch (err) {
    console.error('Error loading meeting detail:', err);
  }
}

function renderAttendanceList(attendees) {
  const container = document.getElementById('attendanceLiveList');
  const presentCount = attendees.filter(a => a.status === 'hadir').length;
  document.getElementById('attendanceSummary').textContent = `${presentCount} / ${attendees.length} Hadir`;

  if (attendees.length === 0) {
    container.innerHTML = '<p class="text-xs text-slate-400 text-center py-4">Belum ada peserta diundang.</p>';
    return;
  }

  container.innerHTML = attendees.map(a => {
    let subTitle = '';
    if (a.position && a.position !== '-') {
      subTitle = a.position;
    } else if (a.department && a.department !== '-') {
      subTitle = a.department;
    } else {
      subTitle = capitalize(a.role || 'Peserta');
    }

    // Pastikan status presensi valid, default ke 'hadir'
    const currentStatus = ['hadir', 'izin', 'sakit', 'alpa'].includes(a.status) ? a.status : 'hadir';
    a.status = currentStatus;

    return `
      <div class="p-2.5 bg-white rounded-lg border border-slate-200 flex items-center justify-between gap-2 text-xs shadow-2xs hover:border-slate-300 transition">
        <div class="truncate">
          <p class="font-semibold text-slate-800 truncate">${escapeHtml(a.name)}</p>
          <p class="text-[10px] text-slate-400 font-medium truncate">${escapeHtml(subTitle)}</p>
        </div>
        <select onchange="updateLocalAttendance(${a.user_id}, this.value, this)" class="text-[11px] font-semibold px-2 py-0.5 rounded border focus:outline-none shadow-2xs cursor-pointer ${getAttendanceClass(currentStatus)}">
          <option value="hadir" ${currentStatus === 'hadir' ? 'selected' : ''}>Hadir</option>
          <option value="izin" ${currentStatus === 'izin' ? 'selected' : ''}>Izin</option>
          <option value="sakit" ${currentStatus === 'sakit' ? 'selected' : ''}>Sakit</option>
          <option value="alpa" ${currentStatus === 'alpa' ? 'selected' : ''}>Alpa</option>
        </select>
      </div>
    `;
  }).join('');
}

function getAttendanceClass(status) {
  const s = (status || '').toLowerCase();
  if (s === 'hadir') return 'bg-emerald-50 text-emerald-700 border-emerald-300';
  if (s === 'izin') return 'bg-rose-50 text-rose-700 border-rose-300'; // Izin berwarna merah
  if (s === 'sakit') return 'bg-sky-50 text-sky-700 border-sky-300';
  if (s === 'alpa') return 'bg-amber-50 text-amber-700 border-amber-300';
  return 'bg-emerald-50 text-emerald-700 border-emerald-300';
}

function updateLocalAttendance(userId, newStatus, selectEl) {
  if (!currentMeeting || !currentMeeting.attendees) return;
  const target = currentMeeting.attendees.find(a => a.user_id === userId);
  if (target) {
    target.status = newStatus;
    const presentCount = currentMeeting.attendees.filter(a => a.status === 'hadir').length;
    document.getElementById('attendanceSummary').textContent = `${presentCount} / ${currentMeeting.attendees.length} Hadir`;
  }
  if (selectEl) {
    selectEl.className = `text-[11px] font-semibold px-2 py-0.5 rounded border focus:outline-none shadow-2xs cursor-pointer ${getAttendanceClass(newStatus)}`;
  }
}

function renderPicSelect() {
  const select = document.getElementById('quickActionPic');
  if (!select) return;
  select.innerHTML = '<option value="">-- Pilih Penanggung Jawab (PIC) --</option>' +
    allUsers.map(u => `<option value="${u.id}">${u.name} (${u.department || u.position})</option>`).join('');
}

function renderLiveActionList(actions) {
  const container = document.getElementById('liveMeetingActionList');
  if (!actions || actions.length === 0) {
    container.innerHTML = '<p class="text-[11px] text-slate-400 text-center py-2">Belum ada tugas tindak lanjut.</p>';
    return;
  }

  container.innerHTML = actions.map(act => `
    <div class="p-2 bg-white rounded border border-slate-200 flex items-center justify-between text-xs">
      <div class="truncate pr-2">
        <span class="font-semibold text-slate-800 block">${escapeHtml(act.title)}</span>
        <span class="text-[10px] text-slate-400 block">PIC: ${act.pic_name} &bull; Batas: ${formatDate(act.due_date)}</span>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <span class="px-2 py-0.5 rounded text-[10px] font-semibold ${act.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}">
          ${act.status === 'completed' ? 'Selesai' : 'Pending'}
        </span>
        <button onclick="handleDeleteActionItem(${act.id})" title="Hapus Tugas" class="text-slate-400 hover:text-rose-600 transition p-1">
          <i class="fa-solid fa-trash-can text-[11px]"></i>
        </button>
      </div>
    </div>
  `).join('');
}

async function handleQuickAddAction() {
  if (!currentMeeting) {
    showToast('Pilih rapat terlebih dahulu', true);
    return;
  }
  const title = document.getElementById('quickActionTitle').value.trim();
  const picId = document.getElementById('quickActionPic').value;
  const dueDate = document.getElementById('quickActionDue').value;

  if (!title || !picId || !dueDate) {
    showToast('Lengkapi deskripsi tugas, PIC, dan batas waktu penyelesaian', true);
    return;
  }

  try {
    const res = await fetch(`/api/meetings/${currentMeeting.id}/action-items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, pic_id: parseInt(picId), due_date: dueDate })
    });
    if (res.ok) {
      showToast('Tugas tindak lanjut berhasil ditambahkan!');
      document.getElementById('quickActionTitle').value = '';
      await loadMeetingForNoting(currentMeeting.id);
    }
  } catch (err) {
    showToast('Gagal menambahkan tugas', true);
  }
}

async function saveMeetingNotes(submitForReview = false) {
  if (!currentMeeting) {
    showToast('Pilih rapat terlebih dahulu', true);
    return;
  }

  const notes = document.getElementById('liveNotes').value;
  const decisions = document.getElementById('liveDecisions').value;

  if (!notes || !notes.trim()) {
    showToast('Ringkasan / catatan pembahasan rapat wajib diisi sebelum menyimpan!', true);
    document.getElementById('liveNotes')?.focus();
    return;
  }

  const payload = {
    notes,
    decisions,
    attendees: currentMeeting.attendees ? currentMeeting.attendees.map(a => ({ user_id: a.user_id, status: a.status })) : []
  };

  try {
    const res = await fetch(`/api/meetings/${currentMeeting.id}/notes`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      if (submitForReview) {
        await fetch(`/api/meetings/${currentMeeting.id}/submit-review`, { method: 'POST' });
        showToast('Notulensi disimpan & diajukan ke Pimpinan untuk review!');
      } else {
        showToast('Draf notulensi berhasil disimpan!');
      }
      await loadMeetingForNoting(currentMeeting.id);
      loadDashboard();
    }
  } catch (err) {
    showToast('Gagal menyimpan notulensi', true);
  }
}

// 6. Voice Dictation (Speech to Text Berdaya Tangkap Tinggi & Otomatis Tercatat)
let selectedVoiceLang = 'id-ID';
let selectedSensitivity = 'high';
let shouldKeepListening = false;
let baseNoteText = '';
let dictationRestartTimer = null;
let prePolishLiveNotesBackup = '';
let lastInterimTranscript = '';
const isMobileSpeechDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');

// Web Audio API Context for Sensitivity Booster & VU-Meter
let audioCtx = null;
let micAudioStream = null;
let micGainNode = null;
let micAnalyser = null;
let vuMeterAnimFrame = null;

function initSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    const btn = document.getElementById('btnVoiceDictation');
    if (btn) btn.disabled = true;
    return;
  }

  speechRecognition = new SpeechRecognition();
  // Di HP (Android/iOS), continuous = false jauh lebih stabil agar setiap kalimat langsung final & tercatat
  speechRecognition.continuous = !isMobileSpeechDevice;
  speechRecognition.interimResults = true;
  speechRecognition.maxAlternatives = 1;
  speechRecognition.lang = selectedVoiceLang;

  function appendRecognizedText(rawText) {
    const textarea = document.getElementById('liveNotes');
    if (!textarea || !rawText || !rawText.trim()) return;
    let textToAdd = rawText.trim();
    textToAdd = textToAdd.charAt(0).toUpperCase() + textToAdd.slice(1);

    const currentVal = textarea.value.trim();
    if (!currentVal) {
      textarea.value = textToAdd;
    } else {
      const endsWithPunct = /[.!?:\n]$/.test(currentVal);
      textarea.value = currentVal + (endsWithPunct ? ' ' : '. ') + textToAdd;
    }
    textarea.scrollTop = textarea.scrollHeight;
    baseNoteText = textarea.value;
  }

  speechRecognition.onresult = (event) => {
    let finalSpeech = '';
    let interimSpeech = '';

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      const item = event.results[i];
      if (item.isFinal) {
        finalSpeech += item[0].transcript + ' ';
      } else {
        interimSpeech += item[0].transcript;
      }
    }

    // 1. Jika ada frasa/kalimat yang sudah final, langsung tambahkan ke catatan
    if (finalSpeech.trim()) {
      lastInterimTranscript = '';
      appendRecognizedText(finalSpeech);
    } else {
      lastInterimTranscript = interimSpeech.trim();
    }

    // 2. Tampilkan kata yang sedang diucapkan saat ini di indikator real-time
    const interimBox = document.getElementById('liveVoiceInterim');
    const interimText = document.getElementById('liveVoiceInterimText');
    if (interimBox && interimText) {
      if (interimSpeech.trim()) {
        interimBox.classList.remove('hidden');
        interimText.textContent = interimSpeech.trim();
      } else if (!finalSpeech.trim()) {
        interimBox.classList.add('hidden');
      }
    }
  };

  speechRecognition.onerror = (event) => {
    console.warn('Speech recognition status:', event.error);
    if (event.error === 'no-speech') {
      // Normal saat jeda hening sejenak
      return;
    }
    if (event.error === 'network') {
      showToast('Koneksi internet tidak stabil untuk Speech-to-Text. Pastikan laptop terhubung internet.', true);
      return;
    }
    if (event.error === 'audio-capture') {
      showToast('Mikrofon tidak terdeteksi atau sedang dipakai aplikasi lain (seperti Zoom/Meet).', true);
      stopRecordingUI();
      return;
    }
    if (event.error === 'not-allowed') {
      showToast('Izin akses mikrofon ditolak oleh browser. Silakan izinkan akses mikrofon di ikon gembok URL.', true);
      stopRecordingUI();
    }
  };

  speechRecognition.onend = () => {
    // Jika masih ada teks sementara yang belum sempat difinalisasi (sering terjadi di HP), tetap simpan ke catatan
    if (lastInterimTranscript) {
      appendRecognizedText(lastInterimTranscript);
      lastInterimTranscript = '';
    }

    const interimBox = document.getElementById('liveVoiceInterim');
    if (interimBox) interimBox.classList.add('hidden');

    // Keep-alive loop dengan jeda aman 250ms agar browser Chrome HP/Desktop tidak melempar InvalidStateError
    if (shouldKeepListening && isRecording) {
      if (dictationRestartTimer) clearTimeout(dictationRestartTimer);
      dictationRestartTimer = setTimeout(() => {
        if (shouldKeepListening && isRecording && speechRecognition) {
          try {
            speechRecognition.start();
          } catch (e) {
            console.warn('Auto-restart SpeechRecognition info:', e.message);
          }
        }
      }, 250);
    } else {
      stopRecordingUI();
    }
  };
}

function changeVoiceLang(lang) {
  selectedVoiceLang = lang || 'id-ID';
  if (speechRecognition) {
    speechRecognition.lang = selectedVoiceLang;
    if (isRecording) {
      showToast(`Bahasa dikte diubah ke: ${lang === 'id-ID' ? 'Bahasa Indonesia' : 'English'}`);
    }
  }
}

function changeVoiceSensitivity(level) {
  selectedSensitivity = level || 'high';
  const tag = document.getElementById('micSensitivityTag');
  if (tag) {
    if (level === 'max') tag.textContent = 'Boost x4.5 (Maksimal)';
    else if (level === 'high') tag.textContent = 'Boost x2.5 (Tinggi)';
    else tag.textContent = 'Standard x1';
  }

  if (micGainNode) {
    const gainValues = { 'normal': 1.0, 'high': 2.5, 'max': 4.5 };
    micGainNode.gain.value = gainValues[selectedSensitivity] || 2.5;
  }

  showToast(`Sensitivitas mikrofon diatur ke: ${level === 'max' ? 'Maksimal (Peka Suara Jauh/Pelan)' : (level === 'high' ? 'Tinggi (Rekomendasi)' : 'Standar')}`);
}

async function startAudioSensors() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    // Aktifkan echoCancellation dan noiseSuppression agar suara manusia jernih dan bebas gaung/derau kipas
    micAudioStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        autoGainControl: true,
        echoCancellation: true,
        noiseSuppression: true
      }
    });

    const source = audioCtx.createMediaStreamSource(micAudioStream);
    micGainNode = audioCtx.createGain();
    const gainValues = { 'normal': 1.0, 'high': 2.5, 'max': 4.5 };
    micGainNode.gain.value = gainValues[selectedSensitivity] || 2.5;

    micAnalyser = audioCtx.createAnalyser();
    micAnalyser.fftSize = 64;

    source.connect(micGainNode);
    micGainNode.connect(micAnalyser);

    const volContainer = document.getElementById('micVolumeContainer');
    if (volContainer) volContainer.classList.remove('hidden');

    runVolumeMeterLoop();
  } catch (err) {
    console.warn('Audio sensor booster info:', err);
  }
}

function runVolumeMeterLoop() {
  if (!micAnalyser || !isRecording) return;
  const dataArray = new Uint8Array(micAnalyser.frequencyBinCount);
  micAnalyser.getByteFrequencyData(dataArray);

  let sum = 0;
  for (let i = 0; i < dataArray.length; i++) {
    sum += dataArray[i];
  }
  const average = sum / dataArray.length;
  const percentage = Math.min(100, Math.round((average / 70) * 100));

  const levelBar = document.getElementById('micVolumeLevel');
  if (levelBar) {
    levelBar.style.width = Math.max(3, percentage) + '%';
    if (percentage > 55) {
      levelBar.className = 'h-full bg-emerald-500 transition-all duration-75';
    } else if (percentage > 15) {
      levelBar.className = 'h-full bg-indigo-500 transition-all duration-75';
    } else {
      levelBar.className = 'h-full bg-slate-400 transition-all duration-75';
    }
  }

  vuMeterAnimFrame = requestAnimationFrame(runVolumeMeterLoop);
}

function stopAudioSensors() {
  if (vuMeterAnimFrame) {
    cancelAnimationFrame(vuMeterAnimFrame);
    vuMeterAnimFrame = null;
  }
  if (micAudioStream) {
    micAudioStream.getTracks().forEach(t => t.stop());
    micAudioStream = null;
  }
  const volContainer = document.getElementById('micVolumeContainer');
  if (volContainer) volContainer.classList.add('hidden');
}

async function toggleVoiceDictation() {
  if (!speechRecognition) {
    showToast('Browser belum mendukung Speech-to-Text. Gunakan Google Chrome atau Microsoft Edge.', true);
    return;
  }

  if (isRecording) {
    shouldKeepListening = false;
    if (dictationRestartTimer) clearTimeout(dictationRestartTimer);

    const textarea = document.getElementById('liveNotes');
    if (textarea) baseNoteText = textarea.value.trim();

    speechRecognition.stop();
    stopRecordingUI();
    stopAudioSensors();
    showToast('Dikte suara dihentikan.');
  } else {
    try {
      const textarea = document.getElementById('liveNotes');
      baseNoteText = textarea ? textarea.value.trim() : '';

      shouldKeepListening = true;
      lastInterimTranscript = '';
      speechRecognition.lang = selectedVoiceLang;
      speechRecognition.start();
      isRecording = true;

      // Di Desktop nyalakan VU meter; di HP jangan panggil getUserMedia agar mikrofon tidak bentrok dengan SpeechRecognition!
      if (!isMobileSpeechDevice) {
        await startAudioSensors();
      }

      // Update UI ke mode merekam aktif
      document.getElementById('voiceBtnText').textContent = 'Berhenti Dikte';
      const btn = document.getElementById('btnVoiceDictation');
      if (btn) btn.className = 'px-4 py-2 rounded bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition flex items-center gap-1.5 shadow-2xs shrink-0 animate-pulse';

      const badge = document.getElementById('micLiveBadge');
      if (badge) badge.classList.remove('hidden');

      const micIcon = document.getElementById('micIndicatorIcon');
      if (micIcon) micIcon.className = 'w-9 h-9 rounded-lg bg-rose-600 text-white flex items-center justify-center text-sm shrink-0 shadow-2xs transition animate-bounce';

      showToast('Mikrofon aktif! Ucapkan kalimat dengan wajar, suara akan langsung tercatat.');
    } catch (err) {
      console.error('Error starting speech recognition:', err);
      showToast('Gagal menyalakan mikrofon. Pastikan izin mikrofon diizinkan.', true);
    }
  }
}

function stopRecordingUI() {
  isRecording = false;
  shouldKeepListening = false;
  if (dictationRestartTimer) clearTimeout(dictationRestartTimer);
  stopAudioSensors();

  const textarea = document.getElementById('liveNotes');
  if (textarea) baseNoteText = textarea.value.trim();

  const btn = document.getElementById('btnVoiceDictation');
  const text = document.getElementById('voiceBtnText');
  const badge = document.getElementById('micLiveBadge');
  const micIcon = document.getElementById('micIndicatorIcon');
  const interimBox = document.getElementById('liveVoiceInterim');

  if (btn) btn.className = 'px-4 py-2 rounded bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition flex items-center gap-1.5 shadow-2xs shrink-0';
  if (text) text.textContent = 'Mulai Dikte Suara';
  if (badge) badge.classList.add('hidden');
  if (micIcon) micIcon.className = 'w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center text-sm shrink-0 shadow-2xs transition';
  if (interimBox) interimBox.classList.add('hidden');
}

// Fitur Tambahan Cerdas: Rapikan dan Jernihkan Hasil Dikte Suara dengan AI
async function polishLiveNotesWithAI() {
  const textarea = document.getElementById('liveNotes');
  if (!textarea || !textarea.value.trim()) {
    showToast('Tulis atau ucapkan dikte catatan terlebih dahulu sebelum dirapikan AI.', true);
    return;
  }

  const btn = document.getElementById('btnPolishNotes');
  const originalHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin text-[11px]"></i> <span>Merapikan Dikte...</span>`;
  }

  prePolishLiveNotesBackup = textarea.value;

  try {
    const res = await fetch('/api/ai/copilot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: `Tolong rapikan dan format teks hasil dikte suara jalannya rapat berikut menjadi poin-poin pembahasan rapat yang jelas, profesional, dan runtut dalam bahasa Indonesia. Perbaiki kata-kata yang kurang jelas, rancu, atau saltik dari pengucapan suara, tanpa mengubah substansi informasi aslinya:\n\n${textarea.value.trim()}`,
        meeting_id: currentMeeting?.id || null
      })
    });

    const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();
    if (data.success && data.data) {
      let polished = '';
      if (typeof data.data === 'string') {
        polished = data.data;
      } else if (data.data.notes) {
        polished = data.data.notes;
      } else if (data.data.message) {
        polished = data.data.message;
      }

      if (polished) {
        textarea.value = polished.trim();
        showToast('Catatan dikte suara berhasil dirapikan secara otomatis oleh AI!');
      } else {
        showToast('Gagal merapikan teks. Silakan coba lagi.', true);
      }
    } else {
      showToast('Gagal memproses AI. Pastikan server aktif.', true);
    }
  } catch (err) {
    console.error('Error polishing live notes:', err);
    showToast('Terjadi kesalahan saat memproses perapian dikte suara.', true);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
    }
  }
}

// 6b. Orientasi Tampilan Layar (Otomatis & Menu Settings) & Orientasi Cetak PDF
let userOrientationPreference = 'auto'; // 'auto', 'landscape', 'portrait'

function applyOrientation() {
  const isMobileScreen = window.innerWidth < 1024;
  let mode = userOrientationPreference;

  // Pada layar Desktop / Laptop (lebar >= 1024px):
  // Orientasi standar selalu LANDSCAPE MELEBAR PENUH LEGA (widescreen max-w-[1720px] 2xl:max-w-[96%])
  if (!isMobileScreen) {
    if (mode === 'auto' || mode === 'landscape') {
      mode = 'landscape';
    }
  } else {
    // Pada layar HP / Mobile (< 1024px):
    // Selalu Portrait proporsional vertikal penuh di layar genggam
    if (mode === 'auto' || mode === 'portrait') {
      mode = 'portrait';
    }
  }

  const mainContainer = document.getElementById('mainLayoutContainer');
  const headerContainer = document.getElementById('mainHeaderContainer');
  const grid = document.getElementById('notingLayoutGrid');
  const attCol = document.getElementById('attendanceCol');
  const editCol = document.getElementById('editorCol');
  const statusLabel = document.getElementById('currentActiveOrientLabel');

  if (mode === 'landscape' || (!isMobileScreen && mode !== 'portrait')) {
    // WIDESCREEN LEBAR PENUH & LEGA DI MONITOR LAPTOP / DESKTOP (MELEBAR LEGA)
    if (mainContainer) {
      mainContainer.classList.remove('max-w-5xl', 'max-w-4xl', 'max-w-3xl', 'max-w-full');
      mainContainer.classList.add('w-full', 'max-w-[1720px]', '2xl:max-w-[96%]');
    }
    if (headerContainer) {
      headerContainer.classList.remove('max-w-5xl', 'max-w-4xl', 'max-w-3xl', 'max-w-full');
      headerContainer.classList.add('w-full', 'max-w-[1720px]', '2xl:max-w-[96%]');
    }
    if (grid) grid.className = 'grid grid-cols-1 lg:grid-cols-12 gap-6 w-full';
    if (attCol) attCol.className = 'bg-slate-50 p-5 rounded-lg border border-slate-200 space-y-3.5 lg:col-span-4';
    if (editCol) editCol.className = 'lg:col-span-8 space-y-5';
    if (statusLabel) statusLabel.textContent = isMobileScreen ? 'Landscape' : (userOrientationPreference === 'auto' ? 'Otomatis (Landscape)' : 'Landscape (Lega)');
  } else {
    // PORTRAIT KHUSUS MOBILE / HP (Atau jika sengaja diatur portrait)
    if (mainContainer) {
      mainContainer.classList.remove('max-w-5xl', 'max-w-4xl', 'max-w-3xl');
      mainContainer.classList.add('w-full');
      if (isMobileScreen) {
        mainContainer.classList.remove('max-w-[1720px]', '2xl:max-w-[96%]');
      }
    }
    if (headerContainer) {
      headerContainer.classList.remove('max-w-5xl', 'max-w-4xl', 'max-w-3xl');
      headerContainer.classList.add('w-full');
      if (isMobileScreen) {
        headerContainer.classList.remove('max-w-[1720px]', '2xl:max-w-[96%]');
      }
    }
    if (grid) grid.className = 'flex flex-col gap-4 sm:gap-6 w-full';
    if (attCol) attCol.className = 'bg-slate-50 p-3.5 sm:p-5 rounded-xl border border-slate-200 space-y-3.5 w-full';
    if (editCol) editCol.className = 'w-full space-y-4 sm:space-y-5';
    if (statusLabel) statusLabel.textContent = isMobileScreen ? 'Mobile (Portrait)' : (userOrientationPreference === 'auto' ? 'Otomatis (Portrait)' : 'Portrait');
  }

  // Update checkmarks di menu Settings
  updateSettingsDropdownChecks(userOrientationPreference);
}

function updateSettingsDropdownChecks(pref) {
  const checkAuto = document.getElementById('checkOrientAuto');
  const checkLand = document.getElementById('checkOrientLandscape');
  const checkPort = document.getElementById('checkOrientPortrait');

  const btnAuto = document.getElementById('optOrientAuto');
  const btnLand = document.getElementById('optOrientLandscape');
  const btnPort = document.getElementById('optOrientPortrait');

  if (checkAuto) checkAuto.classList.toggle('hidden', pref !== 'auto');
  if (checkLand) checkLand.classList.toggle('hidden', pref !== 'landscape');
  if (checkPort) checkPort.classList.toggle('hidden', pref !== 'portrait');

  if (btnAuto) btnAuto.className = `w-full text-left px-2.5 py-1.5 rounded text-xs font-semibold flex items-center justify-between transition ${pref === 'auto' ? 'bg-slate-100 text-slate-900 border border-slate-300' : 'hover:bg-slate-50 border border-transparent'}`;
  if (btnLand) btnLand.className = `w-full text-left px-2.5 py-1.5 rounded text-xs font-semibold flex items-center justify-between transition ${pref === 'landscape' ? 'bg-slate-100 text-slate-900 border border-slate-300' : 'hover:bg-slate-50 border border-transparent'}`;
  if (btnPort) btnPort.className = `w-full text-left px-2.5 py-1.5 rounded text-xs font-semibold flex items-center justify-between transition ${pref === 'portrait' ? 'bg-slate-100 text-slate-900 border border-slate-300' : 'hover:bg-slate-50 border border-transparent'}`;
}

function setUserOrientation(pref) {
  userOrientationPreference = pref;
  applyOrientation();
  closeSettingsMenu();
  showToast(`Orientasi layar diatur ke: ${pref === 'auto' ? 'Otomatis (Sesuai Ukuran Layar)' : (pref === 'landscape' ? 'Landscape (Berdampingan)' : 'Portrait (Vertikal Penuh)')}`);
}

function toggleRainbowBackground() {
  const isRainbow = document.body.classList.toggle('rainbow-animated-bg');
  const btn = document.getElementById('btnToggleRainbow');
  if (btn) {
    btn.textContent = isRainbow ? 'Aktif' : 'Mati';
    btn.className = isRainbow
      ? 'px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition'
      : 'px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200 transition';
  }
  showToast(isRainbow ? 'Efek animasi biru mengalir diaktifkan' : 'Efek animasi dimatikan');
}

function toggleSettingsMenu() {
  const menu = document.getElementById('settingsDropdownMenu');
  if (menu) menu.classList.toggle('hidden');
}

function closeSettingsMenu() {
  const menu = document.getElementById('settingsDropdownMenu');
  if (menu) menu.classList.add('hidden');
}

// Tutup menu settings jika klik di luar
document.addEventListener('click', (e) => {
  const menu = document.getElementById('settingsDropdownMenu');
  const btn = document.getElementById('btnSettingsToggle');
  if (menu && btn && !btn.contains(e.target) && !menu.contains(e.target)) {
    menu.classList.add('hidden');
  }
});

// Listener auto-detect saat ukuran layar berubah
window.addEventListener('resize', () => {
  if (userOrientationPreference === 'auto') {
    applyOrientation();
  }
});

// Jalankan auto-detect awal saat load
window.addEventListener('DOMContentLoaded', () => {
  applyOrientation();
});

let currentPrintOrientation = 'portrait';

function setPrintOrientation(mode) {
  currentPrintOrientation = mode;
  const btnPort = document.getElementById('btnPrintOrientPortrait');
  const btnLand = document.getElementById('btnPrintOrientLandscape');
  const printModalBox = document.getElementById('printModalBox');
  const styleEl = document.getElementById('printPageOrientationStyle');

  if (mode === 'landscape') {
    if (btnLand) btnLand.className = 'px-2.5 py-1 rounded text-[11px] font-semibold bg-slate-900 text-white flex items-center gap-1 transition shadow-2xs';
    if (btnPort) btnPort.className = 'px-2.5 py-1 rounded text-[11px] font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1 transition';
    if (printModalBox) {
      printModalBox.className = 'bg-white rounded-lg max-w-6xl w-full max-h-[92vh] overflow-y-auto shadow-xl flex flex-col border border-slate-200 transition-all duration-300';
    }
    if (styleEl) {
      styleEl.innerHTML = '@media print { @page { size: landscape !important; margin: 12mm; } }';
    }
    showToast('Format cetak diubah ke: Landscape (Mendatar A4)');
  } else {
    if (btnPort) btnPort.className = 'px-2.5 py-1 rounded text-[11px] font-semibold bg-slate-900 text-white flex items-center gap-1 transition shadow-2xs';
    if (btnLand) btnLand.className = 'px-2.5 py-1 rounded text-[11px] font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1 transition';
    if (printModalBox) {
      printModalBox.className = 'bg-white rounded-lg max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-xl flex flex-col border border-slate-200 transition-all duration-300';
    }
    if (styleEl) {
      styleEl.innerHTML = '@media print { @page { size: portrait !important; margin: 12mm; } }';
    }
    showToast('Format cetak diubah ke: Portrait (Tegak A4)');
  }
}

// 6b. Studio Transkripsi Rekaman Audio (Rapat Online / Hybrid)
let studioAudioFile = null;
let studioActiveMeeting = null;

async function loadTranscribeMeetingSelect() {
  try {
    const res = await fetch('/api/meetings');
    const meetings = await res.json();
    const select = document.getElementById('transcribeMeetingSelect');
    if (!select) return;

    if (meetings.length === 0) {
      select.innerHTML = '<option value="">Belum ada jadwal rapat</option>';
      document.getElementById('transcribeMeetingCard').innerHTML = '<p class="text-xs text-slate-400">Silakan buat jadwal rapat terlebih dahulu di tab Pra-Rapat.</p>';
      return;
    }

    select.innerHTML = meetings.map(m => `
      <option value="${m.id}">${escapeHtml(m.title)} (${formatDate(m.meeting_date)})</option>
    `).join('');

    const targetId = (currentMeeting && currentMeeting.id) ? currentMeeting.id : meetings[0].id;
    select.value = targetId;
    loadTranscribeMeetingInfo(targetId);
  } catch (err) {
    console.error('Error load transcribe meeting select:', err);
  }
}

async function loadTranscribeMeetingInfo(meetingId) {
  if (!meetingId) return;
  try {
    const res = await fetch(`/api/meetings/${meetingId}`);
    studioActiveMeeting = await res.json();
    const card = document.getElementById('transcribeMeetingCard');
    if (!card) return;

    card.innerHTML = `
      <div class="space-y-0.5">
        <span class="font-mono text-[10px] text-slate-400">${studioActiveMeeting.doc_number || `MOM-${studioActiveMeeting.id}`}</span>
        <h4 class="font-bold text-slate-900 text-xs">${escapeHtml(studioActiveMeeting.title)}</h4>
        <p class="text-slate-500 text-[11px]"><i class="fa-regular fa-calendar mr-1"></i>${formatDate(studioActiveMeeting.meeting_date)} • ${studioActiveMeeting.start_time} - ${studioActiveMeeting.end_time} WIB</p>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">${studioActiveMeeting.category}</span>
        <span class="text-[11px] px-2 py-0.5 rounded ${studioActiveMeeting.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'}">${capitalize(studioActiveMeeting.status)}</span>
      </div>
    `;
  } catch (err) {
    console.error('Error loading transcribe meeting info:', err);
  }
}

// Multi-Audio Studio State
let studioAudioFiles = []; // Array of { file, speaker, order, id }

function handleStudioAudioSelect(event) {
  const newFiles = Array.from(event.target.files);
  if (!newFiles || newFiles.length === 0) return;

  const allowedExts = ['.mp3', '.wav', '.m4a', '.mp4', '.ogg', '.oga', '.opus', '.webm', '.aac', '.flac', '.3gp'];
  const validFiles = [];
  for (const file of newFiles) {
    const lowerName = (file.name || '').toLowerCase();
    const isAudioMime = file.type && file.type.startsWith('audio/');
    const hasAudioExt = allowedExts.some(ext => lowerName.endsWith(ext));
    if (!isAudioMime && !hasAudioExt) {
      showToast(`Format berkas "${file.name}" tidak didukung! Pilih berkas audio (MP3, WAV, M4A, OGG, WEBM).`, true);
      continue;
    }
    validFiles.push(file);
  }
  if (validFiles.length === 0) {
    event.target.value = '';
    return;
  }

  const defaultSpeakers = allUsers.map(u => u.name);
  if (!defaultSpeakers.includes('Pimpinan Rapat')) defaultSpeakers.unshift('Pimpinan Rapat');
  if (!defaultSpeakers.includes('Notulis Rapat')) defaultSpeakers.push('Notulis Rapat');

  validFiles.forEach((file, idx) => {
    let detectedSpeaker = 'Peserta Rapat';
    const lowerName = file.name.toLowerCase();

    for (const s of defaultSpeakers) {
      const firstName = s.toLowerCase().split(' ')[0];
      if (lowerName.includes(firstName)) {
        detectedSpeaker = s;
        break;
      }
    }

    if (detectedSpeaker === 'Peserta Rapat') {
      if (lowerName.includes('pimpinan')) detectedSpeaker = 'Pimpinan Rapat';
      else if (lowerName.includes('notulis')) detectedSpeaker = 'Notulis Rapat';
      else {
        const nextIdx = (studioAudioFiles.length + idx) % defaultSpeakers.length;
        detectedSpeaker = defaultSpeakers[nextIdx] || `Pembicara ${studioAudioFiles.length + idx + 1}`;
      }
    }

    studioAudioFiles.push({
      id: Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      file: file,
      speaker: detectedSpeaker,
      order: studioAudioFiles.length
    });
  });

  event.target.value = '';
  renderStudioAudioList();
}

function renderStudioAudioList() {
  const playerBox = document.getElementById('studioPlayerBox');
  const countEl = document.getElementById('studioFileCount');
  const btnCountEl = document.getElementById('btnTranscribeCount');
  const container = document.getElementById('studioAudioFilesList');
  const btnRun = document.getElementById('btnRunTranscribe');

  if (studioAudioFiles.length === 0) {
    if (playerBox) playerBox.classList.add('hidden');
    return;
  }

  if (playerBox) playerBox.classList.remove('hidden');
  if (countEl) countEl.textContent = studioAudioFiles.length;
  if (btnCountEl) btnCountEl.textContent = studioAudioFiles.length;
  if (btnRun) btnRun.disabled = false;

  const speakerOptions = allUsers.map(u => `<option value="${escapeHtml(u.name)}">${escapeHtml(u.name)} (${u.role})</option>`).join('');

  container.innerHTML = studioAudioFiles.map((item, idx) => {
    const audioUrl = URL.createObjectURL(item.file);
    const sizeMb = (item.file.size / (1024 * 1024)).toFixed(2);

    return `
      <div class="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 text-xs hover:border-slate-300 shadow-2xs transition">
        
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 truncate">
            <span class="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
              ${idx + 1}
            </span>
            <span class="font-bold text-slate-800 truncate text-xs sm:text-[13px]" title="${escapeHtml(item.file.name)}">
              ${escapeHtml(item.file.name)}
            </span>
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <span class="text-xs font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
              ${sizeMb} MB
            </span>
            <button type="button" onclick="moveStudioFile(${idx}, -1)" ${idx === 0 ? 'disabled class="opacity-30 p-1.5"' : 'class="p-1.5 hover:text-indigo-700 transition"'} title="Naikkan Urutan">
              <i class="fa-solid fa-arrow-up text-xs"></i>
            </button>
            <button type="button" onclick="moveStudioFile(${idx}, 1)" ${idx === studioAudioFiles.length - 1 ? 'disabled class="opacity-30 p-1.5"' : 'class="p-1.5 hover:text-indigo-700 transition"'} title="Turunkan Urutan">
              <i class="fa-solid fa-arrow-down text-xs"></i>
            </button>
            <button type="button" onclick="removeStudioFile(${idx})" class="p-1.5 text-slate-400 hover:text-rose-600 transition" title="Hapus Berkas Ini">
              <i class="fa-solid fa-xmark text-sm"></i>
            </button>
          </div>
        </div>

        <audio controls src="${audioUrl}" class="w-full h-9 rounded"></audio>

        <div class="flex items-center gap-2 pt-1">
          <label class="text-xs font-bold text-slate-700 shrink-0 flex items-center gap-1.5">
            <i class="fa-solid fa-user text-indigo-700 text-xs"></i> Suara Milik:
          </label>
          <select onchange="updateStudioSpeaker(${idx}, this.value)" class="w-full text-xs font-semibold bg-white border border-slate-300 rounded-md px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-800 shadow-2xs cursor-pointer">
            <option value="${escapeHtml(item.speaker)}" selected>${escapeHtml(item.speaker)} (Terpilih)</option>
            ${speakerOptions}
            <option value="Pimpinan Rapat">Pimpinan Rapat</option>
            <option value="Notulis Rapat">Notulis Rapat</option>
            <option value="Peserta Rapat">Peserta Rapat</option>
            <option value="Narasumber">Narasumber</option>
            <option value="Moderator">Moderator</option>
          </select>
        </div>

      </div>
    `;
  }).join('');
}

function updateStudioSpeaker(idx, newSpeaker) {
  if (studioAudioFiles[idx]) {
    studioAudioFiles[idx].speaker = newSpeaker;
  }
}

function moveStudioFile(idx, direction) {
  const targetIdx = idx + direction;
  if (targetIdx < 0 || targetIdx >= studioAudioFiles.length) return;
  const temp = studioAudioFiles[idx];
  studioAudioFiles[idx] = studioAudioFiles[targetIdx];
  studioAudioFiles[targetIdx] = temp;
  renderStudioAudioList();
}

function removeStudioFile(idx) {
  studioAudioFiles.splice(idx, 1);
  renderStudioAudioList();
}

function cancelAllStudioAudio() {
  studioAudioFiles = [];
  const input = document.getElementById('studioAudioInput');
  if (input) input.value = '';
  renderStudioAudioList();
}

async function runStudioTranscription() {
  if (studioAudioFiles.length === 0) {
    showToast('Pilih setidaknya satu berkas rekaman audio', true);
    return;
  }
  if (!studioActiveMeeting) {
    showToast('Pilih rapat terkait terlebih dahulu', true);
    return;
  }

  const btnRun = document.getElementById('btnRunTranscribe');
  const progressBar = document.getElementById('studioProgressBar');
  const statusText = document.getElementById('studioStatusText');
  const statusPercent = document.getElementById('studioStatusPercent');
  const progressFill = document.getElementById('studioProgressBarFill');

  btnRun.disabled = true;
  progressBar.classList.remove('hidden');

  const updateProgress = (pct, text) => {
    statusPercent.textContent = pct + '%';
    progressFill.style.width = pct + '%';
    statusText.innerHTML = `<i class="fa-solid fa-spinner fa-spin text-indigo-700"></i> ${text}`;
  };

  updateProgress(15, `Membaca ${studioAudioFiles.length} berkas rekaman suara...`);

  setTimeout(() => {
    updateProgress(45, 'Menganalisis dan menyusun alur percakapan per pembicara...');
  }, 900);

  setTimeout(() => {
    updateProgress(75, 'Mentranskripsi teks dan merangkum poin kesimpulan terpadu...');
  }, 1800);

  const formData = new FormData();

  studioAudioFiles.forEach((item, idx) => {
    formData.append('audio_files', item.file);
  });

  const metadata = studioAudioFiles.map((item, idx) => ({
    original_name: item.file.name,
    speaker: item.speaker,
    order: idx,
    index: idx
  }));
  formData.append('files_metadata', JSON.stringify(metadata));

  try {
    const res = await fetch(`/api/meetings/${studioActiveMeeting.id}/transcribe-audio`, {
      method: 'POST',
      body: formData
    });

    const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();

    if (res.ok && data.success) {
      updateProgress(100, 'Pemrosesan rekaman suara selesai!');

      setTimeout(() => {
        progressBar.classList.add('hidden');
        btnRun.disabled = false;

        const rawBox = document.getElementById('studioRawTranscript');
        const notesBox = document.getElementById('studioSummaryNotes');
        const decisionsBox = document.getElementById('studioSummaryDecisions');

        if (rawBox) rawBox.value = data.rawTranscript;
        if (notesBox) notesBox.value = data.summaryNotes;
        if (decisionsBox) decisionsBox.value = data.summaryDecisions;

        if (btnApply) btnApply.disabled = false;

        showToast('Rekaman audio berhasil ditranskripsi ke teks dan dirangkum!');
      }, 700);

    } else {
      progressBar.classList.add('hidden');
      btnRun.disabled = false;
      showToast(data.error || 'Gagal memproses rekaman audio', true);
    }
  } catch (err) {
    progressBar.classList.add('hidden');
    btnRun.disabled = false;
    showToast('Terjadi gangguan jaringan saat mengunggah audio', true);
  }
}

function copyTranscriptToClipboard() {
  const rawBox = document.getElementById('studioRawTranscript');
  if (!rawBox || !rawBox.value.trim()) {
    showToast('Belum ada teks transkrip untuk disalin', true);
    return;
  }
  navigator.clipboard.writeText(rawBox.value);
  showToast('Transkrip percakapan berhasil disalin ke clipboard!');
}

async function applyStudioNotesToMeeting() {
  if (!studioActiveMeeting) return;
  const notes = document.getElementById('studioSummaryNotes').value.trim();
  const decisions = document.getElementById('studioSummaryDecisions').value.trim();

  if (!notes && !decisions) {
    showToast('Tidak ada rangkuman untuk diterapkan', true);
    return;
  }

  if (!confirm(`Terapkan hasil rangkuman rekaman ini ke notulensi resmi rapat "${studioActiveMeeting.title}"?`)) {
    return;
  }

  try {
    const res = await fetch(`/api/meetings/${studioActiveMeeting.id}/notes`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes, decisions })
    });

    if (res.ok) {
      showToast('Hasil rekaman berhasil diterapkan ke notulensi rapat!');
      if (currentMeeting && currentMeeting.id === studioActiveMeeting.id) {
        document.getElementById('liveNotes').value = notes;
        document.getElementById('liveDecisions').value = decisions;
      }
    } else {
      showToast('Gagal menerapkan hasil ke notulensi', true);
    }
  } catch (err) {
    showToast('Terjadi kesalahan jaringan', true);
  }
}

// 7. Action Items Kanban Board & Executive Table View (Pelacakan Tindak Lanjut Lengkap)
let allLoadedActions = [];
let currentActionStatusFilter = 'all';
let currentActionMeetingFilter = 'all';
let isMyTasksOnly = false;
let currentActionView = 'kanban';

async function loadKanbanActions() {
  try {
    const res = await fetch('/api/action-items');
    allLoadedActions = await res.json();

    // Perbarui dropdown filter rapat jika ada
    populateActionMeetingFilter();

    // Hitung statistik dan tingkat penyelesaian (Completion Rate)
    updateActionStatsAndProgress();

    // Terapkan filter dan tampilkan data
    applyActionItemFilters();
  } catch (err) {
    console.error('Error loading kanban actions:', err);
  }
}

function populateActionMeetingFilter() {
  const meetingSelect = document.getElementById('actionMeetingFilter');
  if (!meetingSelect) return;

  const currentVal = meetingSelect.value;
  const uniqueMeetings = [];
  const map = new Map();

  allLoadedActions.forEach(a => {
    if (a.meeting_id && a.meeting_title && !map.has(a.meeting_id)) {
      map.set(a.meeting_id, true);
      uniqueMeetings.push({ id: a.meeting_id, title: a.meeting_title });
    }
  });

  meetingSelect.innerHTML = `
    <option value="all">${t('allMeetings')}</option>
    ${uniqueMeetings.map(m => `<option value="${m.id}">${escapeHtml(m.title)}</option>`).join('')}
  `;

  if (map.has(Number(currentVal)) || currentVal === 'all') {
    meetingSelect.value = currentVal;
  }
}

function updateActionStatsAndProgress() {
  const total = allLoadedActions.length;
  const pending = allLoadedActions.filter(a => a.status === 'pending').length;
  const inProgress = allLoadedActions.filter(a => a.status === 'in_progress').length;
  const onHold = allLoadedActions.filter(a => a.status === 'on_hold').length;
  const review = allLoadedActions.filter(a => a.status === 'review').length;
  const completed = allLoadedActions.filter(a => a.status === 'completed').length;

  if (document.getElementById('actionStatTotal')) document.getElementById('actionStatTotal').textContent = total;
  if (document.getElementById('actionStatPending')) document.getElementById('actionStatPending').textContent = pending;
  if (document.getElementById('actionStatInProgress')) document.getElementById('actionStatInProgress').textContent = inProgress;
  if (document.getElementById('actionStatOnHold')) document.getElementById('actionStatOnHold').textContent = onHold;
  if (document.getElementById('actionStatReview')) document.getElementById('actionStatReview').textContent = review;
  if (document.getElementById('actionStatCompleted')) document.getElementById('actionStatCompleted').textContent = completed;

  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const progressBar = document.getElementById('actionProgressBar');
  const progressText = document.getElementById('actionProgressText');

  if (progressBar) progressBar.style.width = percentage + '%';
  if (progressText) progressText.textContent = percentage + '%';
}

function filterActionItems(status) {
  currentActionStatusFilter = status;
  applyActionItemFilters();
}

function filterActionItemsMeeting(meetingId) {
  currentActionMeetingFilter = meetingId;
  applyActionItemFilters();
}

function filterActionItemsSearch() {
  applyActionItemFilters();
}

function toggleMyTasksFilter() {
  isMyTasksOnly = !isMyTasksOnly;
  const btn = document.getElementById('btnMyTasksFilter');
  if (btn) {
    if (isMyTasksOnly) {
      btn.className = 'px-2.5 py-1.5 rounded-lg border border-indigo-400 bg-indigo-50 text-indigo-900 text-xs font-bold transition flex items-center gap-1.5 shadow-2xs';
      showToast(`Menampilkan khusus tugas milik ${currentUser?.name || 'Anda'}`);
    } else {
      btn.className = 'px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold transition flex items-center gap-1.5 shadow-2xs';
    }
  }
  applyActionItemFilters();
}

function switchActionView(view) {
  currentActionView = view;
  const kanbanBoard = document.getElementById('actionKanbanBoard');
  const tableView = document.getElementById('actionTableView');
  const btnKanban = document.getElementById('btnViewKanban');
  const btnTable = document.getElementById('btnViewTable');

  if (view === 'table') {
    if (kanbanBoard) kanbanBoard.classList.add('hidden');
    if (tableView) tableView.classList.remove('hidden');
    if (btnTable) btnTable.className = 'px-2.5 py-1 rounded-md text-xs font-bold transition flex items-center gap-1.5 bg-white text-slate-900 shadow-2xs';
    if (btnKanban) btnKanban.className = 'px-2.5 py-1 rounded-md text-xs font-semibold text-slate-600 hover:text-slate-900 transition flex items-center gap-1.5';
  } else {
    if (tableView) tableView.classList.add('hidden');
    if (kanbanBoard) kanbanBoard.classList.remove('hidden');
    if (btnKanban) btnKanban.className = 'px-2.5 py-1 rounded-md text-xs font-bold transition flex items-center gap-1.5 bg-white text-slate-900 shadow-2xs';
    if (btnTable) btnTable.className = 'px-2.5 py-1 rounded-md text-xs font-semibold text-slate-600 hover:text-slate-900 transition flex items-center gap-1.5';
  }
}

function applyActionItemFilters() {
  const search = (document.getElementById('actionSearchInput')?.value || '').toLowerCase().trim();

  let filtered = allLoadedActions;

  // Filter Status
  if (currentActionStatusFilter && currentActionStatusFilter !== 'all') {
    filtered = filtered.filter(a => a.status === currentActionStatusFilter);
  }

  // Filter Rapat
  if (currentActionMeetingFilter && currentActionMeetingFilter !== 'all') {
    filtered = filtered.filter(a => String(a.meeting_id) === String(currentActionMeetingFilter));
  }

  // Filter Tugas Saya
  if (isMyTasksOnly && currentUser) {
    filtered = filtered.filter(a => {
      const matchId = a.pic_id && currentUser.id && String(a.pic_id) === String(currentUser.id);
      const matchName = a.pic_name && currentUser.name && a.pic_name.toLowerCase().includes(currentUser.name.toLowerCase());
      return matchId || matchName;
    });
  }

  // Pencarian Kata Kunci
  if (search) {
    filtered = filtered.filter(a =>
      (a.title && a.title.toLowerCase().includes(search)) ||
      (a.description && a.description.toLowerCase().includes(search)) ||
      (a.pic_name && a.pic_name.toLowerCase().includes(search)) ||
      (a.meeting_title && a.meeting_title.toLowerCase().includes(search)) ||
      (a.completion_notes && a.completion_notes.toLowerCase().includes(search))
    );
  }

  renderKanbanCards(filtered);
  renderActionTable(filtered);
}

function renderKanbanCards(actions) {
  const colPending = document.getElementById('colPending');
  const colInProgress = document.getElementById('colInProgress');
  const colOnHold = document.getElementById('colOnHold');
  const colReview = document.getElementById('colReview');
  const colCompleted = document.getElementById('colCompleted');

  const pending = actions.filter(a => a.status === 'pending');
  const inProgress = actions.filter(a => a.status === 'in_progress');
  const onHold = actions.filter(a => a.status === 'on_hold');
  const review = actions.filter(a => a.status === 'review');
  const completed = actions.filter(a => a.status === 'completed');

  if (document.getElementById('countPending')) document.getElementById('countPending').textContent = pending.length;
  if (document.getElementById('countInProgress')) document.getElementById('countInProgress').textContent = inProgress.length;
  if (document.getElementById('countOnHold')) document.getElementById('countOnHold').textContent = onHold.length;
  if (document.getElementById('countReview')) document.getElementById('countReview').textContent = review.length;
  if (document.getElementById('countCompleted')) document.getElementById('countCompleted').textContent = completed.length;

  if (colPending) colPending.innerHTML = pending.map(a => createActionCard(a)).join('') || `<p class="text-xs text-slate-400 text-center py-8 italic">${t('noPending')}</p>`;
  if (colInProgress) colInProgress.innerHTML = inProgress.map(a => createActionCard(a)).join('') || `<p class="text-xs text-slate-400 text-center py-8 italic">${t('noInProgress')}</p>`;
  if (colOnHold) colOnHold.innerHTML = onHold.map(a => createActionCard(a)).join('') || `<p class="text-xs text-rose-300 text-center py-8 italic">${t('noOnHold')}</p>`;
  if (colReview) colReview.innerHTML = review.map(a => createActionCard(a)).join('') || `<p class="text-xs text-slate-400 text-center py-8 italic">${t('noReview')}</p>`;
  if (colCompleted) colCompleted.innerHTML = completed.map(a => createActionCard(a)).join('') || `<p class="text-xs text-slate-400 text-center py-8 italic">${t('noCompleted')}</p>`;
}

function renderActionTable(actions) {
  const tableBody = document.getElementById('actionTableBody');
  if (!tableBody) return;

  if (actions.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="8" class="py-8 text-center text-slate-400 italic text-xs">
          Tidak ada tugas tindak lanjut yang cocok dengan filter yang dipilih.
        </td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = actions.map((act, idx) => {
    // Status Badge
    let statusBadge = '';
    if (act.status === 'pending') {
      statusBadge = `<span class="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">${t('colPending')}</span>`;
    } else if (act.status === 'in_progress') {
      statusBadge = `<span class="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">${t('colInProgress')}</span>`;
    } else if (act.status === 'on_hold') {
      statusBadge = `<span class="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 inline-flex items-center gap-1"><i class="fa-solid fa-triangle-exclamation text-[9px]"></i> ${t('colOnHold')}</span>`;
    } else if (act.status === 'review') {
      statusBadge = `<span class="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">${t('colReview')}</span>`;
    } else if (act.status === 'completed') {
      statusBadge = `<span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">${t('colCompleted')}</span>`;
    }

    // Tombol Navigasi Aksi
    let actionBtn = '';
    if (act.status === 'pending') {
      actionBtn = `<button onclick="updateActionStatus(${act.id}, 'in_progress')" class="px-2 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 transition">${t('tableBtnStart')}</button>`;
    } else if (act.status === 'in_progress') {
      actionBtn = `
        <button onclick="updateActionStatus(${act.id}, 'on_hold')" class="px-1.5 py-1 text-[11px] font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded border border-rose-200 transition" title="${t('btnOnHold')}"><i class="fa-solid fa-triangle-exclamation"></i></button>
        <button onclick="updateActionStatus(${act.id}, 'review')" class="px-2 py-1 text-[11px] font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded border border-purple-200 transition">${t('tableBtnReview')}</button>
      `;
    } else if (act.status === 'on_hold') {
      actionBtn = `<button onclick="updateActionStatus(${act.id}, 'in_progress')" class="px-2 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 transition"><i class="fa-solid fa-play text-[9px] mr-1"></i>${t('tableBtnResume')}</button>`;
    } else if (act.status === 'review') {
      actionBtn = `<button onclick="openCompleteActionModal(${act.id}, '${escapeJsQuote(act.title)}', '${escapeJsQuote(act.meeting_title || '')}')" class="px-2 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded border border-emerald-200 transition">${t('btnComplete')}</button>`;
    } else {
      actionBtn = `<span class="text-emerald-600 text-xs font-bold"><i class="fa-solid fa-check"></i> ${t('statusDoneText')}</span>`;
    }

    return `
      <tr class="hover:bg-slate-50/80 transition text-xs">
        <td class="py-2.5 px-3 text-center text-slate-500 font-semibold">${idx + 1}</td>
        <td class="py-2.5 px-3">
          <div class="font-bold text-slate-900">${escapeHtml(act.title)}</div>
          ${act.description ? `<div class="text-[11px] text-slate-500 line-clamp-1 mt-0.5">${escapeHtml(act.description)}</div>` : ''}
        </td>
        <td class="py-2.5 px-3 text-slate-700">
          <span class="font-medium text-slate-800">${escapeHtml(act.meeting_title || 'Rapat')}</span>
        </td>
        <td class="py-2.5 px-3">
          <div class="flex items-center gap-1.5">
            <span class="w-5 h-5 rounded-full bg-slate-800 text-white text-[9px] font-bold flex items-center justify-center shrink-0">
              ${escapeHtml((act.pic_name || 'U').substring(0, 1).toUpperCase())}
            </span>
            <span class="font-semibold text-slate-800">${escapeHtml(act.pic_name || '-')}</span>
          </div>
        </td>
        <td class="py-2.5 px-3 font-mono text-slate-600 whitespace-nowrap">
          ${formatDate(act.due_date)}
        </td>
        <td class="py-2.5 px-3 text-center whitespace-nowrap">
          ${statusBadge}
        </td>
        <td class="py-2.5 px-3 text-slate-600 text-[11px]">
          ${act.completion_notes ? `<span class="text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-medium">${escapeHtml(act.completion_notes)}</span>` : '<span class="text-slate-400 italic">-</span>'}
        </td>
        <td class="py-2.5 px-3 text-center whitespace-nowrap">
          <div class="flex items-center justify-center gap-1.5">
            ${actionBtn}
            <button onclick="handleDeleteActionItem(${act.id})" class="p-1 text-slate-400 hover:text-rose-600 transition" title="Hapus Tugas">
              <i class="fa-solid fa-trash-can text-xs"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function escapeJsQuote(str) {
  if (!str) return '';
  return str.replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

function createActionCard(act) {
  // Tombol navigasi status bertahap
  let actionButtons = '';
  if (act.status === 'pending') {
    actionButtons = `
      <button onclick="updateActionStatus(${act.id}, 'in_progress')" class="text-xs px-3 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold transition flex items-center gap-1 shadow-2xs ml-auto">
        <span>${t('btnStart')}</span> <i class="fa-solid fa-arrow-right text-[10px]"></i>
      </button>
    `;
  } else if (act.status === 'in_progress') {
    actionButtons = `
      <button onclick="updateActionStatus(${act.id}, 'pending')" class="text-xs px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition" title="${t('btnReturnQueue')}">
        <i class="fa-solid fa-arrow-left text-[10px]"></i>
      </button>
      <button onclick="updateActionStatus(${act.id}, 'on_hold')" class="text-xs px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-medium border border-rose-200 transition" title="${t('btnOnHold')}">
        <i class="fa-solid fa-triangle-exclamation text-[10px] mr-1"></i>${t('btnOnHoldShort')}
      </button>
      <button onclick="updateActionStatus(${act.id}, 'review')" class="text-xs px-3 py-1 rounded-md bg-purple-600 hover:bg-purple-700 text-white font-semibold transition flex items-center gap-1 shadow-2xs ml-auto">
        <span>${t('btnSubmitReview')}</span> <i class="fa-solid fa-arrow-right text-[10px]"></i>
      </button>
    `;
  } else if (act.status === 'on_hold') {
    actionButtons = `
      <button onclick="updateActionStatus(${act.id}, 'pending')" class="text-xs px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition" title="${t('btnReturnQueue')}">
        <i class="fa-solid fa-arrow-left text-[10px]"></i> ${t('queueText')}
      </button>
      <button onclick="updateActionStatus(${act.id}, 'in_progress')" class="text-xs px-3 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold transition flex items-center gap-1.5 shadow-2xs ml-auto">
        <i class="fa-solid fa-play text-[10px]"></i> <span>${t('btnResume')}</span>
      </button>
    `;
  } else if (act.status === 'review') {
    actionButtons = `
      <button onclick="updateActionStatus(${act.id}, 'in_progress')" class="text-xs px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition" title="${t('btnRevise')}">
        <i class="fa-solid fa-rotate-left text-[10px] mr-1"></i> ${t('btnRevise')}
      </button>
      <button onclick="openCompleteActionModal(${act.id}, '${escapeJsQuote(act.title)}', '${escapeJsQuote(act.meeting_title || '')}')" class="text-xs px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition flex items-center gap-1 shadow-2xs ml-auto">
        <i class="fa-solid fa-check text-[10px]"></i> <span>${t('btnComplete')}</span>
      </button>
    `;
  } else if (act.status === 'completed') {
    actionButtons = `
      <span class="text-xs font-semibold text-emerald-700 flex items-center gap-1">
        <i class="fa-solid fa-circle-check text-emerald-600"></i> ${t('statusDoneText')}
      </span>
      <button onclick="updateActionStatus(${act.id}, 'review')" class="text-[11px] text-slate-400 hover:text-slate-600 underline ml-auto transition">
        ${t('btnChange')}
      </button>
    `;
  }

  return `
    <div class="bg-white p-3.5 rounded-lg border border-slate-200 shadow-2xs space-y-2.5 hover:border-slate-300 transition text-xs">
      
      <!-- Label Rapat Asal -->
      <div class="flex items-center justify-between gap-1">
        <span class="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded truncate max-w-[210px] block" title="${escapeHtml(act.meeting_title || 'Rapat')}">
          <i class="fa-regular fa-calendar-check mr-1 text-slate-400"></i>${escapeHtml(act.meeting_title || 'Rapat')}
        </span>
        <button onclick="handleDeleteActionItem(${act.id})" title="Hapus Tugas" class="text-slate-300 hover:text-rose-600 transition p-0.5 shrink-0">
          <i class="fa-solid fa-trash-can text-[11px]"></i>
        </button>
      </div>

      <!-- Judul & Deskripsi Tugas -->
      <div>
        <h5 class="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug">${escapeHtml(act.title)}</h5>
        ${act.description ? `<p class="text-[11px] text-slate-500 leading-relaxed mt-1 line-clamp-2">${escapeHtml(act.description)}</p>` : ''}
        
        <!-- Status Terkendala Warning Box -->
        ${act.status === 'on_hold' ? `
          <div class="mt-2 p-2 bg-rose-50/90 border border-rose-200 rounded-md text-[11px] text-rose-950 flex items-start gap-1.5 leading-relaxed">
            <i class="fa-solid fa-triangle-exclamation text-rose-600 mt-0.5 shrink-0 text-xs"></i>
            <div>
              <span class="font-bold text-rose-900 block text-[10px] uppercase tracking-wider">${t('onHoldTitle')}</span>
              <span class="text-rose-700">${t('onHoldDesc')}</span>
            </div>
          </div>
        ` : ''}

        <!-- Bukti / Catatan Hasil Kerja Jika Selesai -->
        ${(act.completion_notes || act.proof_file) ? `
          <div class="mt-2 p-2 bg-emerald-50/90 border border-emerald-200 rounded-md text-[11px] text-emerald-950 flex items-start gap-1.5 leading-relaxed">
            <i class="fa-solid fa-circle-check text-emerald-600 mt-0.5 shrink-0 text-xs"></i>
            <div class="space-y-1">
              <span class="font-bold text-emerald-900 block text-[10px] uppercase tracking-wider">${t('completionTitle')}</span>
              ${act.completion_notes ? `<span class="block">${escapeHtml(act.completion_notes)}</span>` : ''}
              ${act.proof_file ? `<a href="/uploads/${encodeURIComponent(act.proof_file)}" target="_blank" class="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 hover:underline"><i class="fa-solid fa-paperclip"></i> Lihat Berkas Bukti</a>` : ''}
            </div>
          </div>
        ` : ''}
      </div>

      <!-- PIC & Tenggat Waktu -->
      <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
        <div class="flex items-center gap-1.5 truncate max-w-[140px]">
          <div class="w-5 h-5 rounded-full bg-slate-800 text-white text-[9px] flex items-center justify-center font-bold shrink-0">
            ${escapeHtml((act.pic_name || 'U').substring(0, 1).toUpperCase())}
          </div>
          <span class="font-semibold text-slate-700 truncate" title="${escapeHtml(act.pic_name || '')}">
            ${escapeHtml(act.pic_name || '-')}
          </span>
        </div>

        <span class="text-slate-500 font-mono text-[10px] bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200">
          ${formatDate(act.due_date)}
        </span>
      </div>

      <!-- Tombol Aksi Status -->
      <div class="pt-2 flex items-center justify-between border-t border-slate-100 gap-1.5">
        ${actionButtons}
      </div>

    </div>
  `;
}

// Modal Tambah Tindak Lanjut Baru
function openCreateActionModal() {
  const meetingSelect = document.getElementById('createActionMeetingId');
  const picSelect = document.getElementById('createActionPicId');
  const dueDateInput = document.getElementById('createActionDueDate');

  if (meetingSelect) {
    if (allMeetings && allMeetings.length > 0) {
      meetingSelect.innerHTML = allMeetings.map(m => `<option value="${m.id}">${escapeHtml(m.title)} (${formatDate(m.meeting_date)})</option>`).join('');
    } else {
      meetingSelect.innerHTML = '<option value="">Belum ada data rapat</option>';
    }
  }

  if (picSelect) {
    picSelect.innerHTML = allUsers.map(u => `<option value="${u.id}">${escapeHtml(u.name)} (${escapeHtml(u.position || u.role)})</option>`).join('');
  }

  if (dueDateInput) {
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    dueDateInput.value = nextWeek.toISOString().split('T')[0];
  }

  const modal = document.getElementById('createActionModal');
  if (modal) modal.classList.remove('hidden');
}

function closeCreateActionModal() {
  const modal = document.getElementById('createActionModal');
  if (modal) modal.classList.add('hidden');
  const form = document.getElementById('formCreateAction');
  if (form) form.reset();
}

async function handleCreateActionItem(event) {
  event.preventDefault();
  const meeting_id = document.getElementById('createActionMeetingId').value;
  const title = document.getElementById('createActionTitle').value;
  const pic_id = document.getElementById('createActionPicId').value;
  const due_date = document.getElementById('createActionDueDate').value;
  const description = document.getElementById('createActionDesc').value;

  if (!meeting_id || !title || !pic_id || !due_date) {
    showToast('Harap lengkapi semua kolom yang berbintang (*)', true);
    return;
  }

  try {
    const res = await fetch('/api/action-items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ meeting_id, title, pic_id, due_date, description })
    });

    if (res.ok) {
      showToast('Tugas tindak lanjut baru berhasil ditambahkan!');
      closeCreateActionModal();
      await loadKanbanActions();
      loadDashboard();
    } else {
      const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();
      showToast(data.error || 'Gagal menambahkan tugas', true);
    }
  } catch (err) {
    console.error('Error creating action item:', err);
    showToast('Terjadi gangguan jaringan saat menyimpan tugas', true);
  }
}

// Modal Konfirmasi Penyelesaian Tugas & Bukti Hasil Kerja
function openCompleteActionModal(actionId, actionTitle, meetingTitle) {
  const modal = document.getElementById('completeActionModal');
  const idInput = document.getElementById('completeActionId');
  const titleEl = document.getElementById('completeActionTitleText');
  const meetingEl = document.getElementById('completeActionMeetingText');
  const notesInput = document.getElementById('completeActionNotes');

  if (idInput) idInput.value = actionId;
  if (titleEl) titleEl.textContent = actionTitle || 'Tugas';
  if (meetingEl) meetingEl.textContent = `Rapat: ${meetingTitle || '-'}`;
  if (notesInput) notesInput.value = '';

  if (modal) modal.classList.remove('hidden');
}

function closeCompleteActionModal() {
  const modal = document.getElementById('completeActionModal');
  if (modal) modal.classList.add('hidden');
}

async function submitCompleteAction() {
  const actionId = document.getElementById('completeActionId').value;
  const completionNotes = document.getElementById('completeActionNotes').value;
  const fileInput = document.getElementById('completeActionFile');

  if (!actionId) return;

  try {
    const fd = new FormData();
    fd.append('completion_notes', completionNotes ? completionNotes.trim() : 'Tuntas dikerjakan.');
    if (fileInput && fileInput.files && fileInput.files[0]) {
      fd.append('proof_file', fileInput.files[0]);
    }

    const res = await fetch(`/api/action-items/${actionId}/complete`, {
      method: 'POST',
      body: fd
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }

    if (res.ok) {
      showToast('Tugas dinyatakan selesai dengan bukti hasil kerja tercatat!');
      if (fileInput) fileInput.value = '';
      closeCompleteActionModal();
      await loadKanbanActions();
      loadDashboard();
    } else {
      showToast('Gagal memperbarui status tugas', true);
    }
  } catch (err) {
    console.error('Error completing action:', err);
    showToast('Terjadi gangguan jaringan', true);
  }
}

async function updateActionStatus(actionId, newStatus) {
  try {
    const res = await fetch(`/api/action-items/${actionId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    if (res.ok) {
      showToast('Status tugas berhasil diperbarui!');
      loadKanbanActions();
      loadDashboard();
    }
  } catch (err) {
    showToast('Gagal mengubah status tugas', true);
  }
}

// 8. Meja Persetujuan (Approval Workflow)
async function loadApprovals() {
  try {
    const res = await fetch('/api/meetings');
    const meetings = await res.json();
    const container = document.getElementById('pendingApprovalsList');

    const pendingReviewMeetings = meetings.filter(m => m.status === 'review');

    if (pendingReviewMeetings.length === 0) {
      container.innerHTML = `
        <div class="text-center py-10 bg-slate-50 rounded border border-slate-200 space-y-1.5">
          <div class="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto text-base">
            <i class="fa-solid fa-check"></i>
          </div>
          <h4 class="font-semibold text-slate-800 text-xs">Semua Notulensi Telah Disetujui</h4>
          <p class="text-xs text-slate-500">Tidak ada notulensi yang menunggu persetujuan pimpinan saat ini.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = pendingReviewMeetings.map(m => `
      <div class="p-4 bg-white rounded border border-amber-200 shadow-2xs space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <span class="text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 uppercase">Menunggu Review</span>
            <h3 class="text-sm font-bold text-slate-900 mt-1">${escapeHtml(m.title)}</h3>
            <p class="text-xs text-slate-500">Notulis: ${m.creator_name || 'Notulis Rapat'} &bull; Tanggal: ${formatDate(m.meeting_date)} (${m.start_time} - ${m.end_time})</p>
          </div>
          <button onclick="openPrintModal(${m.id})" class="px-3 py-1.5 rounded border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shrink-0">
            <i class="fa-solid fa-eye text-slate-700 mr-1"></i> Baca Lengkap
          </button>
        </div>

        <div class="bg-slate-50 p-3 rounded border border-slate-200 text-xs space-y-1">
          <p class="font-semibold text-slate-800 text-[11px]">Keputusan Rapat:</p>
          <p class="whitespace-pre-line text-slate-600 leading-relaxed">${escapeHtml(m.decisions || 'Belum ada keputusan dicatat.')}</p>
        </div>

        <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          ${(currentUser && (currentUser.role === 'pimpinan' || currentUser.role === 'admin')) ? `
            <button onclick="handleRejectReview(${m.id})" class="px-3.5 py-1.5 rounded border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition">
              <i class="fa-solid fa-rotate-left mr-1"></i> Minta Revisi
            </button>
            <button onclick="openApprovalSignModal(${m.id})" class="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs transition flex items-center gap-1.5">
              <i class="fa-solid fa-signature"></i> Setujui & Tanda Tangani
            </button>
          ` : `
            <span class="px-3 py-1.5 rounded bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold flex items-center gap-1.5">
              <i class="fa-solid fa-lock text-slate-400"></i> Hanya Pimpinan Rapat yang dapat menyetujui / menolak draf
            </span>
          `}
        </div>
      </div>
    `).join('');

  } catch (err) {
    console.error('Error loading approvals:', err);
  }
}

async function handleApproveReview(meetingId) {
  try {
    const res = await fetch(`/api/meetings/${meetingId}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        approver_id: currentUser ? currentUser.id : 1,
        review_notes: 'Telah diperiksa dan disetujui oleh Pimpinan.'
      })
    });
    if (res.ok) {
      showToast('Notulensi berhasil disetujui!');
      loadApprovals();
      loadDashboard();
    }
  } catch (err) {
    showToast('Gagal menyetujui notulensi', true);
  }
}

async function handleRejectReview(meetingId) {
  const notes = prompt('Masukkan catatan perbaikan untuk notulis:');
  if (!notes) return;

  try {
    const res = await fetch(`/api/meetings/${meetingId}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ review_notes: notes })
    });
    if (res.ok) {
      showToast('Catatan revisi dikirimkan ke Notulis.');
      loadApprovals();
      loadDashboard();
    }
  } catch (err) {
    showToast('Gagal memproses revisi', true);
  }
}

// 9. Arsip & Unduh PDF
async function loadArchiveMeetings() {
  try {
    const search = document.getElementById('archiveSearchInput').value;
    const status = document.getElementById('archiveStatusFilter').value;

    const res = await fetch(`/api/meetings?search=${encodeURIComponent(search)}&status=${status}`);
    const meetings = await res.json();
    const tbody = document.getElementById('archiveTableBody');

    if (meetings.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="p-8 text-center text-slate-400">Tidak ada data notulensi ditemukan.</td></tr>';
      return;
    }

    tbody.innerHTML = meetings.map(m => `
      <tr class="hover:bg-slate-50 transition border-b border-slate-100">
        <td class="p-3 pl-4">
          <span class="font-mono text-[10px] text-slate-400 block">${m.doc_number || `MOM-${m.id}`}</span>
          <span class="font-semibold text-slate-900">${escapeHtml(m.title)}</span>
        </td>
        <td class="p-3 text-slate-600 text-xs">${formatDate(m.meeting_date)}</td>
        <td class="p-3 text-slate-600 text-xs">${m.creator_name || 'Notulis Rapat'}</td>
        <td class="p-3 text-slate-600 text-xs">${m.approver_name ? m.approver_name : '<span class="text-slate-400 italic">Belum disetujui</span>'}</td>
        <td class="p-3">
          ${m.status === 'approved'
        ? '<span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Disetujui</span>'
        : m.status === 'review'
          ? '<span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">Review</span>'
          : '<span class="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200">Draf</span>'}
        </td>
        <td class="p-3 pr-4 text-right space-x-1">
          <button onclick="openEditMeetingModal(${m.id})" class="px-2.5 py-1 rounded bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold transition border border-slate-300">
            <i class="fa-solid fa-pen text-[10px]"></i> Edit
          </button>
          <button onclick="openPrintModal(${m.id})" class="px-3 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition shadow-2xs">
            <i class="fa-solid fa-file-pdf"></i> Unduh PDF
          </button>
          <button onclick="handleDeleteMeeting(${m.id})" class="px-2.5 py-1 rounded bg-white hover:bg-rose-50 text-rose-700 text-xs font-semibold transition border border-rose-200" title="Batalkan / Hapus Rapat">
            <i class="fa-solid fa-trash-can text-[10px]"></i> Hapus
          </button>
        </td>
      </tr>
    `).join('');

  } catch (err) {
    console.error('Error loading archive:', err);
  }
}

// 10. Manajemen Pengguna & Anggota Tim (CRUD)
function renderUsersTable() {
  const tbody = document.getElementById('usersTableBody');
  if (!tbody) return;

  if (allUsers.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="p-6 text-center text-slate-400">Belum ada data anggota.</td></tr>';
    return;
  }

  tbody.innerHTML = allUsers.map(u => `
    <tr class="hover:bg-slate-50 transition border-b border-slate-100">
      <td class="p-3 pl-4">
        <span class="font-semibold text-slate-900 block">${escapeHtml(u.name)}</span>
        <span class="text-[10px] text-slate-400 font-mono">ID: ${u.id}</span>
      </td>
      <td class="p-3 text-slate-700 text-xs">${escapeHtml(u.position || '-')}</td>
      <td class="p-3 text-slate-700 text-xs">${escapeHtml(u.department || '-')}</td>
      <td class="p-3 text-slate-500 text-xs font-mono">${escapeHtml(u.email)}</td>
      <td class="p-3">
        <span class="px-2 py-0.5 rounded text-[11px] font-semibold ${getUserRoleBadge(u.role)}">
          ${capitalize(u.role)}
        </span>
      </td>
      <td class="p-3 pr-4 text-right space-x-1.5">
        <button onclick="openEditUserModal(${u.id})" class="px-2.5 py-1 text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 rounded border border-slate-300 transition shadow-2xs">
          <i class="fa-solid fa-pen text-[10px] text-slate-500"></i> Edit
        </button>
        <button onclick="handleDeleteUser(${u.id})" class="px-2.5 py-1 text-xs font-semibold bg-white hover:bg-rose-50 text-rose-700 rounded border border-rose-200 transition shadow-2xs">
          <i class="fa-solid fa-trash text-[10px]"></i> Hapus
        </button>
      </td>
    </tr>
  `).join('');
}

function getUserRoleBadge(role) {
  if (!role) return 'bg-slate-100 text-slate-700 border border-slate-200';
  const r = role.toLowerCase();
  if (r.includes('pimpinan')) return 'bg-amber-50 text-amber-800 border border-amber-200';
  if (r.includes('notulis')) return 'bg-blue-50 text-blue-800 border border-blue-200';
  if (r.includes('admin')) return 'bg-purple-50 text-purple-800 border border-purple-200';
  if (r.includes('narasumber') || r.includes('pemateri')) return 'bg-emerald-50 text-emerald-800 border border-emerald-200';
  if (r.includes('moderator')) return 'bg-indigo-50 text-indigo-800 border border-indigo-200';
  if (r.includes('pembimbing')) return 'bg-teal-50 text-teal-800 border border-teal-200';
  return 'bg-slate-100 text-slate-700 border border-slate-200';
}

function handleRoleSelectChange(type) {
  const select = document.getElementById(`${type}UserRole`);
  const wrap = document.getElementById(`${type}UserRoleCustomWrap`);
  const customInput = document.getElementById(`${type}UserRoleCustom`);
  if (!select || !wrap) return;

  if (select.value === 'custom') {
    wrap.classList.remove('hidden');
    if (customInput) customInput.focus();
  } else {
    wrap.classList.add('hidden');
    if (customInput) customInput.value = '';
  }
}

function openEditUserModal(userId) {
  const user = allUsers.find(u => u.id == userId);
  if (!user) return;

  document.getElementById('editUserId').value = user.id;
  document.getElementById('editUserName').value = user.name;
  document.getElementById('editUserPosition').value = user.position || '';
  document.getElementById('editUserDepartment').value = user.department || '';
  document.getElementById('editUserEmail').value = user.email || '';

  const knownRoles = ['peserta', 'notulis', 'pimpinan', 'narasumber', 'moderator', 'admin'];
  const userRole = (user.role || 'peserta').toLowerCase();
  const select = document.getElementById('editUserRole');
  const wrap = document.getElementById('editUserRoleCustomWrap');
  const customInput = document.getElementById('editUserRoleCustom');

  if (knownRoles.includes(userRole)) {
    select.value = userRole;
    wrap.classList.add('hidden');
    if (customInput) customInput.value = '';
  } else {
    select.value = 'custom';
    wrap.classList.remove('hidden');
    if (customInput) customInput.value = user.role;
  }


  const signPreview = document.getElementById('userEditSignPreview');
  const btnSignText = document.getElementById('btnUserEditSignText');
  if (signPreview) {
    if (user.signature) {
      signPreview.innerHTML = `<img src="${user.signature}" alt="TTD" class="max-h-12 max-w-[120px] object-contain">`;
      if (btnSignText) btnSignText.textContent = 'Hapus TTD';
    } else {
      signPreview.innerHTML = '<span class="text-[11px] text-slate-400 italic">Belum ada tanda tangan</span>';
      if (btnSignText) btnSignText.textContent = 'Goreskan TTD';
    }
  }

  document.getElementById('userEditModal').classList.remove('hidden');
}

function closeUserEditModal() {
  document.getElementById('userEditModal').classList.add('hidden');
}

async function handleSaveUser(e) {
  e.preventDefault();
  const userId = document.getElementById('editUserId').value;
  const roleSelect = document.getElementById('editUserRole').value;
  const roleCustom = document.getElementById('editUserRoleCustom').value.trim();
  const finalRole = (roleSelect === 'custom' && roleCustom) ? roleCustom : (roleSelect === 'custom' ? 'peserta' : roleSelect);

  const payload = {
    name: document.getElementById('editUserName').value.trim(),
    position: document.getElementById('editUserPosition').value.trim(),
    department: document.getElementById('editUserDepartment').value.trim(),
    email: document.getElementById('editUserEmail').value.trim(),
    role: finalRole
  };

  try {
    const res = await fetch(`/api/users/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();
    if (res.ok) {
      showToast('Data anggota berhasil diperbarui!');
      closeUserEditModal();
      await loadUsers();
      loadDashboard();
    } else {
      showToast(data.error || 'Gagal menyimpan', true);
    }
  } catch (err) {
    showToast('Terjadi gangguan jaringan', true);
  }
}

function openAddUserModal() {
  document.getElementById('formAddUser').reset();
  const select = document.getElementById('addUserRole');
  const wrap = document.getElementById('addUserRoleCustomWrap');
  const customInput = document.getElementById('addUserRoleCustom');
  if (select) select.value = 'peserta';
  if (wrap) wrap.classList.add('hidden');
  if (customInput) customInput.value = '';
  document.getElementById('userAddModal').classList.remove('hidden');
}

function closeUserAddModal() {
  document.getElementById('userAddModal').classList.add('hidden');
}

async function handleAddUser(e) {
  e.preventDefault();
  const roleSelect = document.getElementById('addUserRole').value;
  const roleCustom = document.getElementById('addUserRoleCustom').value.trim();
  const finalRole = (roleSelect === 'custom' && roleCustom) ? roleCustom : (roleSelect === 'custom' ? 'peserta' : roleSelect);

  const payload = {
    name: document.getElementById('addUserName').value.trim(),
    position: document.getElementById('addUserPosition').value.trim(),
    department: document.getElementById('addUserDepartment').value.trim(),
    email: document.getElementById('addUserEmail').value.trim(),
    role: finalRole
  };

  try {
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();
    if (res.ok) {
      showToast('Anggota baru berhasil ditambahkan!');
      closeUserAddModal();
      await loadUsers();
    } else {
      showToast(data.error || 'Gagal menambahkan anggota', true);
    }
  } catch (err) {
    showToast('Terjadi gangguan jaringan', true);
  }
}

async function handleDeleteUser(userId) {
  const target = allUsers.find(u => u.id == userId);
  if (!confirm(`Apakah Anda yakin ingin menghapus "${target ? target.name : 'anggota'}"?`)) return;

  try {
    const res = await fetch(`/api/users/${userId}`, { method: 'DELETE' });
    const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();
    if (res.ok) {
      showToast('Anggota berhasil dihapus');
      await loadUsers();
    } else {
      showToast(data.error || 'Gagal menghapus anggota', true);
    }
  } catch (err) {
    showToast('Terjadi kesalahan jaringan', true);
  }
}

// 11. Edit & Delete Rapat (Meeting CRUD)
async function openEditMeetingModal(meetingId) {
  try {
    const res = await fetch(`/api/meetings/${meetingId}`);
    const meeting = await res.json();

    document.getElementById('editMeetingId').value = meeting.id;
    document.getElementById('editMeetTitle').value = meeting.title;
    document.getElementById('editMeetCategory').value = meeting.category;
    document.getElementById('editMeetDate').value = meeting.meeting_date;
    document.getElementById('editMeetStartTime').value = meeting.start_time;
    document.getElementById('editMeetEndTime').value = meeting.end_time;
    document.getElementById('editMeetAgenda').value = meeting.agenda || '';

    // Detect and select platform
    let detectedPlatform = 'offline';
    const locDetail = (meeting.location_detail || '').trim();
    if (meeting.location_type === 'google_meet' || locDetail.includes('meet.google.com')) {
      detectedPlatform = 'google_meet';
    } else if (meeting.location_type === 'zoom' || locDetail.includes('zoom.us')) {
      detectedPlatform = 'zoom';
    } else if (meeting.location_type === 'teams' || locDetail.includes('teams.microsoft.com')) {
      detectedPlatform = 'teams';
    }

    selectMeetingPlatform(detectedPlatform, true);
    document.getElementById('editMeetLocationDetail').value = meeting.location_detail || '';

    document.getElementById('meetingEditModal').classList.remove('hidden');
  } catch (err) {
    showToast('Gagal memuat data rapat', true);
  }
}

function closeMeetingEditModal() {
  document.getElementById('meetingEditModal').classList.add('hidden');
}

async function handleSaveMeeting(e) {
  e.preventDefault();
  const meetingId = document.getElementById('editMeetingId').value;
  const payload = {
    title: document.getElementById('editMeetTitle').value.trim(),
    category: document.getElementById('editMeetCategory').value,
    meeting_date: document.getElementById('editMeetDate').value,
    start_time: document.getElementById('editMeetStartTime').value,
    end_time: document.getElementById('editMeetEndTime').value,
    location_type: document.getElementById('editMeetLocationType')?.value || 'google_meet',
    location_detail: document.getElementById('editMeetLocationDetail').value.trim(),
    agenda: document.getElementById('editMeetAgenda').value.trim()
  };

  try {
    const res = await fetch(`/api/meetings/${meetingId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      showToast('Informasi rapat berhasil diperbarui!');
      closeMeetingEditModal();
      await loadDashboard();
      if (currentMeeting && currentMeeting.id == meetingId) {
        await loadMeetingForNoting(meetingId);
      }
    } else {
      showToast('Gagal memperbarui rapat', true);
    }
  } catch (err) {
    showToast('Terjadi gangguan jaringan', true);
  }
}

// ================= PRINT & DOCUMENT PREVIEW: OFFICIAL MOM DOCUMENT =================

let currentPrintMeetingData = null;

// 12. Print Modal: Format Dokumen Notulensi Resmi MOM
async function openPrintModal(meetingId) {
  try {
    const res = await fetch(`/api/meetings/${meetingId}`);
    const m = await res.json();
    currentPrintMeetingData = m;

    renderPrintDocument(m);
    document.getElementById('printModal').classList.remove('hidden');
  } catch (err) {
    console.error('Error opening print modal:', err);
    showToast('Gagal memuat pratinjau dokumen', true);
  }
}

function renderPrintDocument(m) {
  const printArea = document.getElementById('printArea');
  if (!printArea) return;
  printArea.innerHTML = renderMoMDocument(m);
}

// Format Dokumen Notulensi Resmi (Eksekutif PT Nexwave Style)
function renderMoMDocument(m) {
  const docRef = m.doc_number || `MOM-REF-${String(m.id).padStart(4, '0')}`;
  const isApproved = m.status === 'approved';

  // Format tampilan media & lokasi
  let mediaDisplay = escapeHtml(m.location_detail || (m.location_type === 'online' ? 'Zoom / Online' : 'Ruang Rapat'));
  if (m.location_detail && (m.location_detail.startsWith('http://') || m.location_detail.startsWith('https://') || m.location_detail.includes('meet.google.com') || m.location_detail.includes('zoom.us'))) {
    const isGMeet = m.location_detail.includes('meet.google.com') || m.location_type === 'google_meet';
    const isZm = m.location_detail.includes('zoom.us') || m.location_type === 'zoom';
    const label = isGMeet ? 'Google Meet' : (isZm ? 'Zoom Meeting' : 'Video Conference');
    const match = m.location_detail.match(/https?:\/\/[^\s]+/) || [m.location_detail];
    const url = match[0].startsWith('http') ? match[0] : `https://${match[0]}`;
    mediaDisplay = `<span class="font-bold text-slate-800">${label}:</span> <a href="${escapeHtml(url)}" target="_blank" class="text-blue-600 underline font-mono text-[11px]">${escapeHtml(url)}</a>`;
  }
  const attendeesList = m.attendees.map((a, idx) => {
    const dept = a.department || a.position || '';
    const deptStr = (dept && dept !== '-') ? ` — ${dept}` : '';
    return `${idx + 1}. ${escapeHtml(a.name)}${deptStr}`;
  }).join('<br>');

  // Durasi rapat jika ada jam mulai & selesai
  let durationStr = '';
  if (m.start_time && m.end_time) {
    const [sh, sm] = m.start_time.split(':').map(Number);
    const [eh, em] = m.end_time.split(':').map(Number);
    if (!isNaN(sh) && !isNaN(eh)) {
      let diff = (eh * 60 + em) - (sh * 60 + sm);
      if (diff > 0) durationStr = ` (±${diff} menit)`;
    }
  }

  // Action items table (format 4 kolom: #, Hal, PIC, Catatan)
  const actionRows = m.actionItems.map((act, idx) => `
    <tr class="border-b border-slate-200 hover:bg-slate-50/50">
      <td class="py-2.5 px-3 text-center text-slate-500 font-semibold w-10">${idx + 1}</td>
      <td class="py-2.5 px-3 font-medium text-slate-900 leading-snug">${escapeHtml(act.title)}</td>
      <td class="py-2.5 px-3 text-slate-700 font-semibold whitespace-nowrap">${escapeHtml(act.pic_name || '-')}</td>
      <td class="py-2.5 px-3 text-slate-600 text-[11px] leading-relaxed">${escapeHtml(act.description || (act.due_date ? 'Batas: ' + formatDate(act.due_date) : '-'))}</td>
    </tr>
  `).join('') || `<tr><td colspan="4" class="py-3 text-center text-slate-400 italic">Tidak ada tindakan lanjutan khusus.</td></tr>`;

  // QR Code dan Status Dokumen
  const qrText = [
    '=== VERIFIKASI DOKUMEN RESMI NOTULENSI (MOM) ===',
    `Nomor Dokumen : ${docRef}`,
    `Perihal Rapat : ${m.title}`,
    `Tanggal Rapat : ${formatDate(m.meeting_date)}`,
    `Pengesah      : ${m.approver_name || 'Pimpinan Rapat'}`,
    `Status        : SAH & DISETUJUI (TERVERIFIKASI DIGITAL)`,
    `Sistem        : MOM Enterprise System`,
    '================================================='
  ].join('\n');
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=2&data=${encodeURIComponent(qrText)}`;

  return `
    <div class="relative overflow-hidden p-1">
      <!-- Watermark Diagonal Resmi INTERNAL USE (Sesuai Format Resmi PT Nexwave) -->
      <div class="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden z-0 select-none opacity-[0.035]">
        <span class="text-6xl sm:text-8xl font-black tracking-widest text-slate-900 -rotate-45 uppercase">INTERNAL USE</span>
      </div>

      <div class="relative z-10">
        <!-- KOP HEADER PERUSAHAAN (Sesuai Format Pembimbing - PT NEXWAVE) -->
        <div class="flex items-center justify-between pb-3 border-b-2 border-slate-800 mb-6">
      <div class="flex items-center gap-3">
        <img src="/nexwave-logo.png" alt="PT Nexwave" class="h-8 max-w-[170px] object-contain">
      </div>
      <div class="text-right">
        <p class="text-xs font-black tracking-wider text-slate-900 uppercase">PT NEXWAVE</p>
        <p class="text-[10px] text-slate-500 font-medium">Minutes of Meeting — Internal Use</p>
      </div>
    </div>

    <!-- JUDUL BESAR DOKUMEN MOM -->
    <div class="mb-5 pb-2.5 border-b-2 border-blue-600">
      <h1 class="text-lg font-black text-blue-900 tracking-tight leading-snug">
        MoM — ${escapeHtml(m.title)}
      </h1>
    </div>

    <!-- TABEL METADATA INFORMASI RAPAT (TANGGAL, WAKTU, MEDIA, PESERTA, KONTEKS) -->
    <div class="mb-6 rounded-lg border border-slate-300 overflow-hidden shadow-2xs">
      <table class="w-full text-xs border-collapse">
        <tbody>
          <tr class="border-b border-slate-200">
            <td class="w-28 py-2 px-3 bg-slate-50 font-bold text-slate-700 border-r border-slate-200">Tanggal</td>
            <td class="py-2 px-3 text-slate-800 font-medium">${formatDateLong(m.meeting_date)}</td>
          </tr>
          <tr class="border-b border-slate-200">
            <td class="py-2 px-3 bg-slate-50 font-bold text-slate-700 border-r border-slate-200">Waktu</td>
            <td class="py-2 px-3 text-slate-800 font-medium">${m.start_time}–${m.end_time} WIB${durationStr}</td>
          </tr>
          <tr class="border-b border-slate-200">
            <td class="py-2 px-3 bg-slate-50 font-bold text-slate-700 border-r border-slate-200">Media</td>
            <td class="py-2 px-3 text-slate-800 font-medium">${mediaDisplay}</td>
          </tr>
          <tr class="border-b border-slate-200">
            <td class="py-2.5 px-3 bg-slate-50 font-bold text-slate-700 border-r border-slate-200 align-top">Peserta</td>
            <td class="py-2.5 px-3 text-slate-800 leading-relaxed font-normal">${attendeesList || '-'}</td>
          </tr>
          <tr>
            <td class="py-2.5 px-3 bg-slate-50 font-bold text-slate-700 border-r border-slate-200 align-top">Konteks</td>
            <td class="py-2.5 px-3 text-slate-700 leading-relaxed">${escapeHtml(m.agenda || 'Pertemuan koordinasi dan tindak lanjut.')}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 1. NARASI DISKUSI -->
    <div class="mb-6">
      <h2 class="text-sm font-black text-blue-900 pb-1.5 border-b border-blue-200 mb-3 flex items-center gap-1.5">
        <span class="text-blue-600">1.</span> Narasi Diskusi
      </h2>
      <div class="text-slate-800 space-y-2.5 leading-relaxed text-xs">
        ${formatMarkdownOrText(m.notes)}
      </div>
    </div>

    <!-- 2. FLOW PROSES / KESEPAKATAN -->
    ${m.decisions ? `
      <div class="mb-6">
        <h2 class="text-sm font-black text-blue-900 pb-1.5 border-b border-blue-200 mb-3 flex items-center gap-1.5">
          <span class="text-blue-600">2.</span> ${m.decisions.includes('Flow Proses') ? 'Flow Proses' : 'Kesepakatan & Alur Keputusan'}
        </h2>
        <div class="space-y-2.5 text-slate-800 text-xs leading-relaxed">
          ${formatMarkdownOrText(m.decisions.replace(/^2\.\s*Flow Proses\s*/i, ''))}
        </div>
      </div>
    ` : ''}

    <!-- 3. ACTION ITEMS / HAL YANG HARUS DIKONFIRMASI -->
    <div class="mb-6">
      <h2 class="text-sm font-black text-blue-900 pb-1.5 border-b border-blue-200 mb-3 flex items-center gap-1.5">
        <span class="text-blue-600">3.</span> Hal yang Harus Dikonfirmasi / Action Items
      </h2>
      <div class="rounded-lg border border-slate-300 overflow-hidden shadow-2xs">
        <table class="w-full text-xs text-left">
          <thead class="bg-blue-50 text-blue-950 font-bold border-b border-slate-300">
            <tr>
              <th class="py-2.5 px-3 text-center w-10">#</th>
              <th class="py-2.5 px-3">Hal</th>
              <th class="py-2.5 px-3 w-44">PIC</th>
              <th class="py-2.5 px-3">Catatan</th>
            </tr>
          </thead>
          <tbody>
            ${actionRows}
          </tbody>
        </table>
      </div>
    </div>

    <!-- PENGESAHAN DOKUMEN & QR VERIFIKASI (SATU TANDA TANGAN PIMPINAN RAPAT) -->
    <div class="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4 text-xs pt-4 border-t border-slate-200">
      <!-- Kolom Kiri: QR Code Validasi Resmi -->
      <div class="text-center flex flex-col items-center justify-center space-y-1 pb-1">
        ${isApproved ? `
          <img src="${qrUrl}" alt="QR Verifikasi" class="w-16 h-16 border border-slate-300 p-1 bg-white rounded shadow-2xs">
          <span class="text-[8px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Terverifikasi Digital</span>
        ` : `
          <div class="w-28 h-14 border border-dashed border-slate-300 rounded flex flex-col items-center justify-center p-1 text-center bg-slate-50">
            <i class="fa-solid fa-clock-rotate-left text-slate-400 text-xs mb-0.5"></i>
            <span class="text-[8px] text-slate-500 leading-tight">QR Code Validasi Resmi</span>
          </div>
        `}
      </div>

      <!-- Kolom Kanan: Satu Tanda Tangan Pimpinan Rapat -->
      <div class="text-center flex flex-col justify-between h-36 min-w-[200px]">
        <p class="text-slate-600 font-medium">Disetujui Oleh,</p>
        <div class="h-16 flex items-center justify-center">
          ${isApproved && (m.signature || m.approver_signature) ? `
            <img src="${m.signature || m.approver_signature}" alt="TTD Pimpinan" class="max-h-14 max-w-[140px] object-contain">
          ` : `
            ${isApproved ? '<div class="h-8"></div>' : '<p class="text-[10px] text-slate-400 italic py-1">(Menunggu Pengesahan)</p>'}
          `}
        </div>
        <div>
          ${isApproved ? `
            <p class="font-bold text-slate-900 underline">${m.approver_name || 'Pimpinan Rapat'}</p>
            <p class="text-[10px] text-slate-500">${m.approver_position || 'Pimpinan Rapat'}</p>
          ` : `
            <p class="font-bold text-slate-400 underline">Pimpinan Rapat</p>
            <p class="text-[10px] text-slate-500">Pimpinan / Peninjau</p>
          `}
        </div>
      </div>
    </div>

      </div>
    </div>
  `;
}

// Parser Markdown sederhana untuk teks notulensi
function formatMarkdownOrText(text) {
  if (!text) return '<p class="text-slate-400 italic">Tidak ada catatan pembahasan.</p>';

  const lines = text.split('\n');
  const html = [];
  let inCodeBlock = false;
  let codeBlockLines = [];
  let inList = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim().startsWith('```')) {
      if (inCodeBlock) {
        html.push(`<pre class="p-3 my-2.5 bg-slate-900 text-slate-100 rounded-lg text-[11px] font-mono leading-relaxed overflow-x-auto border border-slate-800">${escapeHtml(codeBlockLines.join('\n'))}</pre>`);
        codeBlockLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
        codeBlockLines = [];
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockLines.push(line);
      continue;
    }

    if (line.startsWith('### ')) {
      if (inList) { html.push('</ul>'); inList = false; }
      const headerText = line.substring(4).trim();
      html.push(`<h3 class="text-xs font-bold text-slate-900 mt-3.5 mb-1 flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full bg-blue-600"></span>${formatInlineMarkdown(headerText)}</h3>`);
      continue;
    }
    if (line.startsWith('## ')) {
      if (inList) { html.push('</ul>'); inList = false; }
      const headerText = line.substring(3).trim();
      html.push(`<h2 class="text-xs font-bold text-blue-900 mt-4 mb-1.5 pb-0.5 border-b border-blue-100">${formatInlineMarkdown(headerText)}</h2>`);
      continue;
    }
    if (line.startsWith('# ')) {
      if (inList) { html.push('</ul>'); inList = false; }
      const headerText = line.substring(2).trim();
      html.push(`<h1 class="text-sm font-black text-blue-950 mt-4 mb-2 pb-1 border-b-2 border-blue-600">${formatInlineMarkdown(headerText)}</h1>`);
      continue;
    }

    // Sub-heading angka seperti 1.1 Agenda pertemuan, 1.2 Demonstrasi alur, 2.1 Flow existing
    const subHeadMatch = line.match(/^(\d+\.\d+)\s+(.*)/);
    if (subHeadMatch) {
      if (inList) { html.push('</ul>'); inList = false; }
      html.push(`<h3 class="text-xs sm:text-[13px] font-bold text-blue-900 mt-4 mb-2 pb-1 border-b border-blue-100 flex items-center gap-1.5"><span class="font-bold text-blue-700">${subHeadMatch[1]}</span> ${formatInlineMarkdown(subHeadMatch[2])}</h3>`);
      continue;
    }

    // Diagram Flow Proses (mendeteksi panah alur seperti ──>, │, ──, [Project], dsb.)
    if (line.includes('──>') || line.includes('──') || line.includes('│') || line.includes('┌') || line.includes('└') || line.trim().startsWith('[Project') || line.trim().startsWith('[Unit') || line.trim().startsWith('[PA')) {
      if (inList) { html.push('</ul>'); inList = false; }
      html.push(`<div class="font-mono text-[11px] leading-tight text-slate-800 bg-slate-50/90 border border-slate-200 px-3 py-2 rounded my-1 overflow-x-auto whitespace-pre">${escapeHtml(line)}</div>`);
      continue;
    }

    if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
      if (!inList) {
        html.push('<ul class="space-y-1 my-1.5 ml-4 list-disc text-slate-800">');
        inList = true;
      }
      html.push(`<li class="leading-relaxed pl-0.5">${formatInlineMarkdown(line.trim().substring(2))}</li>`);
      continue;
    } else {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
    }

    const numMatch = line.match(/^(\d+)\.\s+(.*)/);
    if (numMatch) {
      html.push(`<div class="flex gap-2 my-1 leading-relaxed text-slate-800"><span class="font-bold text-blue-700 w-5 text-right shrink-0">${numMatch[1]}.</span><div class="flex-1">${formatInlineMarkdown(numMatch[2])}</div></div>`);
      continue;
    }

    if (!line.trim()) {
      html.push('<div class="h-1.5"></div>');
      continue;
    }

    html.push(`<p class="leading-relaxed text-slate-800">${formatInlineMarkdown(line)}</p>`);
  }

  if (inList) html.push('</ul>');
  if (inCodeBlock && codeBlockLines.length > 0) {
    html.push(`<pre class="p-3 my-2 bg-slate-900 text-slate-100 rounded text-[11px] font-mono leading-relaxed overflow-x-auto">${escapeHtml(codeBlockLines.join('\n'))}</pre>`);
  }

  return html.join('\n');
}

function formatInlineMarkdown(str) {
  if (!str) return '';
  return str
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-950">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
    .replace(/`(.*?)`/g, '<code class="bg-slate-100 text-slate-800 px-1 py-0.5 rounded text-[11px] font-mono border border-slate-200">$1</code>');
}

function closePrintModal() {
  document.getElementById('printModal').classList.add('hidden');
}

// Helpers
function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatDateLong(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  }[m]));
}


// ==========================================
// DIGITAL SIGNATURE PAD LOGIC (HYBRID CANVAS)
// ==========================================
let sigCanvas = null;
let sigCtx = null;
let isDrawingSign = false;
let activeApprovalMeeting = null;
let userBeingEditedForSign = null;

function initSignatureCanvas() {
  sigCanvas = document.getElementById('signatureCanvas');
  if (!sigCanvas) return;
  sigCtx = sigCanvas.getContext('2d');

  sigCtx.lineWidth = 2.2;
  sigCtx.lineCap = 'round';
  sigCtx.lineJoin = 'round';
  sigCtx.strokeStyle = '#0f172a'; // slate-900

  function getCanvasCoords(e) {
    const rect = sigCanvas.getBoundingClientRect();
    const scaleX = sigCanvas.width / rect.width;
    const scaleY = sigCanvas.height / rect.height;
    if (e.touches && e.touches.length > 0) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  function startSign(e) {
    e.preventDefault();
    isDrawingSign = true;
    const coords = getCanvasCoords(e);
    sigCtx.beginPath();
    sigCtx.moveTo(coords.x, coords.y);
  }

  function drawSign(e) {
    if (!isDrawingSign) return;
    e.preventDefault();
    const coords = getCanvasCoords(e);
    sigCtx.lineTo(coords.x, coords.y);
    sigCtx.stroke();
  }

  function stopSign(e) {
    if (!isDrawingSign) return;
    isDrawingSign = false;
    sigCtx.closePath();
  }

  // Mouse
  sigCanvas.addEventListener('mousedown', startSign);
  sigCanvas.addEventListener('mousemove', drawSign);
  window.addEventListener('mouseup', stopSign);

  // Touch
  sigCanvas.addEventListener('touchstart', startSign, { passive: false });
  sigCanvas.addEventListener('touchmove', drawSign, { passive: false });
  window.addEventListener('touchend', stopSign);
}

function clearSignatureCanvas() {
  if (sigCanvas && sigCtx) {
    sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
  }
}

function isCanvasBlank(canvas) {
  if (!canvas) return true;
  const blank = document.createElement('canvas');
  blank.width = canvas.width;
  blank.height = canvas.height;
  return canvas.toDataURL() === blank.toDataURL();
}

function toggleSignMethod(method) {
  const canvasWrap = document.getElementById('canvasSignatureWrap');
  if (method === 'saved') {
    if (canvasWrap) canvasWrap.classList.add('opacity-40', 'pointer-events-none');
  } else {
    if (canvasWrap) canvasWrap.classList.remove('opacity-40', 'pointer-events-none');
  }
}

async function openApprovalSignModal(meetingId) {
  try {
    const res = await fetch('/api/meetings/' + meetingId);
    if (!res.ok) throw new Error('Gagal memuat rapat');
    activeApprovalMeeting = await res.json();

    document.getElementById('signApprovalMeetingId').value = meetingId;
    document.getElementById('signApprovalMeetingTitle').textContent = activeApprovalMeeting.title;
    document.getElementById('signApprovalMeetingMeta').textContent =
      `Nomor: ${activeApprovalMeeting.doc_number || '-'} • Notulis: ${activeApprovalMeeting.creator_name || 'Notulis'} • Tanggal: ${formatDate(activeApprovalMeeting.meeting_date)}`;

    const savedSection = document.getElementById('savedSignatureSection');
    const savedImg = document.getElementById('savedSignaturePreviewImg');
    const optSaved = document.getElementById('optUseSavedSign');
    const optDraw = document.getElementById('optDrawNewSign');
    const labelSign = document.getElementById('labelSignNewOrDraw');

    // Cek apakah akun aktif punya tanda tangan tersimpan
    const userSignature = (currentUser && currentUser.signature) ? currentUser.signature : null;

    if (userSignature) {
      savedSection.classList.remove('hidden');
      savedImg.src = userSignature;
      optSaved.checked = true;
      toggleSignMethod('saved');
      labelSign.textContent = 'Ubah / Goreskan Tanda Tangan Baru:';
    } else {
      savedSection.classList.add('hidden');
      optDraw.checked = true;
      toggleSignMethod('draw');
      labelSign.textContent = 'Goreskan Tanda Tangan Anda di Bawah:';
    }

    clearSignatureCanvas();
    document.getElementById('approvalSignModal').classList.remove('hidden');
  } catch (err) {
    console.error(err);
    showToast('Gagal membuka pengesahan', true);
  }
}

function closeApprovalSignModal() {
  document.getElementById('approvalSignModal').classList.add('hidden');
  activeApprovalMeeting = null;
}

async function submitApprovalWithSignature() {
  if (!activeApprovalMeeting) return;
  const meetingId = activeApprovalMeeting.id;
  const reviewNotes = document.getElementById('signApprovalReviewNotes').value.trim() || 'Telah diperiksa dan disetujui oleh Pimpinan.';
  const signMethod = document.querySelector('input[name="signMethod"]:checked')?.value || 'draw';
  const saveForFuture = document.getElementById('chkSaveSignForFuture').checked;

  let signatureData = null;

  if (signMethod === 'saved' && currentUser && currentUser.signature) {
    signatureData = currentUser.signature;
  } else {
    if (!isCanvasBlank(sigCanvas)) {
      signatureData = sigCanvas.toDataURL('image/png');
    }
  }

  try {
    const res = await fetch(`/api/meetings/${meetingId}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        approver_id: currentUser ? currentUser.id : 1,
        review_notes: reviewNotes,
        signature: signatureData,
        save_for_user: saveForFuture
      })
    });

    if (res.ok) {
      if (signatureData && saveForFuture && currentUser) {
        currentUser.signature = signatureData;
      }
      showToast('Notulensi berhasil disahkan & ditandatangani!');
      closeApprovalSignModal();
      loadApprovals();
      loadDashboard();
      await loadUsers();
    } else {
      const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();
      showToast(data.error || 'Gagal menyetujui', true);
    }
  } catch (err) {
    showToast('Terjadi gangguan jaringan saat pengesahan', true);
  }
}

function openSignatureDrawerForUser() {
  // Buka kanvas tanda tangan untuk user yang sedang diedit
  const userId = document.getElementById('editUserId').value;
  const user = allUsers.find(u => u.id == userId);
  if (!user) return;

  const sign = prompt('Apakah Anda ingin mereset tanda tangan atau menggambar baru? Ketik "reset" untuk menghapus, atau gunakan Pengesahan Rapat untuk menggambar.');
  if (sign && sign.toLowerCase() === 'reset') {
    fetch(`/api/users/${userId}/signature`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ signature: null })
    }).then(() => {
      user.signature = null;
      if (currentUser && currentUser.id == userId) currentUser.signature = null;
      openEditUserModal(userId);
      showToast('Tanda tangan akun berhasil direset');
    });
  } else {
    // Arahkan praktis
    showToast('Tanda tangan tersimpan otomatis setiap kali Anda menyetujui rapat!', false);
  }
}


// Handlers: Hapus / Batalkan Tindak Lanjut & Rapat (Tong Sampah)
async function handleDeleteActionItem(actionId) {
  if (!confirm('Apakah Anda yakin ingin membatalkan dan menghapus tugas tindak lanjut ini?')) return;
  try {
    const res = await fetch(`/api/action-items/${actionId}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Tugas tindak lanjut berhasil dihapus!');
      loadKanbanActions();
      loadDashboard();
      if (currentMeeting) loadMeetingForNoting(currentMeeting.id);
    } else {
      showToast('Gagal menghapus tugas', true);
    }
  } catch (err) {
    showToast('Terjadi gangguan jaringan', true);
  }
}

async function handleDeleteMeeting(meetingId) {
  if (!meetingId) return;
  if (!confirm('Apakah Anda yakin ingin membatalkan / menghapus rapat ini beserta seluruh notulensi dan tugasnya?')) return;

  try {
    const res = await fetch(`/api/meetings/${meetingId}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Rapat berhasil dibatalkan dan dihapus!');
      closeMeetingEditModal();
      loadDashboard();
      loadMeetingSelect();
      loadArchiveMeetings();
      loadKanbanActions();
      loadApprovals();
    } else {
      const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();
      showToast(data.error || 'Gagal menghapus rapat', true);
    }
  } catch (err) {
    showToast('Terjadi gangguan jaringan', true);
  }
}


// ==========================================
// AI COPILOT FRONTEND LOGIC (RIGHT SIDE PANEL)
// ==========================================
let isAiSidepanelOpen = false;
let lastAiGeneratedData = null;

function toggleAiSidepanel(forceState) {
  const panel = document.getElementById('aiSidepanel');
  const overlay = document.getElementById('aiSidepanelOverlay');
  const floatingBtn = document.getElementById('floatingAiBtn');
  if (!panel) return;

  if (typeof forceState === 'boolean') {
    isAiSidepanelOpen = forceState;
  } else {
    isAiSidepanelOpen = !isAiSidepanelOpen;
  }

  if (isAiSidepanelOpen) {
    panel.classList.remove('translate-x-full');
    document.body.classList.add('ai-sidepanel-open');
    if (overlay && window.innerWidth < 1024) overlay.classList.remove('hidden');
    if (floatingBtn) floatingBtn.classList.add('hidden');
    updateAiMeetingContextLabel();
    const input = document.getElementById('aiPromptInput');
    if (input) setTimeout(() => input.focus(), 200);
  } else {
    panel.classList.add('translate-x-full');
    document.body.classList.remove('ai-sidepanel-open');
    if (overlay) overlay.classList.add('hidden');
    if (floatingBtn) floatingBtn.classList.remove('hidden');
  }
}

function updateAiMeetingContextLabel() {
  const label = document.getElementById('aiActiveMeetingLabel');
  if (!label) return;
  if (currentMeeting) {
    label.textContent = currentMeeting.title;
    label.title = currentMeeting.title;
  } else if (allMeetings && allMeetings.length > 0) {
    label.textContent = allMeetings[0].title;
    label.title = allMeetings[0].title;
  } else {
    label.textContent = '[Belum memilih rapat]';
  }
}

function clearAiChat() {
  const feed = document.getElementById('aiMessageFeed');
  if (!feed) return;
  feed.innerHTML = `
    <div id="aiDefaultGreeting" class="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400 space-y-2 select-none my-auto">
      <div class="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-base shadow-2xs">
        <i class="fa-solid fa-wand-magic-sparkles text-amber-500"></i>
      </div>
      <p class="text-xs font-semibold text-slate-700">MOM AI</p>
      <p class="text-[11px] text-slate-400 max-w-[200px] leading-relaxed">Tanya hal umum, draf pesan, atau susun notulensi rapat.</p>
    </div>
  `;
  showToast('Obrolan AI dibersihkan');
}

function useAiQuickPrompt(type) {
  const input = document.getElementById('aiPromptInput');
  if (!input) return;

  if (type === 'tanya_umum') {
    input.value = 'Halo, apa saja yang bisa kamu bantu untuk pekerjaan kantor saya?';
  } else if (type === 'draf_email') {
    input.value = 'Buatkan draf email resmi undangan rapat koordinasi dan evaluasi target tim.';
  } else if (type === 'ide_agenda') {
    input.value = 'Berikan 5 rekomendasi agenda penting agar rapat koordinasi berjalan efektif dan terarah.';
  } else if (type === 'buat_draf') {
    input.value = 'Buatkan draf notulensi lengkap dan formal dari rapat ini, lengkap dengan pembahasan, kesimpulan, dan daftar tugas tim.';
  } else if (type === 'rangkum') {
    input.value = 'Rangkum seluruh poin penting dan keputusan akhir dari pembahasan rapat ini secara padat dan tegas.';
  } else if (type === 'deteksi_tugas') {
    input.value = 'Deteksi seluruh tugas, pembagian PIC, dan batas waktu pengerjaan dari jalannya rapat ini.';
  } else if (type === 'rapikan_bahasa') {
    input.value = 'Poles seluruh catatan rapat menjadi bahasa Indonesia resmi, baku, dan sesuai tata naskah dinas perkantoran.';
  }

  handleSendAiPrompt();
}

async function handleSendAiPrompt() {
  const input = document.getElementById('aiPromptInput');
  if (!input) return;
  const promptText = input.value.trim();
  if (!promptText) {
    showToast('Tuliskan pertanyaan atau instruksi untuk AI', true);
    return;
  }

  const feed = document.getElementById('aiMessageFeed');
  const targetMeeting = currentMeeting || (allMeetings && allMeetings[0]);
  const meetingId = targetMeeting ? targetMeeting.id : null;

  // Hapus greeting awal jika ada
  const greetingEl = document.getElementById('aiDefaultGreeting');
  if (greetingEl) greetingEl.remove();

  // Render User Message
  const userMsgEl = document.createElement('div');
  userMsgEl.className = 'flex justify-end';
  userMsgEl.innerHTML = `
    <div class="bg-slate-900 text-white p-3 rounded-xl rounded-tr-none max-w-[85%] text-xs shadow-2xs space-y-1">
      <p class="font-semibold text-[10px] text-slate-300 flex items-center gap-1">
        <i class="fa-solid fa-user text-[9px]"></i> Anda
      </p>
      <p class="leading-relaxed whitespace-pre-wrap">${escapeHtml(promptText)}</p>
    </div>
  `;
  feed.appendChild(userMsgEl);

  // Render Loading AI Message
  const loadingId = 'aiLoading_' + Date.now();
  const loadingEl = document.createElement('div');
  loadingEl.id = loadingId;
  loadingEl.className = 'flex justify-start';
  loadingEl.innerHTML = `
    <div class="bg-white border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-xl rounded-tl-none text-xs shadow-2xs flex items-center gap-2">
      <i class="fa-solid fa-wand-magic-sparkles animate-spin text-indigo-600 text-xs"></i>
      <span class="text-slate-600 text-xs font-medium">Menyiapkan jawaban...</span>
    </div>
  `;
  feed.appendChild(loadingEl);
  feed.scrollTop = feed.scrollHeight;

  input.value = '';

  try {
    const res = await fetch('/api/ai/copilot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: promptText,
        meeting_id: meetingId
      })
    });

    const result = await res.json();
    const loadingElem = document.getElementById(loadingId);
    if (loadingElem) loadingElem.remove();

    if (res.ok && result.data) {
      lastAiGeneratedData = result.data;
      renderAiResponseCard(result.data, result.model_source, meetingId);
    } else {
      showToast(result.error || 'Gagal memproses AI', true);
    }
  } catch (err) {
    console.error('Error invoking AI:', err);
    const loadingElem = document.getElementById(loadingId);
    if (loadingElem) loadingElem.remove();
    showToast('Terjadi gangguan koneksi ke AI', true);
  }
}

function renderAiResponseCard(data, modelSource, meetingId) {
  const feed = document.getElementById('aiMessageFeed');
  if (!feed) return;

  const card = document.createElement('div');
  card.className = 'flex justify-start';

  // JIKA TIPE CHAT / PERTANYAAN UMUM:
  if (data.type === 'chat' || (!data.notes && data.message)) {
    const messageText = data.message || '';
    const formattedText = formatAiMarkdown(messageText);

    card.innerHTML = `
      <div class="bg-white border border-slate-200 text-slate-800 p-3.5 rounded-xl rounded-tl-none w-full max-w-[95%] text-xs shadow-2xs space-y-2.5">
        <div class="flex items-center justify-between pb-1.5 border-b border-slate-100">
          <div class="flex items-center gap-1.5 font-bold text-slate-900 text-xs">
            <i class="fa-solid fa-wand-magic-sparkles text-amber-500"></i>
            <span>MOM AI</span>
          </div>
          <span class="text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">
            ${modelSource || 'MOM Smart AI'}
          </span>
        </div>

        <div class="text-[12px] text-slate-700 leading-relaxed font-sans select-text">
          ${formattedText}
        </div>

        <!-- Tombol Aksi Tambahan: Salin & Masukkan ke Catatan Rapat -->
        <div class="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
          <button type="button" onclick="copyAiChatText(this)" data-content="${encodeURIComponent(messageText)}" class="text-[11px] text-slate-500 hover:text-slate-800 flex items-center gap-1 transition">
            <i class="fa-regular fa-copy text-[10px]"></i> Salin Jawaban
          </button>
          <button type="button" onclick="appendAiChatToNotes(this)" data-content="${encodeURIComponent(messageText)}" class="text-[11px] text-indigo-700 hover:text-indigo-900 font-semibold flex items-center gap-1 transition" title="Tambahkan teks ini ke catatan pembahasan rapat">
            <i class="fa-solid fa-plus text-[10px]"></i> Masukkan ke Catatan Rapat
          </button>
        </div>
      </div>
    `;

    feed.appendChild(card);
    feed.scrollTop = feed.scrollHeight;
    return;
  }

  // JIKA TIPE NOTULENSI / LAPORAN RAPAT:
  const actionItemsHtml = (data.action_items && data.action_items.length > 0)
    ? data.action_items.map(act => `
        <li class="flex items-center justify-between text-[11px] py-1 border-b border-slate-100 last:border-0">
          <span class="font-medium text-slate-800 truncate pr-2">• ${escapeHtml(act.title)}</span>
          <span class="text-[10px] text-indigo-700 font-bold bg-indigo-50 px-1.5 py-0.5 rounded shrink-0">PIC: ${escapeHtml(act.pic_name)}</span>
        </li>
      `).join('')
    : '<li class="text-[11px] text-slate-400 italic">Tidak ada tugas terdeteksi</li>';

  const rawJsonPayload = encodeURIComponent(JSON.stringify(data));

  card.innerHTML = `
    <div class="bg-white border border-indigo-200 text-slate-800 p-3.5 rounded-xl rounded-tl-none w-full text-xs shadow-md space-y-3">
      
      <div class="flex items-center justify-between pb-2 border-b border-slate-100">
        <span class="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
          <i class="fa-solid fa-wand-magic-sparkles text-amber-500"></i> Hasil Draf Notulensi AI
        </span>
        <span class="text-[10px] font-mono bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-semibold border border-indigo-100">
          ${modelSource || 'MOM Smart AI'}
        </span>
      </div>

      <!-- Ringkasan -->
      <div class="bg-indigo-50/50 p-2.5 rounded border border-indigo-100 space-y-1">
        <span class="text-[10px] font-bold text-indigo-900 uppercase tracking-wide">Ringkasan:</span>
        <p class="text-[11px] text-slate-700 leading-relaxed">${escapeHtml(data.summary || '-')}</p>
      </div>

      <!-- Preview Catatan -->
      <div class="space-y-1">
        <span class="text-[10px] font-bold text-slate-700 uppercase">Catatan Pembahasan:</span>
        <div class="bg-slate-50 p-2.5 rounded border border-slate-200 text-[11px] text-slate-600 max-h-36 overflow-y-auto whitespace-pre-wrap leading-relaxed font-sans">
${escapeHtml(data.notes || '-')}
        </div>
      </div>

      <!-- Preview Keputusan -->
      <div class="space-y-1">
        <span class="text-[10px] font-bold text-slate-700 uppercase">Keputusan / Kesimpulan:</span>
        <div class="bg-slate-50 p-2 rounded border border-slate-200 text-[11px] text-slate-700 whitespace-pre-wrap leading-relaxed font-medium">
${escapeHtml(data.decisions || '-')}
        </div>
      </div>

      <!-- Preview Action Items -->
      <div class="space-y-1">
        <span class="text-[10px] font-bold text-slate-700 uppercase">Tindak Lanjut (${data.action_items ? data.action_items.length : 0}):</span>
        <ul class="bg-slate-50 p-2 rounded border border-slate-200 space-y-0.5">
          ${actionItemsHtml}
        </ul>
      </div>

      <!-- TOMBOL UTAMA: TERAPKAN KE LAPORAN -->
      <div class="pt-2 border-t border-slate-100">
        <button onclick="applyAiReportToMeeting('${rawJsonPayload}')" class="w-full py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-2xs flex items-center justify-center gap-1.5 transition">
          <i class="fa-solid fa-circle-check text-xs"></i>
          <span>Terapkan ke Laporan Rapat</span>
        </button>
      </div>

    </div>
  `;

  feed.appendChild(card);
  feed.scrollTop = feed.scrollHeight;
}

function formatAiMarkdown(text) {
  if (!text) return '';
  let safe = escapeHtml(text);
  // Bold **text**
  safe = safe.replace(/\*\*(.*?)\*\*/g, '<b class="font-bold text-slate-900">$1</b>');
  // Italic *text*
  safe = safe.replace(/\*(.*?)\*/g, '<i class="italic">$1</i>');
  // Lists bullet points
  safe = safe.replace(/^[•\-\*]\s+(.*)$/gm, '<div class="flex items-start gap-1.5 my-0.5"><span class="text-indigo-600 font-bold shrink-0">•</span><span>$1</span></div>');
  // Numbered lists
  safe = safe.replace(/^(\d+)\.\s+(.*)$/gm, '<div class="flex items-start gap-1.5 my-0.5"><span class="font-bold text-slate-800 shrink-0">$1.</span><span>$2</span></div>');
  // Horizontal rules
  safe = safe.replace(/^---$/gm, '<hr class="my-2 border-slate-200">');
  // Line breaks
  safe = safe.replace(/\n/g, '<br>');
  // Remove redundant consecutive <br>
  safe = safe.replace(/(<br>\s*){3,}/g, '<br><br>');
  return safe;
}

function copyAiChatText(btn) {
  const text = decodeURIComponent(btn.getAttribute('data-content') || '');
  if (!text) return;
  navigator.clipboard.writeText(text).then(() => {
    showToast('Teks berhasil disalin ke clipboard!');
  }).catch(() => {
    showToast('Gagal menyalin teks', true);
  });
}

function appendAiChatToNotes(btn) {
  const text = decodeURIComponent(btn.getAttribute('data-content') || '');
  if (!text) return;
  const liveNotes = document.getElementById('liveNotes');
  if (!liveNotes) {
    showToast('Buka tab Ruang Notulensi untuk melihat catatan', true);
    return;
  }

  if (liveNotes.value.trim().length > 0) {
    liveNotes.value += '\n\n' + text;
  } else {
    liveNotes.value = text;
  }

  showToast('Teks berhasil dimasukkan ke Catatan Pembahasan Rapat!');
  switchTab('in-meeting');
}

async function applyAiReportToMeeting(encodedJson) {
  try {
    const data = JSON.parse(decodeURIComponent(encodedJson));
    const targetMeeting = currentMeeting || (allMeetings && allMeetings[0]);
    if (!targetMeeting) {
      showToast('Pilih atau buat rapat terlebih dahulu', true);
      return;
    }

    const meetingId = targetMeeting.id;

    // 1. Simpan catatan & keputusan ke backend
    const notesRes = await fetch(`/api/meetings/${meetingId}/notes`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        notes: data.notes || '',
        decisions: data.decisions || '',
        attendees: targetMeeting.attendees || []
      })
    });

    // 2. Tambahkan tugas-tugas jika ada
    if (data.action_items && Array.isArray(data.action_items)) {
      for (const item of data.action_items) {
        // Cari ID user berdasarkan nama
        const matchedUser = allUsers.find(u => u.name.toLowerCase() === item.pic_name.toLowerCase()) || allUsers[0];
        const picId = matchedUser ? matchedUser.id : (currentUser ? currentUser.id : 1);

        const today = new Date();
        const nextWeek = new Date(today);
        nextWeek.setDate(today.getDate() + 7);
        const dueDate = item.due_date || nextWeek.toISOString().split('T')[0];

        await fetch(`/api/meetings/${meetingId}/action-items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: item.title,
            description: 'Dibuat otomatis oleh AI Copilot berdasarkan hasil rapat.',
            pic_id: picId,
            due_date: dueDate
          })
        });
      }
    }

    showToast('✨ Laporan notulensi dan tugas berhasil diterapkan & tersimpan otomatis!');

    // Refresh data tampilan bila sedang di Ruang Notulensi
    if (typeof loadMeetingForNoting === 'function') {
      await loadMeetingForNoting(meetingId);
    }
    if (typeof loadKanbanActions === 'function') {
      loadKanbanActions();
    }
    if (typeof loadDashboard === 'function') {
      loadDashboard();
    }

    // Arahkan pengguna ke Ruang Notulensi agar bisa langsung melihat hasilnya
    switchTab('in-meeting');

  } catch (err) {
    console.error('Error applying AI report:', err);
    showToast('Gagal menerapkan laporan ke rapat', true);
  }
}

// Enter key to send in AI input
document.addEventListener('DOMContentLoaded', () => {
  const aiInput = document.getElementById('aiPromptInput');
  if (aiInput) {
    aiInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSendAiPrompt();
      }
    });
  }
});

// ==========================================
// KONEKSI EMAIL & PENGIRIMAN UNDANGAN OTOMATIS (SMTP)
// ==========================================

let emailConfigCache = null;

// Preset provider email umum
const EMAIL_PRESETS = {
  gmail: { host: 'smtp.gmail.com', port: 465, secure: 'true', helper: 'Gunakan 16 digit Sandi Aplikasi (Google Account > Security > App Passwords).' },
  outlook: { host: 'smtp.office365.com', port: 587, secure: 'false', helper: 'Gunakan email Microsoft 365 / Outlook dan App Password akun Anda.' },
  yahoo: { host: 'smtp.mail.yahoo.com', port: 465, secure: 'true', helper: 'Gunakan email Yahoo dan App Password yang di-generate dari Akun Yahoo.' },
  custom: { host: '', port: 465, secure: 'true', helper: 'Masukkan host dan port SMTP server kantor/organisasi Anda.' }
};

function applyEmailPreset(preset) {
  const p = EMAIL_PRESETS[preset] || EMAIL_PRESETS.gmail;
  const hostInput = document.getElementById('smtpHost');
  const portInput = document.getElementById('smtpPort');
  const helperEl = document.getElementById('appPassHelper');
  const customFields = document.getElementById('smtpCustomFields');

  if (preset !== 'custom') {
    if (hostInput) hostInput.value = p.host;
    if (portInput) portInput.value = p.port;
    if (customFields) customFields.classList.add('hidden');
  } else {
    if (customFields) customFields.classList.remove('hidden');
  }
  if (helperEl) helperEl.textContent = p.helper;
}

// Buka Modal Pengaturan Email
async function openEmailConfigModal() {
  const modal = document.getElementById('emailConfigModal');
  if (!modal) return;
  modal.classList.remove('hidden');

  // Tutup dropdown settings jika terbuka
  const dropdown = document.getElementById('settingsDropdownMenu');
  if (dropdown) dropdown.classList.add('hidden');

  await loadEmailSettings();
}

// Tutup Modal Pengaturan Email
function closeEmailConfigModal() {
  const modal = document.getElementById('emailConfigModal');
  if (modal) modal.classList.add('hidden');
}

// Ambil status & data konfigurasi email dari server
async function loadEmailSettings() {
  try {
    const res = await fetch('/api/settings/email');
    const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();
    emailConfigCache = data;

    const banner = document.getElementById('emailStatusBanner');
    const dot = document.getElementById('emailStatusDot');
    const text = document.getElementById('emailStatusText');

    if (data.verified) {
      if (dot) dot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-500';
      if (text) text.innerHTML = `<span class="text-emerald-700 font-bold">Terhubung & Siap Kirim</span>: <span class="text-slate-800">${escapeHtml(data.user)}</span>`;
      if (banner) banner.className = 'p-3 rounded-lg border text-xs flex items-center justify-between bg-emerald-50 border-emerald-200';
    } else if (data.isBadCredentials) {
      if (dot) dot.className = 'w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse';
      if (text) text.innerHTML = '<span class="text-rose-700 font-bold">Password Ditolak Google</span> - Wajib masukkan 16 digit Sandi Aplikasi (App Password), bukan password akun biasa';
      if (banner) banner.className = 'p-3 rounded-lg border text-xs flex items-center justify-between bg-rose-50 border-rose-200';
    } else if (data.configured) {
      if (dot) dot.className = 'w-2.5 h-2.5 rounded-full bg-amber-500';
      if (text) text.innerHTML = `<span class="text-amber-700 font-bold">Belum Terverifikasi</span> - ${escapeHtml(data.verifyError || 'Periksa password aplikasi Anda')}`;
      if (banner) banner.className = 'p-3 rounded-lg border text-xs flex items-center justify-between bg-amber-50 border-amber-200';
    } else {
      if (dot) dot.className = 'w-2.5 h-2.5 rounded-full bg-slate-400';
      if (text) text.innerHTML = '<span class="text-slate-700 font-semibold">Belum Terhubung</span> - Masukkan email & 16 digit Sandi Aplikasi Google';
      if (banner) banner.className = 'p-3 rounded-lg border text-xs flex items-center justify-between bg-slate-50 border-slate-200';
    }

    // Isi formulir jika sudah tersimpan
    const userIn = document.getElementById('smtpUser');
    const fromNameIn = document.getElementById('smtpFromName');
    const hostIn = document.getElementById('smtpHost');
    const portIn = document.getElementById('smtpPort');
    const passIn = document.getElementById('smtpPass');

    if (userIn) {
      if (data.user) {
        userIn.value = data.user;
      } else {
        userIn.value = '';
      }
    }
    if (fromNameIn && data.from_name) fromNameIn.value = data.from_name;
    if (hostIn && data.host) hostIn.value = data.host;
    if (portIn && data.port) portIn.value = data.port;
    if (passIn) {
      if (data.saved_pass) {
        passIn.value = data.saved_pass;
      }
      if (data.verified) {
        passIn.placeholder = '16 digit sandi aplikasi aktif';
      } else if (data.isBadCredentials) {
        passIn.placeholder = 'Ketik 16 digit Sandi Aplikasi Google baru di sini...';
      } else if (data.has_pass) {
        passIn.placeholder = '16 digit sandi aplikasi tersimpan';
      }
    }

    updateEmailStatusBadge(data.verified, data.user, data.isBadCredentials);
  } catch (err) {
    console.error('Error loading email settings:', err);
  }
}

// Periksa status email untuk badge navbar
async function checkEmailStatus() {
  try {
    const res = await fetch('/api/settings/email');
    const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();
    updateEmailStatusBadge(data.verified, data.user, data.isBadCredentials);
  } catch (e) {
    // Ignore offline errors
  }
}

function updateEmailStatusBadge(isVerified, userEmail, isBadCreds) {
  const badge = document.getElementById('emailStatusBadge');
  if (!badge) return;
  if (isVerified) {
    badge.className = 'text-[9px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold';
    badge.textContent = 'Aktif';
    badge.title = `Terkoneksi: ${userEmail}`;
  } else if (isBadCreds) {
    badge.className = 'text-[9px] px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 font-semibold';
    badge.textContent = 'Password Ditolak';
    badge.title = 'Wajib 16 digit Sandi Aplikasi Google';
  } else {
    badge.className = 'text-[9px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono';
    badge.textContent = 'Belum Diatur';
  }
}

// Simpan Pengaturan Email
async function handleSaveEmailConfig(e) {
  e.preventDefault();
  const btn = document.getElementById('btnSaveEmail');
  const originalText = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1"></i> Memverifikasi ke Google...';

  const payload = {
    user: document.getElementById('smtpUser').value.trim(),
    pass: document.getElementById('smtpPass').value.trim(),
    from_name: document.getElementById('smtpFromName').value.trim() || 'Notulensi Rapat MOM',
    host: document.getElementById('smtpHost').value.trim() || 'smtp.gmail.com',
    port: parseInt(document.getElementById('smtpPort').value, 10) || 465,
    secure: (document.getElementById('smtpPort').value === '465') ? 'true' : 'false'
  };

  try {
    const res = await fetch('/api/settings/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();

    if (data.success && data.verified) {
      showToast('🎉 Koneksi email berhasil terhubung dan tersimpan!');
      await loadEmailSettings();
      closeEmailConfigModal();
    } else if (data.isBadCredentials) {
      showToast('❌ Google menolak password! Anda wajib memakai 16 digit Sandi Aplikasi dari Google.', true);
      await loadEmailSettings();
    } else {
      showToast(data.message || 'Gagal menyimpan pengaturan email', true);
      await loadEmailSettings();
    }
  } catch (err) {
    showToast('Terjadi kesalahan jaringan: ' + err.message, true);
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalText;
  }
}

// Uji coba koneksi / kirim email tes
async function handleTestEmailConnection() {
  const btn = document.getElementById('btnTestEmail');
  const originalText = btn.innerHTML;

  const user = document.getElementById('smtpUser').value.trim();
  const pass = document.getElementById('smtpPass').value.trim();

  if (!user) {
    showToast('Silakan isi email pengirim terlebih dahulu', true);
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1"></i> Menghubungkan...';

  const config = {
    smtp_user: user,
    smtp_pass: pass || (emailConfigCache?.has_pass ? undefined : ''),
    smtp_from_name: document.getElementById('smtpFromName').value.trim() || 'MOM System',
    smtp_host: document.getElementById('smtpHost').value.trim() || 'smtp.gmail.com',
    smtp_port: parseInt(document.getElementById('smtpPort').value, 10) || 465,
    smtp_secure: (document.getElementById('smtpPort').value === '465') ? 'true' : 'false'
  };

  try {
    const res = await fetch('/api/email/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipient: user,
        config
      })
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();

    if (data.success) {
      showToast('✅ ' + data.message);
      await loadEmailSettings();
    } else {
      showToast('❌ ' + data.message, true);
    }
  } catch (err) {
    showToast('Gagal menghubungi server: ' + err.message, true);
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalText;
  }
}

// ================= BAGIKAN UNDANGAN RAPAT KE WHATSAPP & TELEGRAM =================
function buildMeetingShareMessage(m) {
  const title = m.title || 'Rapat Koordinasi';
  const cat = m.category || 'Umum';
  const date = m.meeting_date || '-';
  const time = `${m.start_time || '-'} - ${m.end_time || '-'} WIB`;
  const loc = m.location_detail || 'Menyesuaikan';
  const agenda = (m.agenda || '').trim();

  let text = `📌 *UNDANGAN RAPAT - PT NEXWAVE*\n\n`;
  text += `*Topik:* ${title}\n`;
  text += `*Kategori:* ${cat}\n`;
  text += `*Tanggal:* ${date}\n`;
  text += `*Waktu:* ${time}\n`;
  text += `*Lokasi / Link:* ${loc}\n`;
  if (agenda) {
    text += `\n*Agenda:*\n${agenda}\n`;
  }
  text += `\nMohon kehadirannya tepat waktu. Terima kasih.`;
  return text;
}

function shareMeetingToWhatsApp(meetingId) {
  const m = (allMeetings || []).find(item => item.id === meetingId);
  if (!m) {
    showToast('Data rapat tidak ditemukan.', true);
    return;
  }
  const msg = buildMeetingShareMessage(m);
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
}

function shareMeetingToTelegram(meetingId) {
  const m = (allMeetings || []).find(item => item.id === meetingId);
  if (!m) {
    showToast('Data rapat tidak ditemukan.', true);
    return;
  }
  const msg = buildMeetingShareMessage(m);
  const urlParam = (m.location_detail && m.location_detail.startsWith('http')) ? m.location_detail : window.location.origin;
  window.open(`https://t.me/share/url?url=${encodeURIComponent(urlParam)}&text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
}

function shareDraftMeetingTo(channel) {
  const title = document.getElementById('meetTitle')?.value.trim();
  if (!title) {
    showToast('Isi Judul / Topik Rapat terlebih dahulu sebelum membagikan.', true);
    return;
  }
  const draft = {
    title,
    category: document.getElementById('meetCategory')?.value || 'Koordinasi',
    meeting_date: document.getElementById('meetDate')?.value || '-',
    start_time: document.getElementById('meetStartTime')?.value || '-',
    end_time: document.getElementById('meetEndTime')?.value || '-',
    location_detail: document.getElementById('meetLocationDetail')?.value.trim() || '-',
    agenda: document.getElementById('meetAgenda')?.value.trim() || ''
  };
  const msg = buildMeetingShareMessage(draft);
  if (channel === 'whatsapp') {
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  } else {
    const urlParam = draft.location_detail.startsWith('http') ? draft.location_detail : window.location.origin;
    window.open(`https://t.me/share/url?url=${encodeURIComponent(urlParam)}&text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  }
}

// Kirim Undangan Rapat ke Email Peserta (Manual Trigger dari Tabel)
async function handleSendMeetingInvitation(meetingId) {
  const confirmSend = confirm('Kirimkan email undangan resmi jadwal rapat ini ke seluruh peserta yang terdaftar?');
  if (!confirmSend) return;

  try {
    showToast('Sedang mengirim email undangan ke seluruh peserta...');

    const res = await fetch(`/api/meetings/${meetingId}/send-invitation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();

    if (data.success) {
      showToast(`🎉 ${data.message}`);
    } else if (data.configured === false) {
      showToast('Pengaturan email belum aktif. Membuka formulir pengaturan...', true);
      openEmailConfigModal();
    } else {
      showToast(data.message || 'Gagal mengirim email undangan', true);
    }
  } catch (err) {
    showToast('Terjadi kesalahan: ' + err.message, true);
  }
}

// ================= PENGIRIMAN RANGKUMAN & NOTULENSI KE EMAIL =================

// Kirim Rangkuman / Notulensi Rapat ke Seluruh Peserta
async function handleSendMeetingSummary(meetingId) {
  if (!meetingId) {
    showToast('Pilih rapat terlebih dahulu.', true);
    return;
  }

  const confirmSend = confirm('Kirimkan rangkuman hasil rapat (notulensi & butir keputusan) ke email seluruh peserta?');
  if (!confirmSend) return;

  try {
    showToast('Sedang mengirim rangkuman rapat ke email peserta...');

    const res = await fetch(`/api/meetings/${meetingId}/send-summary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.status === 503 || !contentType.includes('application/json')) {
      showToast('Server sedang bangun dari mode hemat, silakan tunggu beberapa detik lalu klik lagi.', true);
      return;
    }
    const data = await res.json();

    if (data.success) {
      showToast(`🎉 ${data.message}`);
    } else if (data.configured === false) {
      showToast('Koneksi email belum diatur. Membuka pengaturan email...', true);
      openEmailConfigModal();
    } else {
      showToast(data.message || 'Gagal mengirim rangkuman email', true);
    }
  } catch (err) {
    showToast('Terjadi gangguan: ' + err.message, true);
  }
}

// Kirim dari Ruang Notulensi (Saat Rapat / Setelah Dicatat)
async function handleSendMeetingSummaryFromLive() {
  if (!activeMeeting || !activeMeeting.id) {
    showToast('Pilih rapat terlebih dahulu.', true);
    return;
  }

  // Simpan catatan terkini terlebih dahulu
  await saveMeetingNotes(false);
  await handleSendMeetingSummary(activeMeeting.id);
}

// Kirim dari Studio Transkripsi Audio
async function handleSendMeetingSummaryFromStudio() {
  if (!studioActiveMeeting || !studioActiveMeeting.id) {
    showToast('Pilih rapat terkait terlebih dahulu di Studio Transkripsi.', true);
    return;
  }

  // Terapkan rangkuman ke rapat terlebih dahulu jika ada
  const summaryNotes = document.getElementById('studioSummaryNotes')?.value;
  const summaryDecisions = document.getElementById('studioSummaryDecisions')?.value;
  if (summaryNotes || summaryDecisions) {
    await applyStudioNotesToMeeting();
  }

  await handleSendMeetingSummary(studioActiveMeeting.id);
}

// Buka Draft di Web Gmail Langsung (Opsi Instan Tanpa Password)
async function openDraftInGmailWeb(meetingId) {
  try {
    const res = await fetch(`/api/meetings/${meetingId}`);
    const meeting = await res.json();
    if (!meeting) return;

    const emails = (meeting.attendees || []).map(a => a.email).filter(e => e && e.includes('@')).join(',');
    const subject = encodeURIComponent(`[Notulensi & Keputusan] ${meeting.title}`);
    const bodyText = encodeURIComponent(
      `Yth. Bapak/Ibu Peserta Rapat,\n\n` +
      `Berikut kami sampaikan rangkuman jalannya rapat:\n\n` +
      `Topik: ${meeting.title}\n` +
      `Tanggal: ${meeting.meeting_date} (${meeting.start_time} - ${meeting.end_time} WIB)\n\n` +
      `Ringkasan Pembahasan:\n${meeting.notes || '-'}\n\n` +
      `Keputusan Rapat:\n${meeting.decisions || '-'}\n\n` +
      `Terima kasih.\nNotulensi Rapat (MOM)`
    );

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(emails)}&su=${subject}&body=${bodyText}`;
    window.open(gmailUrl, '_blank');
  } catch (e) {
    console.error('Error opening Gmail draft:', e);
  }
}

// ================= PWA INSTALLATION & SERVICE WORKER =================
let deferredPwaPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPwaPrompt = e;
  const banner = document.getElementById('pwaInstallBanner');
  if (banner) {
    banner.classList.remove('hidden');
  }
});

function installPwaApp() {
  if (deferredPwaPrompt) {
    deferredPwaPrompt.prompt();
    deferredPwaPrompt.userChoice.then((choiceResult) => {
      deferredPwaPrompt = null;
      dismissPwaBanner();
    });
  } else {
    showToast('Buka menu browser Anda lalu pilih "Tambahkan ke Layar Utama" / "Install App"');
  }
}

function dismissPwaBanner() {
  const banner = document.getElementById('pwaInstallBanner');
  if (banner) {
    banner.classList.add('hidden');
  }
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.log('SW register note:', err);
    });
  });
}
