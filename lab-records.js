// lab-records.js — Lab Record Submission Management

let recFilter = 'all';

document.addEventListener('DOMContentLoaded', () => {
  requireAuth();
  initSidebar('lab-records');
  renderRecStats();
  renderRecords();
});

function renderRecStats() {
  const recs = getData('lab-records');
  const stats = [
    { icon: '📋', value: recs.length, label: 'Total Records', cls: 'blue' },
    { icon: '⏳', value: recs.filter(r => r.status === 'pending').length, label: 'Pending', cls: 'orange' },
    { icon: '✅', value: recs.filter(r => r.status === 'submitted' || r.status === 'accepted').length, label: 'Submitted', cls: 'teal' },
    { icon: '🔄', value: recs.filter(r => r.status === 'returned').length, label: 'Returned', cls: 'purple' },
  ];
  document.getElementById('recStats').innerHTML = stats.map(s => `
    <div class="stat-card ${s.cls}">
      <span class="stat-icon">${s.icon}</span>
      <div class="stat-value">${s.value}</div>
      <div class="stat-label">${s.label}</div>
    </div>
  `).join('');
}

function renderRecords() {
  let recs = getData('lab-records');
  const search = (document.getElementById('recSearch')?.value || '').toLowerCase();

  let filtered = recFilter === 'all' ? recs : recs.filter(r => r.status === recFilter);
  if (search) {
    filtered = filtered.filter(r =>
      (r.title || '').toLowerCase().includes(search) ||
      (r.subject || '').toLowerCase().includes(search) ||
      (r.expNo || '').toLowerCase().includes(search)
    );
  }

  const tbody = document.getElementById('recTbody');
  const emptyEl = document.getElementById('recEmpty');

  if (!filtered.length) {
    tbody.innerHTML = '';
    emptyEl.style.display = 'block';
    return;
  }
  emptyEl.style.display = 'none';

  tbody.innerHTML = filtered.map(r => `
    <tr>
      <td><div class="exp-number">${escHtml(r.expNo || '#')}</div></td>
      <td>
        <div style="font-weight:600">${escHtml(r.title)}</div>
        ${r.remarks ? `<div style="font-size:11px;color:var(--accent-orange);margin-top:2px;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">⚠ ${escHtml(r.remarks)}</div>` : ''}
      </td>
      <td><span class="subject-tag">${escHtml(r.subject)}</span></td>
      <td style="font-size:13px">${formatDate(r.datePerformed)}</td>
      <td style="font-size:13px;${r.status === 'pending' && isOverdue(r.dateSubmitted) ? 'color:#ef4444;font-weight:600' : ''}">
        ${formatDate(r.dateSubmitted)}
        ${r.status === 'pending' && r.dateSubmitted ? `<div style="font-size:10px">${relativeDate(r.dateSubmitted)}</div>` : ''}
      </td>
      <td>${statusBadge(r.status)}${r.marks ? `<div style="font-size:11px;color:var(--accent-teal);margin-top:4px">📊 ${escHtml(r.marks)}</div>` : ''}</td>
      <td>
        <div class="table-actions" style="justify-content:flex-end">
          <button class="action-btn" onclick="editRecord('${r.id}')" title="Edit">✏️</button>
          <button class="action-btn danger" onclick="deleteRecord('${r.id}')" title="Delete">🗑️</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function filterRecords(status, btn) {
  recFilter = status;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderRecords();
}

function openAddRecord() {
  clearRecForm();
  document.getElementById('recModalTitle').textContent = 'New Lab Record';
  openModal('recordModal');
}

function saveRecord() {
  const id = document.getElementById('editRecId').value;
  const title   = document.getElementById('recTitle').value.trim();
  const subject = document.getElementById('recSubject').value.trim();
  if (!title || !subject) { showToast('Please enter title and subject.', 'warning'); return; }

  const r = {
    id: id || genId(),
    expNo: document.getElementById('recExpNo').value.trim(),
    subject, title,
    datePerformed: document.getElementById('recDatePerformed').value,
    dateSubmitted: document.getElementById('recDateSubmitted').value,
    status: document.getElementById('recStatus').value,
    marks: document.getElementById('recMarks').value.trim(),
    remarks: document.getElementById('recRemarks').value.trim(),
    created: id ? (getData('lab-records').find(x => x.id === id)?.created || new Date().toISOString()) : new Date().toISOString(),
  };

  let list = getData('lab-records');
  if (id) { list = list.map(x => x.id === id ? r : x); showToast('Record updated!', 'success'); }
  else { list.push(r); showToast('Record added!', 'success'); }
  saveData('lab-records', list);
  closeModal('recordModal');
  clearRecForm();
  renderRecStats();
  renderRecords();
}

function editRecord(id) {
  const r = getData('lab-records').find(x => x.id === id);
  if (!r) return;
  document.getElementById('editRecId').value = id;
  document.getElementById('recExpNo').value = r.expNo || '';
  document.getElementById('recSubject').value = r.subject;
  document.getElementById('recTitle').value = r.title;
  document.getElementById('recDatePerformed').value = r.datePerformed || '';
  document.getElementById('recDateSubmitted').value = r.dateSubmitted || '';
  document.getElementById('recStatus').value = r.status;
  document.getElementById('recMarks').value = r.marks || '';
  document.getElementById('recRemarks').value = r.remarks || '';
  document.getElementById('recModalTitle').textContent = 'Edit Lab Record';
  openModal('recordModal');
}

function deleteRecord(id) {
  if (!confirmDelete('Delete this record?')) return;
  saveData('lab-records', getData('lab-records').filter(x => x.id !== id));
  showToast('Record deleted.', 'info');
  renderRecStats();
  renderRecords();
}

function clearRecForm() {
  ['editRecId','recExpNo','recSubject','recTitle','recDatePerformed','recDateSubmitted','recMarks','recRemarks'].forEach(i => { document.getElementById(i).value = ''; });
  document.getElementById('recStatus').value = 'pending';
}
