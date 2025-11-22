/* Auth modal and form logic */
(function () {
  const { $ } = window.$nn || { $: (s, r=document)=>r.querySelector(s) };

  async function signInWithEmail(email, password) {
    if (window.NN_FIREBASE_AVAILABLE && window.NN_AUTH) {
      return window.NN_AUTH.signInWithEmailAndPassword(email, password);
    }
    const user = { email, displayName: email.split('@')[0] };
    localStorage.setItem('nn_user', JSON.stringify(user));
    return { user };
  }

  async function registerWithEmail(email, password, displayName) {
    if (window.NN_FIREBASE_AVAILABLE && window.NN_AUTH) {
      const cred = await window.NN_AUTH.createUserWithEmailAndPassword(email, password);
      await cred.user.updateProfile({ displayName });
      return cred;
    }
    const user = { email, displayName };
    localStorage.setItem('nn_user', JSON.stringify(user));
    return { user };
  }

  function setFormBusy(form, busy) {
    const btn = form.querySelector('button[type="submit"]');
    if (btn) {
      btn.disabled = busy;
      btn.querySelector('.spinner-border')?.classList.toggle('d-none', !busy);
    }
  }

  async function handleAuthSubmit(ev) {
    ev.preventDefault();
    const form = ev.currentTarget;
    setFormBusy(form, true);
    const mode = form.getAttribute('data-mode');
    const email = form.querySelector('input[name="email"]').value;
    const password = form.querySelector('input[name="password"]').value;
    const displayName = form.querySelector('input[name="displayName"]')?.value;

    try {
      let cred;
      if (mode === 'login') cred = await signInWithEmail(email, password);
      else cred = await registerWithEmail(email, password, displayName || email.split('@')[0]);

      // Redirect detection by data-redirect attribute or stay
      const redirect = form.getAttribute('data-redirect');
      if (redirect) window.location.href = redirect;
      else window.location.reload();
    } catch (e) {
      const alert = form.querySelector('.auth-alert');
      if (alert) {
        alert.classList.remove('d-none');
        alert.textContent = e.message || 'Authentication failed. Please try again.';
      }
    } finally {
      setFormBusy(form, false);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const authForms = document.querySelectorAll('form.nn-auth');
    authForms.forEach((form) => form.addEventListener('submit', handleAuthSubmit));

    const switchers = document.querySelectorAll('[data-auth-switch]');
    switchers.forEach((el) => el.addEventListener('click', () => {
      const target = el.getAttribute('data-auth-switch');
      const loginPane = $('#authLoginPane');
      const registerPane = $('#authRegisterPane');
      if (target === 'login') {
        loginPane?.classList.remove('d-none');
        registerPane?.classList.add('d-none');
      } else {
        registerPane?.classList.remove('d-none');
        loginPane?.classList.add('d-none');
      }
    }));
  });
})();
