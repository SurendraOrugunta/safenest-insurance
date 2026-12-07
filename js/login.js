/* Module 1 — Login */
(function () {
  'use strict';
  const SN = window.SN, { A, T, h, esc, level, version } = SN;
  const params = new URLSearchParams(location.search);
  const next = /^[a-z]+\.html$/.test(params.get('next') || '') ? params.get('next') : 'dashboard.html';
  if (SN.currentUser()) { SN.go(next); return; }
  document.title = T('Login', 'Sign in') + ' · SafeNest Insurance';
  let remembered = '';
  try { remembered = localStorage.getItem('safenest.remember') || ''; } catch (e) { /* ignore */ }

  const submitText = T('Login', 'Sign in');
  const remember = '<label class="check"><input type="checkbox" ' + A('login-remember') + (remembered ? ' checked' : '') + '><span>' + T('Remember me', 'Keep me signed in on this device') + '</span></label>';
  const forgot = '<button type="button" class="link-btn" ' + A('login-forgot') + '>' + T('Forgot password?', 'Trouble signing in?') + '</button>';

  const form =
    '<div class="login-title"><h1 ' + A('login-heading') + '>' + T('Welcome back', 'Sign in to SafeNest') + '</h1><p>' + T('Log in to the SafeNest agent & manager portal', 'Use your SafeNest staff credentials') + '</p></div>' +
    '<div class="login-alert" role="alert" hidden ' + A('login-error') + '></div>' +
    '<form class="login-form" novalidate data-sn="form">' +
    '<div class="field"><label class="field-label"><span class="label-text">' + T('Username', 'Username or email') + '</span>' +
    '<input class="input" type="text" autocomplete="username" ' + A('login-username') + ' ' + SN.N('username') + ' placeholder="' + T('Enter your username', 'name or name@safenest.example') + '" value="' + esc(remembered) + '"></label>' +
    '<div class="field-error" role="alert" ' + A('login-username-error') + '></div></div>' +
    '<div class="field"><div class="pw-wrap"><label class="field-label"><span class="label-text">Password</span>' +
    '<input class="input" type="password" autocomplete="current-password" ' + A('login-password') + ' ' + SN.N('password') + ' placeholder="Enter your password"></label>' +
    '<button type="button" class="pw-toggle" aria-label="Show password" aria-pressed="false" ' + A('login-show-password') + '>Show</button></div>' +
    '<div class="field-error" role="alert" ' + A('login-password-error') + '></div></div>' +
    (version === '1' ? '<div class="login-meta">' + remember + forgot + '</div>' : '') +
    '<button type="submit" class="btn btn-primary btn-block" ' + A('login-submit') + '>' + submitText + '</button>' +
    (version === '2' ? '<div class="login-meta">' + remember + forgot + '</div>' : '') +
    '</form>' +
    (level === 'hard' ? '<div class="sso"><p>Corporate single sign-on (SafeNest AD)</p><button type="button" class="btn btn-secondary btn-block" ' + A('login-sso') + '>' + submitText + '</button></div>' : '') +
    '<p class="login-help">Demo users: <b>agent</b> / Agent@123 · <b>manager</b> / Manager@123</p>';

  let html;
  if (version === '1') {
    html = '<div class="login-page"><div class="card login-card"><div class="brand">' + SN.ICON.logo + '<div><strong>SafeNest</strong><small>Insurance</small></div></div>' + form + '</div></div>';
  } else {
    html = '<div class="login-split"><section class="login-hero"><div class="brand">' + SN.ICON.logo + '<div><strong>SafeNest</strong><small>Insurance</small></div></div>' +
      '<div><h2>Protecting 2.4 million families across India.</h2><ul><li>Issue motor, health, home and life policies in minutes</li><li>Track and settle claims from one desk</li><li>Role-based approvals for managers</li></ul></div>' +
      '<small>© 2026 SafeNest Insurance Ltd. — fictitious company</small></section><section class="login-pane"><div class="login-card">' + form + '</div></section></div>';
  }
  const { el, refs } = h(html);
  document.body.prepend(el);

  const user = refs['login-username'], pass = refs['login-password'], alertBox = refs['login-error'], btn = refs['login-submit'];
  function fieldErr(input, errEl, msg) { errEl.textContent = msg || ''; input.closest('.field').classList.toggle('has-error', !!msg); input.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
  function showAlert(msg) { alertBox.textContent = msg || ''; alertBox.hidden = !msg; }
  user.addEventListener('input', () => { fieldErr(user, refs['login-username-error'], ''); });
  pass.addEventListener('input', () => { fieldErr(pass, refs['login-password-error'], ''); });

  refs['login-show-password'].onclick = () => {
    const show = pass.type === 'password';
    pass.type = show ? 'text' : 'password';
    refs['login-show-password'].textContent = show ? 'Hide' : 'Show';
    refs['login-show-password'].setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    refs['login-show-password'].setAttribute('aria-pressed', String(show));
  };

  function authenticate(id, pw) {
    const d = SN.db.data;
    const key = id.toLowerCase();
    const u = d.users.find(x => x.username === key || x.email.toLowerCase() === key);
    const LOCKED = 'Your account is locked after 3 failed login attempts. Please contact your administrator.';
    if (!u) return { error: 'Invalid username or password.' };
    if (u.status === 'Suspended') return { error: 'Your account has been suspended. Please contact your branch administrator.' };
    if (u.status === 'Locked') return { error: LOCKED };
    if (u.password !== pw) {
      u.failed = (u.failed || 0) + 1;
      if (u.failed >= 3) { u.status = 'Locked'; SN.db.save(); return { error: LOCKED }; }
      SN.db.save();
      return { error: 'Invalid username or password. ' + (3 - u.failed) + ' attempt' + (3 - u.failed === 1 ? '' : 's') + ' remaining before your account is locked.' };
    }
    u.failed = 0; SN.db.save();
    return { user: u };
  }

  refs.form.addEventListener('submit', e => {
    e.preventDefault();
    showAlert('');
    const id = user.value.trim(), pw = pass.value;
    let bad = false;
    if (!id) { fieldErr(user, refs['login-username-error'], T('Username is required', 'Enter your username or email')); bad = true; }
    if (!pw) { fieldErr(pass, refs['login-password-error'], T('Password is required', 'Enter your password')); bad = true; }
    if (bad) { (id ? pass : user).focus(); return; }
    SN.setBusy(btn, true, T('Logging in…', 'Signing in…'));
    SN.api(() => authenticate(id, pw)).then(res => {
      SN.setBusy(btn, false);
      if (res.error) { showAlert(res.error); pass.value = ''; pass.focus(); return; }
      try {
        if (refs['login-remember'].checked) localStorage.setItem('safenest.remember', res.user.username);
        else localStorage.removeItem('safenest.remember');
      } catch (err) { /* ignore */ }
      SN.setSession({ username: res.user.username, role: res.user.role, at: Date.now() });
      SN.flash('Welcome back, ' + res.user.name.split(' ')[0] + '!', 'success');
      SN.go(next);
    });
  });

  refs['login-forgot'].onclick = () => {
    const f = SN.ui.input({ key: 'forgot-email', label: 'Registered email address', type: 'email', required: true, placeholder: 'name@safenest.example' });
    const body = h('<div class="stack"><p class="muted">Enter the email linked to your SafeNest account. We will send a password reset link.</p></div>').el;
    body.appendChild(f.el);
    SN.modal({
      key: 'forgot-modal', title: T('Reset your password', 'Recover account access'), content: body, width: 460,
      actions: [
        { key: 'forgot-cancel', text: 'Cancel', onClick: c => c.close() },
        { key: 'forgot-submit', text: T('Send reset link', 'Email me a link'), kind: 'primary', onClick: (c, b) => {
          const v = f.get();
          if (!v) return f.error('Email is required');
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return f.error('Enter a valid email address');
          SN.setBusy(b, true, 'Sending…');
          SN.api(() => null).then(() => { c.close(); SN.toast('If an account exists for ' + v + ', a reset link has been sent.', 'info'); });
        } }
      ]
    });
  };
  if (refs['login-sso']) refs['login-sso'].onclick = () => SN.toast('Single sign-on is not configured for this tenant. Use your username and password.', 'warn');
  if (!remembered) user.focus(); else pass.focus();
})();
