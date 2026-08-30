// ---------------- storage helpers ----------------
const STORAGE_KEY = 'jobApplications';

function getApps() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveApps(apps) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
}

// ---------------- dom refs ----------------
const addBtn = document.getElementById('addBtn');
const modalOverlay = document.getElementById('modalOverlay');
const appForm = document.getElementById('appForm');
const modalTitle = document.getElementById('modalTitle');
const cancelBtn = document.getElementById('cancelBtn');
const searchBox = document.getElementById('searchBox');
const filterStatus = document.getElementById('filterStatus');
const exportBtn = document.getElementById('exportBtn');

const columns = ['Applied', 'Interview', 'Offer', 'Rejected'];

// ---------------- open/close modal ----------------
addBtn.addEventListener('click', () => openModal());
cancelBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

function openModal(app) {
  appForm.reset();
  if (app) {
    modalTitle.textContent = 'Edit Application';
    document.getElementById('editId').value = app.id;
    document.getElementById('company').value = app.company;
    document.getElementById('role').value = app.role;
    document.getElementById('dateApplied').value = app.dateApplied;
    document.getElementById('status').value = app.status;
    document.getElementById('jobLink').value = app.jobLink || '';
    document.getElementById('followUp').value = app.followUp || '';
    document.getElementById('notes').value = app.notes || '';
  } else {
    modalTitle.textContent = 'Add Application';
    document.getElementById('editId').value = '';
    // default date applied to today, saves a click
    document.getElementById('dateApplied').value = new Date().toISOString().split('T')[0];
  }
  modalOverlay.classList.remove('hidden');
}

function closeModal() {
  modalOverlay.classList.add('hidden');
}

// ---------------- save (add or edit) ----------------
appForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const id = document.getElementById('editId').value;
  const apps = getApps();

  const data = {
    company: document.getElementById('company').value.trim(),
    role: document.getElementById('role').value.trim(),
    dateApplied: document.getElementById('dateApplied').value,
    status: document.getElementById('status').value,
    jobLink: document.getElementById('jobLink').value.trim(),
    followUp: document.getElementById('followUp').value,
    notes: document.getElementById('notes').value.trim()
  };

  if (id) {
    // editing existing
    const idx = apps.findIndex(a => a.id === id);
    if (idx > -1) apps[idx] = { ...apps[idx], ...data };
  } else {
    data.id = 'app_' + Date.now();
    apps.push(data);
  }

  saveApps(apps);
  closeModal();
  render();
});

// ---------------- delete ----------------
function deleteApp(id) {
  if (!confirm('Delete this application?')) return;
  const apps = getApps().filter(a => a.id !== id);
  saveApps(apps);
  render();
}

// ---------------- render board ----------------
function render() {
  let apps = getApps();

  // apply search + filter
  const searchTerm = searchBox.value.toLowerCase().trim();
  const statusFilter = filterStatus.value;

  if (searchTerm) {
    apps = apps.filter(a =>
      a.company.toLowerCase().includes(searchTerm) ||
      a.role.toLowerCase().includes(searchTerm)
    );
  }
  if (statusFilter !== 'all') {
    apps = apps.filter(a => a.status === statusFilter);
  }

  // clear all columns first
  columns.forEach(col => {
    document.getElementById('list' + col).innerHTML = '';
  });

  apps.forEach(app => {
    const listEl = document.getElementById('list' + app.status);
    if (!listEl) return; // just in case status is weird/corrupted

    const card = document.createElement('div');
    card.className = 'job-card';
    card.draggable = true;
    card.dataset.id = app.id;

    let followBadge = '';
    if (app.followUp) {
      const today = new Date().toISOString().split('T')[0];
      if (app.followUp <= today) {
        followBadge = `<span class="follow-badge">Follow up!</span>`;
      }
    }

    card.innerHTML = `
      <h4>${escapeHtml(app.company)}</h4>
      <p>${escapeHtml(app.role)}</p>
      <p>Applied: ${app.dateApplied}</p>
      <div class="card-footer">
        ${followBadge}
        <div class="card-actions">
          <button class="editBtn" title="Edit">✏️</button>
          <button class="delBtn" title="Delete">🗑️</button>
        </div>
      </div>
    `;

    card.querySelector('.editBtn').addEventListener('click', () => openModal(app));
    card.querySelector('.delBtn').addEventListener('click', () => deleteApp(app.id));

    card.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', app.id);
    });

    listEl.appendChild(card);
  });

  updateCounts(apps);
  updateStats();
}

// pretty basic escaping so someone typing "<script>" in company name doesn't break the page
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function updateCounts(apps) {
  columns.forEach(col => {
    const count = apps.filter(a => a.status === col).length;
    document.getElementById('count' + col).textContent = count;
  });
}

function updateStats() {
  const apps = getApps();
  const total = apps.length;
  const interviewCount = apps.filter(a => a.status === 'Interview').length;
  const offerCount = apps.filter(a => a.status === 'Offer').length;
  const responded = apps.filter(a => a.status === 'Interview' || a.status === 'Offer').length;
  const rate = total > 0 ? Math.round((responded / total) * 100) : 0;

  document.getElementById('statTotal').textContent = total;
  document.getElementById('statInterview').textContent = interviewCount;
  document.getElementById('statOffer').textContent = offerCount;
  document.getElementById('statRate').textContent = rate + '%';
}

// ---------------- drag and drop between columns ----------------
document.querySelectorAll('.card-list').forEach(list => {
  list.addEventListener('dragover', (e) => {
    e.preventDefault();
    list.classList.add('drag-over');
  });

  list.addEventListener('dragleave', () => {
    list.classList.remove('drag-over');
  });

  list.addEventListener('drop', (e) => {
    e.preventDefault();
    list.classList.remove('drag-over');

    const id = e.dataTransfer.getData('text/plain');
    const newStatus = list.parentElement.dataset.status;

    const apps = getApps();
    const app = apps.find(a => a.id === id);
    if (app) {
      app.status = newStatus;
      saveApps(apps);
      render();
    }
  });
});

// ---------------- search / filter listeners ----------------
searchBox.addEventListener('input', render);
filterStatus.addEventListener('change', render);

// ---------------- CSV export ----------------
exportBtn.addEventListener('click', () => {
  const apps = getApps();
  if (apps.length === 0) {
    alert('No applications to export yet.');
    return;
  }

  const headers = ['Company', 'Role', 'Date Applied', 'Status', 'Job Link', 'Follow Up', 'Notes'];
  const rows = apps.map(a => [a.company, a.role, a.dateApplied, a.status, a.jobLink, a.followUp, a.notes]);

  let csv = headers.join(',') + '\n';
  rows.forEach(row => {
    const escaped = row.map(field => `"${(field || '').toString().replace(/"/g, '""')}"`);
    csv += escaped.join(',') + '\n';
  });

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'job_applications.csv';
  a.click();
  URL.revokeObjectURL(url);
});

// ---------------- init ----------------
render();
