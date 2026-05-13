// projects.js — Project Management Logic

let currentFilter = 'all';

document.addEventListener('DOMContentLoaded', () => {
  requireAuth();
  initSidebar('projects');
  renderProjects();
});

function renderProjects() {
  const projects = getData('projects');
  const filtered = currentFilter === 'all' ? projects : projects.filter(p => p.status === currentFilter);
  const grid = document.getElementById('projectsGrid');

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <div class="empty-icon">📁</div>
      <div class="empty-title">No projects found</div>
      <div class="empty-desc">Click "New Project" to add your first project.</div>
    </div>`;
    return;
  }

  grid.innerHTML = filtered.map(p => {
    const progress = Math.min(parseInt(p.progress) || 0, 100);
    const over = isOverdue(p.deadline) && p.status !== 'completed';
    const daysLeft = p.deadline ? relativeDate(p.deadline) : '';
    return `
    <div class="item-card" id="proj-${p.id}">
      <div class="item-card-top">
        <div>
          <div class="item-card-title">${escHtml(p.title)}</div>
          ${p.subject ? `<div style="font-size:12px;color:var(--text-secondary);margin-top:3px;">${escHtml(p.subject)}</div>` : ''}
        </div>
        ${statusBadge(p.status)}
      </div>
      ${p.description ? `<div style="font-size:13px;color:var(--text-secondary);line-height:1.5;margin-bottom:12px;">${escHtml(p.description)}</div>` : ''}
      <div class="item-card-meta">
        ${p.deadline ? `<div class="item-meta-tag"><span>📅</span><span style="${over ? 'color:#ef4444' : ''}">${formatDate(p.deadline)}${daysLeft ? ' · ' + daysLeft : ''}</span></div>` : ''}
        ${p.guide ? `<div class="item-meta-tag"><span>👤</span><span>${escHtml(p.guide)}</span></div>` : ''}
        ${p.team ? `<div class="item-meta-tag"><span>👥</span><span>${escHtml(p.team)}</span></div>` : ''}
      </div>
      <div>
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px;">
          <span style="color:var(--text-secondary)">Progress</span>
          <span style="font-weight:600">${progress}%</span>
        </div>
        <div class="progress-bar-wrap">
          <div class="progress-bar-fill ${p.status === 'completed' ? 'teal' : p.status === 'inprogress' ? 'purple' : ''}" style="width:${progress}%"></div>
        </div>
      </div>
      <div class="item-card-footer">
        <span style="font-size:11px;color:var(--text-muted)">Added ${formatDate(p.created)}</span>
        <div class="item-actions">
          <button class="action-btn" onclick="editProject('${p.id}')" title="Edit">✏️</button>
          <button class="action-btn danger" onclick="deleteProject('${p.id}')" title="Delete">🗑️</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function filterProjects(status, btn) {
  currentFilter = status;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderProjects();
}

function saveProject() {
  const id = document.getElementById('editProjectId').value;
  const title = document.getElementById('projTitle').value.trim();
  if (!title) { showToast('Please enter a project title.', 'warning'); return; }

  const project = {
    id: id || genId(),
    title,
    description: document.getElementById('projDesc').value.trim(),
    subject: document.getElementById('projSubject').value.trim(),
    status: document.getElementById('projStatus').value,
    deadline: document.getElementById('projDeadline').value,
    progress: document.getElementById('projProgress').value || '0',
    team: document.getElementById('projTeam').value.trim(),
    guide: document.getElementById('projGuide').value.trim(),
    created: id ? (getData('projects').find(p => p.id === id)?.created || new Date().toISOString()) : new Date().toISOString(),
    updated: new Date().toISOString()
  };

  let projects = getData('projects');
  if (id) {
    projects = projects.map(p => p.id === id ? project : p);
    showToast('Project updated!', 'success');
  } else {
    projects.push(project);
    showToast('Project added!', 'success');
  }

  saveData('projects', projects);
  closeModal('projectModal');
  clearProjectForm();
  renderProjects();
}

function editProject(id) {
  const p = getData('projects').find(p => p.id === id);
  if (!p) return;
  document.getElementById('editProjectId').value = id;
  document.getElementById('projTitle').value = p.title;
  document.getElementById('projDesc').value = p.description || '';
  document.getElementById('projSubject').value = p.subject || '';
  document.getElementById('projStatus').value = p.status;
  document.getElementById('projDeadline').value = p.deadline || '';
  document.getElementById('projProgress').value = p.progress || '0';
  document.getElementById('projTeam').value = p.team || '';
  document.getElementById('projGuide').value = p.guide || '';
  document.getElementById('projectModalTitle').textContent = 'Edit Project';
  openModal('projectModal');
}

function deleteProject(id) {
  if (!confirmDelete('Delete this project?')) return;
  saveData('projects', getData('projects').filter(p => p.id !== id));
  showToast('Project deleted.', 'info');
  renderProjects();
}

function clearProjectForm() {
  ['editProjectId','projTitle','projDesc','projSubject','projDeadline','projProgress','projTeam','projGuide'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('projStatus').value = 'planning';
  document.getElementById('projectModalTitle').textContent = 'New Project';
}

document.getElementById('projectModal').addEventListener('click', function(e) {
  if (e.target === this) { closeModal('projectModal'); clearProjectForm(); }
});
document.querySelector('#projectModal .modal-close').addEventListener('click', clearProjectForm);
