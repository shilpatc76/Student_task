// lab-exams.js — Lab Exam Management

let examFilter = 'all';

document.addEventListener('DOMContentLoaded', () => {
  requireAuth();
  initSidebar('lab-exams');
  renderExamStats();
  renderExams();
});

function renderExamStats() {
  const exams = getData('lab-exams');
  const graded = exams.filter(e => e.marksObtained && e.maxMarks);
  const totalObt = graded.reduce((s, e) => s + parseFloat(e.marksObtained || 0), 0);
  const totalMax = graded.reduce((s, e) => s + parseFloat(e.maxMarks || 0), 0);
  const avg = graded.length ? ((totalObt / totalMax) * 100).toFixed(1) : 0;

  const stats = [
    { icon: '🧪', value: exams.length, label: 'Total Exams', cls: 'blue' },
    { icon: '📅', value: exams.filter(e => e.status === 'upcoming').length, label: 'Upcoming', cls: 'purple' },
    { icon: '✅', value: exams.filter(e => e.status === 'completed').length, label: 'Completed', cls: 'teal' },
    { icon: '📊', value: avg + '%', label: 'Avg Score', cls: 'orange' },
  ];

  document.getElementById('examStats').innerHTML = stats.map(s => `
    <div class="stat-card ${s.cls}">
      <span class="stat-icon">${s.icon}</span>
      <div class="stat-value">${s.value}</div>
      <div class="stat-label">${s.label}</div>
    </div>
  `).join('');
}

function renderExams() {
  const exams = getData('lab-exams');
  const filtered = examFilter === 'all' ? exams : exams.filter(e => e.status === examFilter);
  const grid = document.getElementById('examsGrid');

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <div class="empty-icon">🧪</div>
      <div class="empty-title">No lab exams found</div>
      <div class="empty-desc">Click "New Lab Exam" to add one.</div>
    </div>`;
    return;
  }

  grid.innerHTML = filtered.map(e => {
    const hasMks = e.marksObtained && e.maxMarks;
    const pct = hasMks ? Math.round((parseFloat(e.marksObtained) / parseFloat(e.maxMarks)) * 100) : 0;
    const scoreColor = pct >= 80 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#ef4444';
    return `
    <div class="item-card">
      <div class="item-card-top">
        <div>
          <div class="item-card-title">${escHtml(e.topic)}</div>
          <div style="font-size:12px;color:var(--text-secondary);margin-top:3px;">${escHtml(e.subject)}</div>
        </div>
        ${statusBadge(e.status)}
      </div>
      <div class="item-card-meta">
        ${e.date ? `<div class="item-meta-tag"><span>📅</span><span>${formatDate(e.date)}${e.status === 'upcoming' ? ' · ' + relativeDate(e.date) : ''}</span></div>` : ''}
        ${e.vivaScore ? `<div class="item-meta-tag"><span>💬</span><span>Viva: ${escHtml(e.vivaScore)}</span></div>` : ''}
      </div>
      ${hasMks ? `
      <div style="margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <div class="score-display">
            <span class="score-obtained">${e.marksObtained}</span>
            <span class="score-separator">/</span>
            <span class="score-max">${e.maxMarks}</span>
          </div>
          <span style="font-size:13px;font-weight:700;color:${scoreColor}">${pct}%</span>
        </div>
        <div class="progress-bar-wrap">
          <div class="progress-bar-fill" style="width:${pct}%;background:${scoreColor}"></div>
        </div>
      </div>` : ''}
      ${e.notes ? `<div style="font-size:12px;color:var(--text-secondary);background:rgba(255,255,255,0.03);border-radius:8px;padding:10px;border:1px solid var(--glass-border)">${escHtml(e.notes)}</div>` : ''}
      <div class="item-card-footer">
        <span style="font-size:11px;color:var(--text-muted)">Added ${formatDate(e.created)}</span>
        <div class="item-actions">
          <button class="action-btn" onclick="editExam('${e.id}')" title="Edit">✏️</button>
          <button class="action-btn danger" onclick="deleteExam('${e.id}')" title="Delete">🗑️</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function filterExams(status, btn) {
  examFilter = status;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderExams();
}

function openAddExam() {
  clearExamForm();
  document.getElementById('examModalTitle').textContent = 'New Lab Exam';
  openModal('examModal');
}

function saveExam() {
  const id = document.getElementById('editExamId').value;
  const subject = document.getElementById('examSubject').value.trim();
  const topic = document.getElementById('examTopic').value.trim();
  if (!subject || !topic) { showToast('Please enter subject and topic.', 'warning'); return; }

  const e = {
    id: id || genId(),
    subject, topic,
    date: document.getElementById('examDate').value,
    status: document.getElementById('examStatus').value,
    marksObtained: document.getElementById('examMarksObtained').value,
    maxMarks: document.getElementById('examMaxMarks').value,
    vivaScore: document.getElementById('examViva').value.trim(),
    notes: document.getElementById('examNotes').value.trim(),
    created: id ? (getData('lab-exams').find(x => x.id === id)?.created || new Date().toISOString()) : new Date().toISOString(),
  };

  let list = getData('lab-exams');
  if (id) { list = list.map(x => x.id === id ? e : x); showToast('Exam updated!', 'success'); }
  else { list.push(e); showToast('Exam added!', 'success'); }
  saveData('lab-exams', list);
  closeModal('examModal');
  clearExamForm();
  renderExamStats();
  renderExams();
}

function editExam(id) {
  const e = getData('lab-exams').find(x => x.id === id);
  if (!e) return;
  document.getElementById('editExamId').value = id;
  document.getElementById('examSubject').value = e.subject;
  document.getElementById('examTopic').value = e.topic;
  document.getElementById('examDate').value = e.date || '';
  document.getElementById('examStatus').value = e.status;
  document.getElementById('examMarksObtained').value = e.marksObtained || '';
  document.getElementById('examMaxMarks').value = e.maxMarks || '';
  document.getElementById('examViva').value = e.vivaScore || '';
  document.getElementById('examNotes').value = e.notes || '';
  document.getElementById('examModalTitle').textContent = 'Edit Lab Exam';
  openModal('examModal');
}

function deleteExam(id) {
  if (!confirmDelete('Delete this exam?')) return;
  saveData('lab-exams', getData('lab-exams').filter(x => x.id !== id));
  showToast('Exam deleted.', 'info');
  renderExamStats();
  renderExams();
}

function clearExamForm() {
  ['editExamId','examSubject','examTopic','examDate','examMarksObtained','examMaxMarks','examViva','examNotes'].forEach(i => { document.getElementById(i).value = ''; });
  document.getElementById('examStatus').value = 'upcoming';
}
