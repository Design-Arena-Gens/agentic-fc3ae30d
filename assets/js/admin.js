/* Admin portal interactions */
(function () {
  const { $, $$ } = window.$nn || { $: (s,r=document)=>r.querySelector(s), $$: (s,r=document)=>Array.from(r.querySelectorAll(s)) };

  function db() {
    if (window.NN_FIREBASE_AVAILABLE && window.NN_DB) return window.NN_DB;
    return null;
  }

  function getLocal(key, fallback=[]) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  }
  function setLocal(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

  function renderTableRows(tbody, rows, cols) {
    tbody.innerHTML = rows.map(item => {
      return `<tr>${cols.map(c => `<td>${(item[c] ?? '')}</td>`).join('')}<td class="text-end"><button class="btn btn-sm btn-outline-danger" data-delete-id="${item.id}"><i class="bi bi-trash"></i></button></td></tr>`;
    }).join('');
  }

  function genId(prefix='id') {
    return `${prefix}_${Math.random().toString(36).slice(2,9)}`;
  }

  async function loadUsers() {
    const tbody = $('#tblUsers tbody');
    if (!tbody) return;
    let items;
    if (db()) {
      const snap = await db().ref('/admin/users').get();
      items = Object.values(snap.val() || {});
    } else {
      items = getLocal('nn_admin_users');
    }
    renderTableRows(tbody, items, ['name','email','role']);
  }

  async function addUser(ev) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const user = {
      id: genId('user'),
      name: form.name.value,
      email: form.email.value,
      role: form.role.value
    };
    let items = [];
    if (db()) {
      await db().ref(`/admin/users/${user.id}`).set(user);
    } else {
      items = getLocal('nn_admin_users');
      items.push(user);
      setLocal('nn_admin_users', items);
    }
    form.reset();
    await loadUsers();
  }

  async function loadExperiments() {
    const tbody = $('#tblExperiments tbody');
    if (!tbody) return;
    let items;
    if (db()) {
      const snap = await db().ref('/admin/experiments').get();
      items = Object.values(snap.val() || {});
    } else {
      items = getLocal('nn_admin_experiments');
    }
    renderTableRows(tbody, items, ['title','lab','status']);
  }

  async function addExperiment(ev) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const exp = {
      id: genId('exp'),
      title: form.title.value,
      lab: form.lab.value,
      status: 'Pending'
    };
    if (db()) {
      await db().ref(`/admin/experiments/${exp.id}`).set(exp);
    } else {
      const items = getLocal('nn_admin_experiments');
      items.push(exp);
      setLocal('nn_admin_experiments', items);
    }
    form.reset();
    await loadExperiments();
  }

  function handleTableClicks(ev) {
    const del = ev.target.closest('[data-delete-id]');
    if (!del) return;
    const id = del.getAttribute('data-delete-id');
    const tb = ev.currentTarget.closest('table');
    const store = tb.id === 'tblUsers' ? 'nn_admin_users' : 'nn_admin_experiments';
    const path = tb.id === 'tblUsers' ? '/admin/users' : '/admin/experiments';
    if (db()) db().ref(`${path}/${id}`).remove();
    else setLocal(store, getLocal(store).filter(x => x.id !== id));
    tb.dispatchEvent(new Event('refresh'));
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('#frmAddUser')?.addEventListener('submit', addUser);
    $('#frmAddExperiment')?.addEventListener('submit', addExperiment);

    const tblUsers = $('#tblUsers');
    const tblExps = $('#tblExperiments');
    tblUsers?.addEventListener('click', handleTableClicks);
    tblExps?.addEventListener('click', handleTableClicks);

    tblUsers?.addEventListener('refresh', loadUsers);
    tblExps?.addEventListener('refresh', loadExperiments);

    loadUsers();
    loadExperiments();
  });
})();
