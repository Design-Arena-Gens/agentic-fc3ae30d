/* Lab portal interactions */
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
  function genId(prefix='id') { return `${prefix}_${Math.random().toString(36).slice(2,9)}`; }

  async function loadSamples() {
    const tbody = $('#tblSamples tbody');
    if (!tbody) return;
    let items;
    if (db()) {
      const snap = await db().ref('/lab/samples').get();
      items = Object.values(snap.val() || {});
    } else {
      items = getLocal('nn_lab_samples');
    }
    tbody.innerHTML = items.map(s => `<tr><td>${s.name}</td><td>${s.type}</td><td>${s.status}</td><td class="text-end"><button class="btn btn-sm btn-outline-danger" data-delete-id="${s.id}"><i class="bi bi-trash"></i></button></td></tr>`).join('');
  }

  async function addSample(ev) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const sample = { id: genId('s'), name: form.name.value, type: form.type.value, status: 'Queued' };
    if (db()) await db().ref(`/lab/samples/${sample.id}`).set(sample);
    else {
      const items = getLocal('nn_lab_samples');
      items.push(sample);
      setLocal('nn_lab_samples', items);
    }
    form.reset();
    await loadSamples();
  }

  function handleTableClicks(ev) {
    const del = ev.target.closest('[data-delete-id]');
    if (!del) return;
    const id = del.getAttribute('data-delete-id');
    if (db()) db().ref(`/lab/samples/${id}`).remove();
    else setLocal('nn_lab_samples', getLocal('nn_lab_samples').filter(x => x.id !== id));
    ev.currentTarget.dispatchEvent(new Event('refresh'));
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('#frmAddSample')?.addEventListener('submit', addSample);
    const tbl = $('#tblSamples');
    tbl?.addEventListener('click', handleTableClicks);
    tbl?.addEventListener('refresh', loadSamples);
    loadSamples();
  });
})();
