/* Shared utilities and UI behaviors for NeuroNexus */
(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  window.$nn = { $, $$ };

  // Navbar auth state handling
  function updateAuthUI(user) {
    const authIn = $("#navAuthed");
    const authOut = $("#navAnon");
    if (!authIn || !authOut) return;
    if (user) {
      authIn.classList.remove('d-none');
      authOut.classList.add('d-none');
      const nameEl = $("#navUserName");
      if (nameEl) nameEl.textContent = user.displayName || user.email || 'User';
    } else {
      authIn.classList.add('d-none');
      authOut.classList.remove('d-none');
    }
  }

  function getLocalUser() {
    try {
      return JSON.parse(localStorage.getItem('nn_user'));
    } catch { return null; }
  }

  function setLocalUser(user) {
    if (user) localStorage.setItem('nn_user', JSON.stringify(user));
    else localStorage.removeItem('nn_user');
  }

  // Observe auth state via Firebase if available, else localStorage
  function observeAuth() {
    if (window.NN_FIREBASE_AVAILABLE && window.NN_AUTH) {
      window.NN_AUTH.onAuthStateChanged((user) => updateAuthUI(user));
    } else {
      updateAuthUI(getLocalUser());
      window.addEventListener('storage', () => updateAuthUI(getLocalUser()));
    }
  }

  // Sign out handler
  async function handleSignOut() {
    try {
      if (window.NN_FIREBASE_AVAILABLE && window.NN_AUTH) await window.NN_AUTH.signOut();
      setLocalUser(null);
      window.location.href = '/';
    } catch (e) {
      console.error('Sign out failed', e);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    observeAuth();
    const signOutBtn = document.getElementById('btnSignOut');
    if (signOutBtn) signOutBtn.addEventListener('click', handleSignOut);
  });
})();
