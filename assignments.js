// assignments.js — Assignment Management Logic

let assignFilter = 'all';

document.addEventListener('DOMContentLoaded', () => {
  requireAuth();
  initSidebar('assignments');
  renderAssignments();
});

function renderAssignments() {
  let assignments = getData('assignments');
  const search = (document.getElementById('searchInput')?.value || '').toLowerCase();

  // Auto-mark overdue
  assignments = assignments.map(a => {
    if (a.status === 'pending' && a.dueDate && isOverdue(a.dueDate)) {
      return { ...a, status: 'overdue' };
    }
    return a;
  });

  // Filter
  let filtered = assignFilter === 'all' ? assignments : assignments.filter(a => a.status === assignFilter);

  // Search
  if (search) {
    filtered = filtered.filter(a =>
      (a.title || '').toLowerCase().includes(search) ||
      (a.subject || '').toLowerCase().includes(search)
    );
  }

  const tbody = document.getElementById('assignTbody');
  const empty = document.getElementById('assignEmpty');

  if (!filtered.length) {
    tbody.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';

  tbody.innerHTML = filtered.map(a => {
    const over = a.status === 'overdue';
    const marks = (a.marksObtained && a.maxMarks)
      ? `<div class="score-display"><span class="score-obtained">${a.marksObtained}</span><span class="score-separator">/</span><span class="score-max">${a.maxMarks}</span></div>`
      : '<span style="color:var(--text-muted)">—</span>';
    return `
    <tr>
      <td>
        <div style="font-weight:600">${escHtml(a.title)}</div>
        ${a.description ? `<div style="font-size:11px;color:var(--text-muted);margin-top:2px;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(a.description)}</div>` : ''}
      </td>
      <td><span class="subject-tag">${escHtml(a.subject)}</span></td>
      <td style="${over ? 'color:#ef4444;font-weight:600' : ''}">
        ${formatDate(a.dueDate)}
        ${a.dueDate ? `<div style="font-size:11px;color:${over ? '#ef4444' : 'var(--text-muted)'}">${relativeDate(a.dueDate)}</div>` : ''}
      </td>
      <td>${statusBadge(a.status)}</td>
      <td>${marks}</td>
      <td>
        <div class="table-actions" style="justify-content:flex-end">
          <button class="action-btn" onclick="editAssignment('${a.id}')" title="Edit">✏️</button>
          <button class="action-btn danger" onclick="deleteAssignment('${a.id}')" title="Delete">🗑️</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function filterAssign(status, btn) {
  assignFilter = status;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderAssignments();
}

function openAddModal() {
  clearAssignForm();
  document.getElementById('assignModalTitle').textContent = 'New Assignment';
  openModal('assignModal');
}

function saveAssignment() {
  const id = document.getElementById('editAssignId').value;
  const title   = document.getElementById('assignTitle').value.trim();
  const subject = document.getElementById('assignSubject').value.trim();
  if (!title) { showToast('Please enter a title.', 'warning'); return; }
  if (!subject) { showToast('Please enter a subject.', 'warning'); return; }

  const a = {
    id: id || genId(),
    title,
    subject,
    status: document.getElementById('assignStatus').value,
    dueDate: document.getElementById('assignDue').value,
    submittedOn: document.getElementById('assignSubmitted').value,
    marksObtained: document.getElementById('assignMarksObtained').value,
    maxMarks: document.getElementById('assignMaxMarks').value,
    description: document.getElementById('assignDesc').value.trim(),
    created: id ? (getData('assignments').find(x => x.id === id)?.created || new Date().toISOString()) : new Date().toISOString(),
  };

  let list = getData('assignments');
  if (id) { list = list.map(x => x.id === id ? a : x); showToast('Assignment updated!', 'success'); }
  else { list.push(a); showToast('Assignment added!', 'success'); }

  saveData('assignments', list);
  closeModal('assignModal');
  clearAssignForm();
  renderAssignments();
}

function editAssignment(id) {
  const a = getData('assignments').find(x => x.id === id);
  if (!a) return;
  document.getElementById('editAssignId').value = id;
  document.getElementById('assignTitle').value = a.title;
  document.getElementById('assignSubject').value = a.subject;
  document.getElementById('assignStatus').value = a.status === 'overdue' ? 'pending' : a.status;
  document.getElementById('assignDue').value = a.dueDate || '';
  document.getElementById('assignSubmitted').value = a.submittedOn || '';
  document.getElementById('assignMarksObtained').value = a.marksObtained || '';
  document.getElementById('assignMaxMarks').value = a.maxMarks || '';
  document.getElementById('assignDesc').value = a.description || '';
  document.getElementById('assignModalTitle').textContent = 'Edit Assignment';
  openModal('assignModal');
}

function deleteAssignment(id) {
  if (!confirmDelete('Delete this assignment?')) return;
  saveData('assignments', getData('assignments').filter(x => x.id !== id));
  showToast('Assignment deleted.', 'info');
  renderAssignments();
}

function clearAssignForm() {
  ['editAssignId','assignTitle','assignSubject','assignDue','assignSubmitted','assignMarksObtained','assignMaxMarks','assignDesc'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('assignStatus').value = 'pending';
}
