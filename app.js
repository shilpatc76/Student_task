/* ============================================
   STUDENT MANAGEMENT SYSTEM — Shared App Logic
   app.js: localStorage helpers, sidebar, toasts
   ============================================ */

// === Auth / Student Helpers ===
function getStudent() {
  try { return JSON.parse(localStorage.getItem('sms_student')) || null; }
  catch { return null; }
}

function saveStudent(data) {
  localStorage.setItem('sms_student', JSON.stringify(data));
}

function logout() {
  // Keep data, just clear session
  localStorage.removeItem('sms_student');
  window.location.href = 'index.html';
}

function requireAuth() {
  if (!getStudent()) window.location.href = 'index.html';
}

// === Generic Data Store ===
function getData(key) {
  try { return JSON.parse(localStorage.getItem('sms_' + key)) || []; }
  catch { return []; }
}

function saveData(key, data) {
  localStorage.setItem('sms_' + key, JSON.stringify(data));
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

// === Sidebar Injection ===
function initSidebar(activePage) {
  const student = getStudent();
  const navItems = [
    { id: 'dashboard',    icon: '⊞', label: 'Dashboard',    href: 'dashboard.html' },
    { id: 'projects',     icon: '📁', label: 'Projects',     href: 'projects.html' },
    { id: 'assignments',  icon: '📝', label: 'Assignments',  href: 'assignments.html' },
    { id: 'seminars',     icon: '🎤', label: 'Seminars',     href: 'seminars.html' },
    { id: 'lab-exams',    icon: '🧪', label: 'Lab Exams',    href: 'lab-exams.html' },
    { id: 'lab-records',  icon: '📋', label: 'Lab Records',  href: 'lab-records.html' },
  ];

  // Count pending items for badge
  const pendingAssignments = getData('assignments').filter(a => a.status === 'pending' || a.status === 'overdue').length;
  const pendingLab = getData('lab-records').filter(r => r.status === 'pending').length;

  const sidebarEl = document.getElementById('sidebar');
  if (!sidebarEl) return;

  sidebarEl.innerHTML = `
    <div class="sidebar-brand">
      <div class="brand-icon">S</div>
      <span class="brand-text">StudyPath</span>
    </div>
    ${student ? `
    <div class="sidebar-student">
      <div class="student-name">${escHtml(student.name)}</div>
      <div class="student-id">ID: ${escHtml(student.studentId)} · ${escHtml(student.semester)}</div>
    </div>` : ''}
    <nav class="sidebar-nav">
      ${navItems.map(item => {
        const isActive = item.id === activePage;
        let badge = '';
        if (item.id === 'assignments' && pendingAssignments > 0) badge = `<span class="nav-badge">${pendingAssignments}</span>`;
        if (item.id === 'lab-records' && pendingLab > 0) badge = `<span class="nav-badge">${pendingLab}</span>`;
        return `<a href="${item.href}" class="nav-item${isActive ? ' active' : ''}" id="nav-${item.id}">
          <span class="nav-icon">${item.icon}</span>
          <span class="nav-label">${item.label}</span>
          ${badge}
        </a>`;
      }).join('')}
    </nav>
    <div class="sidebar-footer">
      <a href="index.html" class="nav-item logout-btn" onclick="logout(); return false;">
        <span class="nav-icon">🚪</span>
        <span class="nav-label">Log Out</span>
      </a>
    </div>
  `;
}

// === Toast Notifications ===
function showToast(message, type = 'info', duration = 3000) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type] || icons.info}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(30px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// === Modal Helpers ===
function openModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.add('open'); document.body.style.overflow = 'hidden'; }
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.remove('open'); document.body.style.overflow = ''; }
}

// Close modal when clicking overlay
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('modal-overlay')) {
    const id = e.target.id;
    if (id) closeModal(id);
  }
});

// === Escape HTML ===
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// === Date Helpers ===
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function isOverdue(dateStr) {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date() && new Date(dateStr).toDateString() !== new Date().toDateString();
}

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function relativeDate(dateStr) {
  const days = daysUntil(dateStr);
  if (days === null) return '';
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
}

// === Status Badge HTML ===
function statusBadge(status) {
  const map = {
    'pending':   ['badge-pending',   'Pending'],
    'submitted': ['badge-submitted', 'Submitted'],
    'completed': ['badge-completed', 'Completed'],
    'overdue':   ['badge-overdue',   'Overdue'],
    'inprogress':['badge-inprogress','In Progress'],
    'planning':  ['badge-planning',  'Planning'],
    'graded':    ['badge-graded',    'Graded'],
    'returned':  ['badge-returned',  'Returned'],
    'accepted':  ['badge-accepted',  'Accepted'],
    'upcoming':  ['badge-upcoming',  'Upcoming'],
    'results-pending': ['badge-planning', 'Results Pending'],
  };
  const [cls, label] = map[status] || ['badge-pending', status];
  return `<span class="badge ${cls}">${label}</span>`;
}

// === Confirm Delete Helper ===
function confirmDelete(message) {
  return confirm(message || 'Are you sure you want to delete this item?');
}
