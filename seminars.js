// seminars.js — Seminar Management

let semFilter = 'all';

document.addEventListener('DOMContentLoaded', () => {
  requireAuth();
  initSidebar('seminars');
  renderSeminars();
});

function renderSeminars() {
  const seminars = getData('seminars');
  let filtered = semFilter === 'all' ? seminars : seminars.filter(s => s.status === semFilter);
  const el = document.getElementById('seminarList');

  if (!filtered.length) {
    el.innerHTML = `<div class="empty-state"><div class="empty-icon">🎤</div><div class="empty-title">No seminars found</div><div class="empty-desc">Click "New Seminar" to schedule one.</div></div>`;
    return;
  }

  const upcoming = filtered.filter(s => s.status === 'upcoming');
  const completed = filtered.filter(s => s.status === 'completed');

  let html = '';
  if (upcoming.length) {
    html += `<div class="seminar-section-label">📅 Upcoming (${upcoming.length})</div>`;
    html += `<div class="items-grid">${upcoming.map(semCard).join('')}</div>`;
  }
  if (completed.length) {
    html += `<div class="seminar-section-label" style="margin-top:${upcoming.length ? '32px' : '0'}">✅ Completed (${completed.length})</div>`;
    html += `<div class="items-grid">${completed.map(semCard).join('')}</div>`;
  }

  el.innerHTML = html;
}

function semCard(s) {
  const attendBadge = s.attendance === 'present' ? '<span class="badge badge-completed">Present</span>'
    : s.attendance === 'absent' ? '<span class="badge badge-overdue">Absent</span>'
    : s.attendance === 'presenter' ? '<span class="badge badge-planning">Presenter</span>'
    : '';

  return `
  <div class="item-card">
    <div class="item-card-top">
      <div>
        <div class="item-card-title">${escHtml(s.topic)}</div>
        ${s.subject ? `<div style="font-size:12px;color:var(--text-secondary);margin-top:3px;">${escHtml(s.subject)}</div>` : ''}
      </div>
      ${statusBadge(s.status)}
    </div>
    <div class="seminar-card-meta">
      ${s.date ? `<div class="item-meta-tag"><span>📅</span><span>${formatDate(s.date)}${s.time ? ' · ' + s.time : ''}</span></div>` : ''}
      ${s.venue ? `<div class="item-meta-tag"><span>📍</span><span>${escHtml(s.venue)}</span></div>` : ''}
      ${s.duration ? `<div class="item-meta-tag"><span>⏱️</span><span>${escHtml(s.duration)}</span></div>` : ''}
      ${s.presenter ? `<div class="item-meta-tag"><span>🎙️</span><span>${escHtml(s.presenter)}</span></div>` : ''}
    </div>
    ${s.notes ? `<div style="font-size:12px;color:var(--text-secondary);background:rgba(255,255,255,0.03);border-radius:8px;padding:10px;margin-bottom:10px;border:1px solid var(--glass-border)">${escHtml(s.notes)}</div>` : ''}
    <div class="item-card-footer">
      <div>${attendBadge}</div>
      <div class="item-actions">
        <button class="action-btn" onclick="editSeminar('${s.id}')" title="Edit">✏️</button>
        <button class="action-btn danger" onclick="deleteSeminar('${s.id}')" title="Delete">🗑️</button>
      </div>
    </div>
  </div>`;
}

function filterSeminars(status, btn) {
  semFilter = status;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderSeminars();
}

function openAddSeminar() {
  clearSeminarForm();
  document.getElementById('seminarModalTitle').textContent = 'New Seminar';
  openModal('seminarModal');
}

function saveSeminar() {
  const id = document.getElementById('editSeminarId').value;
  const topic = document.getElementById('semTopic').value.trim();
  if (!topic) { showToast('Please enter a topic.', 'warning'); return; }

  const s = {
    id: id || genId(),
    topic,
    date: document.getElementById('semDate').value,
    time: document.getElementById('semTime').value,
    venue: document.getElementById('semVenue').value.trim(),
    duration: document.getElementById('semDuration').value.trim(),
    presenter: document.getElementById('semPresenter').value.trim(),
    subject: document.getElementById('semSubject').value.trim(),
    status: document.getElementById('semStatus').value,
    attendance: document.getElementById('semAttendance').value,
    notes: document.getElementById('semNotes').value.trim(),
    created: id ? (getData('seminars').find(x => x.id === id)?.created || new Date().toISOString()) : new Date().toISOString(),
  };

  let list = getData('seminars');
  if (id) { list = list.map(x => x.id === id ? s : x); showToast('Seminar updated!', 'success'); }
  else { list.push(s); showToast('Seminar added!', 'success'); }
  saveData('seminars', list);
  closeModal('seminarModal');
  clearSeminarForm();
  renderSeminars();
}

function editSeminar(id) {
  const s = getData('seminars').find(x => x.id === id);
  if (!s) return;
  document.getElementById('editSeminarId').value = id;
  document.getElementById('semTopic').value = s.topic;
  document.getElementById('semDate').value = s.date || '';
  document.getElementById('semTime').value = s.time || '';
  document.getElementById('semVenue').value = s.venue || '';
  document.getElementById('semDuration').value = s.duration || '';
  document.getElementById('semPresenter').value = s.presenter || '';
  document.getElementById('semSubject').value = s.subject || '';
  document.getElementById('semStatus').value = s.status;
  document.getElementById('semAttendance').value = s.attendance || '';
  document.getElementById('semNotes').value = s.notes || '';
  document.getElementById('seminarModalTitle').textContent = 'Edit Seminar';
  openModal('seminarModal');
}

function deleteSeminar(id) {
  if (!confirmDelete('Delete this seminar?')) return;
  saveData('seminars', getData('seminars').filter(x => x.id !== id));
  showToast('Seminar deleted.', 'info');
  renderSeminars();
}

function clearSeminarForm() {
  ['editSeminarId','semTopic','semDate','semTime','semVenue','semDuration','semPresenter','semSubject','semNotes'].forEach(i => { document.getElementById(i).value = ''; });
  document.getElementById('semStatus').value = 'upcoming';
  document.getElementById('semAttendance').value = '';
}
