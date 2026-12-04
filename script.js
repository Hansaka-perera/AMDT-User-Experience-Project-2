(() => {
  'use strict';

  const STORAGE_KEY = 'campusconnect.requests.v1';
  const USERS = {
    student: { email: 'student@campusconnect.demo', password: 'student123', name: 'Student account', initials: 'ST' },
    admin: { email: 'admin@campusconnect.demo', password: 'admin123', name: 'Campus administrator', initials: 'AD' }
  };
  const pageNames = {
    dashboard: 'Overview', report: 'Report an issue', requests: 'My requests',
    detail: 'Request details', help: 'Help & contact',
    'admin-dashboard': 'Overview', 'admin-requests': 'Manage requests'
  };
  const demoRequests = [
    { id: 'CC-DEMO-1042', title: 'Wi-Fi connection is unstable in the library', category: 'Wi-Fi & technology', location: 'Main Library, Level 2', description: 'Example report used to demonstrate the request tracking interface. The wireless connection drops frequently in the study area.', status: 'Under review', createdAt: '2026-11-26T09:20:00', isDemo: true, submittedBy: USERS.student.email },
    { id: 'CC-DEMO-1038', title: 'Light not working near Block B entrance', category: 'Facilities & maintenance', location: 'Block B, main entrance', description: 'Example report used to demonstrate a newly received request in the prototype.', status: 'Received', createdAt: '2026-11-24T14:05:00', isDemo: true, submittedBy: USERS.student.email }
  ];

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  let requests = loadRequests();
  let currentUser = null;
  let currentRole = null;
  let lastCreatedId = null;
  let toastTimer;

  function loadRequests() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return demoRequests.map(item => ({ ...item }));
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed.map(item => ({ ...item, submittedBy: item.submittedBy || USERS.student.email })) : demoRequests.map(item => ({ ...item }));
    } catch (error) {
      return demoRequests.map(item => ({ ...item }));
    }
  }

  function saveRequests() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    } catch (error) {
      showToast('Browser storage is unavailable. Changes may not be saved.');
    }
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[character]));
  }

  function dateLabel(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function statusClass(status) {
    return String(status).toLowerCase().replaceAll(' ', '-');
  }

  function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2800);
  }

  function setLoginRole(role) {
    const selectedRole = role === 'admin' ? 'admin' : 'student';
    $('#login-role').value = selectedRole;
    $('#login-form-title').textContent = selectedRole === 'admin' ? 'Administrator login' : 'Student login';
    $('#login-form-help').textContent = selectedRole === 'admin'
      ? 'Enter the administrator demo account details.'
      : 'Enter the student demo account details.';
    $$('.login-role-card').forEach(card => {
      const selected = card.dataset.roleChoice === selectedRole;
      card.classList.toggle('selected', selected);
      card.setAttribute('aria-pressed', String(selected));
    });
    $('#login-error').textContent = '';
  }

  function login(event) {
    event.preventDefault();
    const role = $('#login-role').value;
    const email = $('#login-email').value.trim().toLowerCase();
    const password = $('#login-password').value;
    const expected = USERS[role];

    if (!expected || email !== expected.email || password !== expected.password) {
      $('#login-error').textContent = 'The email or password does not match this demo account.';
      return;
    }

    currentRole = role;
    currentUser = { ...expected, role };
    $('#login-screen').hidden = true;
    $('.app-shell').classList.add('authed');
    applyRoleInterface();
    showPage(role === 'admin' ? 'admin-dashboard' : 'dashboard');
  }

  function applyRoleInterface() {
    const isAdmin = currentRole === 'admin';
    $$('[data-role-menu]').forEach(menu => {
      menu.hidden = menu.dataset.roleMenu !== currentRole;
    });
    $('#workspace-label').textContent = isAdmin ? 'ADMIN PORTAL' : 'STUDENT PORTAL';
    $('#profile-avatar').textContent = currentUser.initials;
    $('#profile-name').textContent = currentUser.name;
    $('#profile-role').textContent = isAdmin ? 'Administrator demo' : 'Student demo';
    $('#top-avatar').textContent = currentUser.initials;
    $('#topbar-role-label').textContent = isAdmin ? 'Admin portal' : 'Student portal';
    $('#breadcrumb-role').textContent = isAdmin ? 'Admin portal' : 'Student portal';
    $('.help-card').hidden = isAdmin;
  }

  function logout() {
    currentUser = null;
    currentRole = null;
    $('.app-shell').classList.remove('authed');
    $('#login-screen').hidden = false;
    $('#login-password').value = '';
    $('#login-email').value = '';
    setLoginRole('student');
  }

  function showPage(name) {
    const isAdminPage = name.startsWith('admin-');
    const isSharedPage = name === 'detail';
    if (!currentRole || (isAdminPage && currentRole !== 'admin') || (!isAdminPage && !isSharedPage && currentRole !== 'student')) {
      showToast('Please use the correct account panel.');
      return;
    }
    $$('.page').forEach(page => page.classList.remove('active'));
    const page = $('#page-' + name);
    if (!page) return;
    page.classList.add('active');
    $$('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.page === name || (name === 'detail' && link.dataset.page === 'requests')));
    $('#crumb-current').textContent = pageNames[name] || 'Overview';
    if (name === 'dashboard') renderDashboard();
    if (name === 'requests') renderRequests();
    if (name === 'admin-dashboard') renderAdminDashboard();
    if (name === 'admin-requests') renderAdminRequests();
    $('#main-content').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function studentRequests() {
    if (!currentUser) return [];
    return requests.filter(request => request.submittedBy === currentUser.email || request.isDemo && currentRole === 'student');
  }

  function requestIcon(category) {
    if (category.includes('Wi-Fi') || category.includes('technology')) return 'assets/icons/category-technology.svg';
    if (category.includes('Cleanliness')) return 'assets/icons/category-cleanliness.svg';
    if (category.includes('Safety')) return 'assets/icons/category-safety.svg';
    if (category.includes('Accessibility')) return 'assets/icons/category-accessibility.svg';
    return 'assets/icons/category-facilities.svg';
  }

  function requestMarkup(request) {
    const demoTag = request.isDemo ? '<span class="demo-tag" style="margin-left:6px">DEMO</span>' : '';
    return `<article class="request-row" tabindex="0" role="button" data-open-request="${escapeHTML(request.id)}" aria-label="Open request ${escapeHTML(request.title)}">
      <div class="request-symbol"><img class="ui-icon" src="${requestIcon(request.category)}" alt="" aria-hidden="true"></div>
      <div class="request-row-main"><div class="request-row-title">${escapeHTML(request.title)}${demoTag}</div><div class="request-row-meta">${escapeHTML(request.id)} | ${dateLabel(request.createdAt)}</div></div>
      <span class="status-pill ${statusClass(request.status)}">${escapeHTML(request.status)}</span>
    </article>`;
  }

  function updateStudentStats() {
    const mine = studentRequests();
    $('#stat-total').textContent = mine.length;
    $('#stat-review').textContent = mine.filter(request => ['Under review', 'In progress'].includes(request.status)).length;
    $('#stat-resolved').textContent = mine.filter(request => request.status === 'Resolved').length;
    $('#nav-count').textContent = mine.length;
  }

  function renderDashboard() {
    const mine = studentRequests();
    updateStudentStats();
    const recent = [...mine].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4);
    $('#recent-list').innerHTML = recent.length
      ? recent.map(requestMarkup).join('')
      : `<div class="empty-state"><div class="empty-icon"><img class="ui-icon" src="assets/icons/empty.svg" alt="" aria-hidden="true"></div><h3>No requests yet</h3><p>Your submitted requests will appear here.</p><button class="btn btn-primary" data-page="report">Create your first report</button></div>`;
  }

  function renderRequests() {
    const mine = studentRequests();
    updateStudentStats();
    const term = ($('#request-search').value || '').trim().toLowerCase();
    const filter = $('#status-filter').value;
    const filtered = [...mine].filter(request =>
      (filter === 'all' || request.status === filter) &&
      [request.title, request.category, request.location, request.id].some(value => String(value).toLowerCase().includes(term))
    ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    $('#all-requests').innerHTML = filtered.length
      ? filtered.map(requestMarkup).join('')
      : `<div class="empty-state"><div class="empty-icon"><img class="ui-icon" src="assets/icons/search.svg" alt="" aria-hidden="true"></div><h3>No matching requests</h3><p>Try another search or status filter.</p><button class="btn btn-secondary" id="clear-filters">Clear filters</button></div>`;
  }

  function openRequest(id) {
    const request = requests.find(item => item.id === id);
    if (!request) { showToast('That request could not be found.'); return; }
    if (currentRole === 'student' && request.submittedBy !== currentUser.email && !request.isDemo) {
      showToast('You can only view your own requests.');
      return;
    }
    $('#detail-issue-title').textContent = request.title;
    $('#detail-reference').textContent = request.id;
    $('#detail-status').textContent = request.status;
    $('#detail-status').className = 'status-pill ' + statusClass(request.status);
    $('#detail-category').textContent = request.category;
    $('#detail-location').textContent = request.location;
    $('#detail-date').textContent = dateLabel(request.createdAt);
    $('#detail-description').textContent = request.description;
    $('#timeline-received').textContent = dateLabel(request.createdAt);
    $('#detail-ref-box').textContent = request.id;
    const backButton = $('#back-to-requests');
    const backLabel = currentRole === 'admin' ? 'Back to manage requests' : 'Back to my requests';
    backButton.innerHTML = `<img class="inline-icon" src="assets/icons/arrow-left.svg" alt="" aria-hidden="true"> ${backLabel}`;
    showPage('detail');
  }

  function nextReference() {
    const year = new Date().getFullYear();
    const existing = requests.filter(request => !request.isDemo).length + 1;
    return `CC-${year}-${String(existing).padStart(4, '0')}`;
  }

  function clearErrors() {
    $$('.field').forEach(field => field.classList.remove('invalid'));
    $$('.field-error').forEach(error => { error.textContent = ''; });
  }

  function validateForm() {
    clearErrors();
    const values = {
      category: $('#category').value.trim(),
      title: $('#title').value.trim(),
      location: $('#location').value.trim(),
      description: $('#description').value.trim()
    };
    const errors = {};
    if (!values.category) errors.category = 'Please choose an issue category.';
    if (values.title.length < 5) errors.title = 'Enter a title with at least 5 characters.';
    if (values.location.length < 2) errors.location = 'Enter a campus location.';
    if (values.description.length < 15) errors.description = 'Add a little more detail (at least 15 characters).';
    Object.entries(errors).forEach(([key, message]) => {
      $('#' + key).closest('.field').classList.add('invalid');
      $('#' + key + '-error').textContent = message;
    });
    const firstError = Object.keys(errors)[0];
    if (firstError) $('#' + firstError).focus();
    return Object.keys(errors).length === 0 ? values : null;
  }

  function resetForm() {
    $('#report-form').reset();
    clearErrors();
    $('#char-count').textContent = '0 / 500';
  }

  function renderAdminStats() {
    $('#admin-stat-total').textContent = requests.length;
    $('#admin-stat-open').textContent = requests.filter(request => request.status !== 'Resolved').length;
    $('#admin-stat-resolved').textContent = requests.filter(request => request.status === 'Resolved').length;
    $('#admin-nav-count').textContent = requests.length;
  }

  function adminRecentMarkup(request) {
    return `<article class="admin-recent-row">
      <div class="admin-recent-copy"><strong>${escapeHTML(request.title)}</strong><small>${escapeHTML(request.id)} | ${escapeHTML(request.location)}</small></div>
      <span class="status-pill ${statusClass(request.status)}">${escapeHTML(request.status)}</span>
      <button class="btn btn-secondary btn-small" type="button" data-open-request="${escapeHTML(request.id)}">View</button>
    </article>`;
  }

  function renderAdminDashboard() {
    renderAdminStats();
    const recent = [...requests].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
    $('#admin-recent-list').innerHTML = recent.length
      ? recent.map(adminRecentMarkup).join('')
      : '<div class="empty-state"><h3>No student requests yet</h3><p>New reports will appear here after a student submits one.</p></div>';
  }

  function renderAdminRequests() {
    renderAdminStats();
    const term = ($('#admin-request-search').value || '').trim().toLowerCase();
    const filter = $('#admin-status-filter').value;
    const filtered = [...requests].filter(request =>
      (filter === 'all' || request.status === filter) &&
      [request.title, request.category, request.location, request.id].some(value => String(value).toLowerCase().includes(term))
    ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (!filtered.length) {
      $('#admin-requests-list').innerHTML = '<div class="empty-state"><h3>No matching requests</h3><p>Try another search or status filter.</p></div>';
      return;
    }

    const rows = filtered.map(request => `
      <tr>
        <td data-label="Request"><strong>${escapeHTML(request.title)}</strong><small>${escapeHTML(request.id)}${request.isDemo ? ' | DEMO' : ''}</small></td>
        <td data-label="Category & location">${escapeHTML(request.category)}<small>${escapeHTML(request.location)}</small></td>
        <td data-label="Submitted">${dateLabel(request.createdAt)}</td>
        <td data-label="Current status"><span class="status-pill ${statusClass(request.status)}">${escapeHTML(request.status)}</span></td>
        <td data-label="Change status"><label class="visually-hidden" for="status-${escapeHTML(request.id)}">Update status for ${escapeHTML(request.id)}</label>
          <select class="admin-status-select" id="status-${escapeHTML(request.id)}" data-status-select="${escapeHTML(request.id)}">
            ${['Received', 'Under review', 'In progress', 'Resolved'].map(status => `<option value="${status}" ${request.status === status ? 'selected' : ''}>${status}</option>`).join('')}
          </select>
          <button class="btn btn-primary btn-small" type="button" data-save-status="${escapeHTML(request.id)}">Update</button>
          <button class="btn btn-secondary btn-small" type="button" data-open-request="${escapeHTML(request.id)}">View</button>
        </td>
      </tr>`).join('');

    $('#admin-requests-list').innerHTML = `<table class="admin-table"><thead><tr><th>Request</th><th>Category & location</th><th>Submitted</th><th>Current status</th><th>Change status</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function updateRequestStatus(id) {
    const request = requests.find(item => item.id === id);
    const select = $(`[data-status-select="${CSS.escape(id)}"]`);
    if (!request || !select) return;
    request.status = select.value;
    request.updatedAt = new Date().toISOString();
    saveRequests();
    renderAdminRequests();
    renderAdminDashboard();
    showToast('Request status updated. The student can now see the change.');
  }

  // Login and role selection
  $$('.login-role-card').forEach(card => card.addEventListener('click', () => setLoginRole(card.dataset.roleChoice)));
  $('#login-form').addEventListener('submit', login);
  $$('[data-logout]').forEach(button => button.addEventListener('click', logout));

  // Shared navigation
  document.addEventListener('click', event => {
    const pageButton = event.target.closest('[data-page]');
    if (pageButton) { event.preventDefault(); showPage(pageButton.dataset.page); return; }
    const requestRow = event.target.closest('[data-open-request]');
    if (requestRow) { openRequest(requestRow.dataset.openRequest); return; }
    const saveButton = event.target.closest('[data-save-status]');
    if (saveButton) { updateRequestStatus(saveButton.dataset.saveStatus); return; }
    if (event.target.id === 'clear-filters') {
      $('#request-search').value = '';
      $('#status-filter').value = 'all';
      renderRequests();
    }
  });

  document.addEventListener('keydown', event => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-open-request]')) {
      event.preventDefault();
      openRequest(event.target.dataset.openRequest);
    }
  });

  // Student panel interactions
  $('#notice-close').addEventListener('click', () => $('.notice-banner').remove());
  $('#request-search').addEventListener('input', renderRequests);
  $('#status-filter').addEventListener('change', renderRequests);
  $('#admin-request-search').addEventListener('input', renderAdminRequests);
  $('#admin-status-filter').addEventListener('change', renderAdminRequests);
  $('#back-to-requests').addEventListener('click', () => showPage(currentRole === 'admin' ? 'admin-requests' : 'requests'));
  $('#description').addEventListener('input', event => { $('#char-count').textContent = `${event.target.value.length} / 500`; });
  $('#report-form').addEventListener('reset', () => window.setTimeout(() => { clearErrors(); $('#char-count').textContent = '0 / 500'; }, 0));

  $('#report-form').addEventListener('submit', event => {
    event.preventDefault();
    const values = validateForm();
    if (!values) return;
    const request = {
      id: nextReference(), ...values, status: 'Received',
      createdAt: new Date().toISOString(), isDemo: false,
      submittedBy: currentUser ? currentUser.email : USERS.student.email
    };
    requests.unshift(request);
    saveRequests();
    lastCreatedId = request.id;
    $('#success-reference').textContent = request.id;
    $('#success-modal').hidden = false;
    resetForm();
    renderDashboard();
  });

  $('#modal-close').addEventListener('click', () => { $('#success-modal').hidden = true; showPage('dashboard'); });
  $('#view-created-request').addEventListener('click', () => { $('#success-modal').hidden = true; openRequest(lastCreatedId); });
  $('#success-modal').addEventListener('click', event => { if (event.target.id === 'success-modal') $('#success-modal').hidden = true; });
  $('#copy-reference').addEventListener('click', async () => {
    const reference = $('#detail-ref-box').textContent;
    try { await navigator.clipboard.writeText(reference); showToast('Reference number copied.'); }
    catch { showToast('Reference number: ' + reference); }
  });

  // Initial state: show login screen, not either dashboard.
  setLoginRole('student');
})();
