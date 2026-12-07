/* Module 6 — Settings: tabs, toggles, file upload */
(function () {
  'use strict';
  const SN = window.SN, { A, T, h, esc, level, version, ui } = SN;
  const s = SN.shell({ page: 'settings', title: T('Settings', 'Account Settings'), subtitle: T('Manage your profile, alerts, security and documents.', 'Personalise your SafeNest workspace.') });
  if (!s) return;
  const { main, user } = s;
  const isMgr = user.role === 'Manager';
  user.settings = user.settings || {};
  const save = () => SN.db.save();
  const opt = a => a.map(v => ({ value: v, label: v }));

  const TABS = [
    { k: 'profile', label: T('Profile', 'My Profile'), render: profile },
    { k: 'notifications', label: T('Notifications', 'Alerts'), render: notifications },
    { k: 'security', label: T('Security', 'Password & Security'), render: security },
    { k: 'documents', label: T('Documents', 'KYC Documents'), render: documents },
    { k: 'preferences', label: 'Preferences', render: preferences },
    { k: 'team', label: T('Team', 'Team Members'), render: team, mgr: true }
  ].filter(t => !t.mgr || isMgr);

  const { el, refs } = h('<div class="card settings-layout"><div class="tabs" role="tablist" aria-label="Settings sections" ' + A('settings-tabs') + '>' +
    TABS.map(t => '<button type="button" class="tab" role="tab" aria-selected="false" tabindex="-1" ' + A('tab-' + t.k) + '>' + esc(t.label) + '</button>').join('') + '</div>' +
    '<div data-sn="panels">' + TABS.map(t => '<section class="tab-panel" role="tabpanel" aria-label="' + esc(t.label) + '" hidden ' + A('panel-' + t.k) + '></section>').join('') + '</div></div>');
  main.appendChild(el);
  const rendered = {};

  function activate(k, focus) {
    if (!TABS.some(t => t.k === k)) {
      if (k === 'team') SN.toast('You do not have access to Team management.', 'error');
      k = 'profile';
    }
    TABS.forEach(t => {
      const on = t.k === k, tab = refs['tab-' + t.k];
      tab.setAttribute('aria-selected', String(on)); tab.tabIndex = on ? 0 : -1;
      refs['panel-' + t.k].hidden = !on;
    });
    if (focus) refs['tab-' + k].focus();
    if (history.replaceState) history.replaceState(null, '', '#' + k);
    if (!rendered[k]) {
      rendered[k] = true;
      const panel = refs['panel-' + k], t = TABS.find(x => x.k === k);
      if (level === 'hard') { panel.innerHTML = SN.spinner('Loading ' + t.label.toLowerCase() + '…'); setTimeout(() => { panel.innerHTML = ''; t.render(panel); }, SN.DELAY.hard); }
      else t.render(panel);
    }
  }
  TABS.forEach((t, i) => {
    const tab = refs['tab-' + t.k];
    tab.onclick = () => activate(t.k);
    tab.addEventListener('keydown', e => {
      const dirKey = version === '2' ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight'];
      if (e.key === dirKey[1]) { e.preventDefault(); activate(TABS[(i + 1) % TABS.length].k, true); }
      if (e.key === dirKey[0]) { e.preventDefault(); activate(TABS[(i - 1 + TABS.length) % TABS.length].k, true); }
    });
  });

  const head = (title, sub) => '<div class="panel-head"><h2>' + title + '</h2><p>' + sub + '</p></div>';
  const saveBtn = (key, v1, v2) => '<div class="row" style="margin-top:20px"><button type="button" class="btn btn-primary" ' + A(key) + '>' + T(v1, v2, 'Save') + '</button></div>';
  function busy(btn, fn, msg) { SN.setBusy(btn, true, 'Saving…'); SN.api(fn).then(() => { SN.setBusy(btn, false); if (msg) SN.toast(msg, 'success'); }); }

  // ---------------------------------------------------------- profile
  function profile(p) {
    let avatar = user.avatar || '';
    const r = h('<div>' + head(T('Profile', 'My profile'), 'This information appears on policy documents you issue.') +
      '<div class="profile-photo" style="margin-bottom:22px"><span class="avatar avatar-lg" data-sn="pv"></span><div class="stack" style="gap:8px;flex:1;max-width:420px"><div data-sn="up"></div>' +
      '<div class="row"><button type="button" class="btn btn-secondary btn-sm" ' + A('profile-photo-remove') + '>Remove photo</button></div></div></div>' +
      '<div class="grid two" data-sn="g"></div>' + saveBtn('profile-save', 'Save Profile', 'Update profile') + '</div>');
    const pv = r.refs.pv;
    const paint = () => { pv.innerHTML = avatar ? '<img src="' + avatar + '" alt="Profile photo preview" ' + A('profile-photo-preview') + '>' : SN.initials(user.name); };
    paint();
    const up = ui.fileUpload({ key: 'profile-photo', label: 'Profile photo', accept: 'image/png,image/jpeg', hint: 'JPG or PNG, max 2 MB', onFiles: files => {
      up.error('');
      const f = files[0];
      if (files.length > 1) return up.error('Please upload a single image');
      if (!/^image\/(png|jpe?g)$/.test(f.type) && !/\.(png|jpe?g)$/i.test(f.name)) return up.error('Only JPG or PNG images are allowed');
      if (f.size > 2 * 1024 * 1024) return up.error('Image must be 2 MB or smaller (selected file is ' + (f.size / 1048576).toFixed(1) + ' MB)');
      const rd = new FileReader();
      rd.onload = () => { avatar = rd.result; paint(); SN.toast('Photo selected — click ' + T('Save Profile', 'Update profile', 'Save') + ' to apply.', 'info'); };
      rd.readAsDataURL(f);
    } });
    r.refs.up.appendChild(up.el);
    r.refs['profile-photo-remove'].onclick = () => { avatar = ''; paint(); };
    const name = ui.input({ key: 'profile-name', label: 'Full name', required: true, value: user.name, maxlength: 60 });
    const email = ui.input({ key: 'profile-email', label: 'Work email', value: user.email, readonly: true, hint: 'Contact IT to change your email' });
    const phone = ui.input({ key: 'profile-phone', label: 'Mobile number', required: true, value: user.phone, prefix: '+91', maxlength: 10, digits: true, inputmode: 'numeric' });
    const branch = ui.dropdown({ key: 'profile-branch', label: 'Branch', required: true, value: user.branch, searchable: true, options: opt(['Bengaluru - Koramangala', 'Bengaluru - Whitefield', 'Chennai - T. Nagar', 'Hyderabad - Gachibowli', 'Mumbai - Bandra', 'Pune - Shivajinagar']) });
    const role = ui.input({ key: 'profile-role', label: 'Role', value: user.role, readonly: true });
    [name, email, phone, branch, role].forEach(f => r.refs.g.appendChild(f.el));
    p.appendChild(r.el);
    r.refs['profile-save'].onclick = () => {
      let bad = 0;
      if (!name.get()) { name.error('Full name is required'); bad++; } else if (!/^[A-Za-z][A-Za-z .'\-]{1,59}$/.test(name.get())) { name.error('Name can contain letters, spaces, dots and hyphens only'); bad++; }
      if (!phone.get()) { phone.error('Mobile number is required'); bad++; } else if (!/^[6-9]\d{9}$/.test(phone.get())) { phone.error('Enter a valid 10-digit mobile number'); bad++; }
      if (!branch.get()) { branch.error('Select your branch'); bad++; }
      if (bad) return;
      busy(r.refs['profile-save'], () => { Object.assign(user, { name: name.get(), phone: phone.get(), branch: branch.get(), avatar }); save(); }, null);
      setTimeout(() => { SN.flash('Profile updated successfully.'); location.reload(); }, SN.DELAY[level] + 50);
    };
  }

  // ---------------------------------------------------------- notifications
  function notifications(p) {
    const n = Object.assign({ email: true, digest: true, sms: false, claims: true, renewals: true, quiet: false, quietFrom: '22:00', quietTo: '07:00' }, user.settings.notifications);
    const r = h('<div>' + head(T('Notifications', 'Alerts'), 'Choose how SafeNest keeps you informed.') + '<div data-sn="list" style="max-width:640px"></div><div class="grid two" data-sn="quiet" style="max-width:640px;margin-top:8px"></div>' +
      saveBtn('notifications-save', 'Save Notification Settings', 'Update alerts') + '</div>');
    const t = {};
    t.email = ui.toggle({ key: 'notify-email', label: T('Email notifications', 'Email alerts'), desc: 'Master switch for all email from SafeNest', checked: n.email, onChange: v => { t.digest.disable(!v); if (!v) t.digest.set(false); } });
    t.digest = ui.toggle({ key: 'notify-digest', label: T('Daily summary email', 'Morning digest'), desc: 'A 7 AM summary of new claims and renewals (requires email)', checked: n.email && n.digest });
    t.sms = ui.toggle({ key: 'notify-sms', label: T('SMS alerts', 'Text messages'), desc: 'Urgent alerts to ' + user.phone.slice(0, 2) + 'xxxxxx' + user.phone.slice(-2), checked: n.sms });
    t.claims = ui.toggle({ key: 'notify-claims', label: T('Claim status updates', 'Claim decisions'), desc: 'When a claim you filed is approved or rejected', checked: n.claims });
    t.renewals = ui.toggle({ key: 'notify-renewals', label: T('Policy renewal reminders', 'Upcoming renewals'), desc: '30, 15 and 7 days before expiry', checked: n.renewals });
    t.quiet = ui.toggle({ key: 'notify-quiet-hours', label: 'Quiet hours', desc: 'Pause SMS alerts overnight', checked: n.quiet, onChange: v => { qf.show(v); qt.show(v); } });
    t.digest.disable(!n.email);
    Object.values(t).forEach(x => r.refs.list.appendChild(x.el));
    const hours = a => a.map(v => ({ value: v, label: v }));
    const qf = ui.dropdown({ key: 'quiet-from', label: 'Quiet from', required: true, value: n.quietFrom, options: hours(['20:00', '21:00', '22:00', '23:00', '00:00']) });
    const qt = ui.dropdown({ key: 'quiet-to', label: 'Quiet until', required: true, value: n.quietTo, options: hours(['05:00', '06:00', '07:00', '08:00', '09:00']) });
    qf.show(n.quiet); qt.show(n.quiet);
    r.refs.quiet.appendChild(qf.el); r.refs.quiet.appendChild(qt.el);
    p.appendChild(r.el);
    r.refs['notifications-save'].onclick = () => {
      if (t.quiet.get() && (!qf.get() || !qt.get())) { if (!qf.get()) qf.error('Select a start time'); if (!qt.get()) qt.error('Select an end time'); return; }
      if (!t.email.get() && !t.sms.get() && (t.claims.get() || t.renewals.get())) { SN.toast('Turn on email or SMS to receive claim and renewal alerts.', 'error'); return; }
      busy(r.refs['notifications-save'], () => { user.settings.notifications = { email: t.email.get(), digest: t.digest.get(), sms: t.sms.get(), claims: t.claims.get(), renewals: t.renewals.get(), quiet: t.quiet.get(), quietFrom: qf.get(), quietTo: qt.get() }; save(); }, 'Notification settings saved.');
    };
  }

  // ---------------------------------------------------------- security
  function security(p) {
    const r = h('<div>' + head(T('Security', 'Password & security'), 'Keep your account secure.') +
      '<div class="grid" style="grid-template-columns:minmax(0,420px)" data-sn="pw"></div>' +
      '<div style="max-width:420px;margin-top:12px"><div class="strength" aria-hidden="true"><span data-sn="bar"></span></div><p class="field-hint" style="margin:6px 0 8px" ' + A('password-strength') + '>Password strength: —</p>' +
      '<ul class="pw-rules" data-sn="rules"><li>At least 8 characters</li><li>One uppercase letter</li><li>One lowercase letter</li><li>One number</li><li>One special character</li></ul></div>' +
      saveBtn('password-save', 'Update Password', 'Change password') +
      '<hr style="border:0;border-top:1px solid var(--line);margin:28px 0 8px"><div data-sn="tfa" style="max-width:640px"></div><div data-sn="timeout" style="max-width:300px;margin-top:12px"></div></div>');
    const cur = ui.input({ key: 'password-current', label: 'Current password', type: 'password', required: true, autocomplete: 'current-password' });
    const nw = ui.input({ key: 'password-new', label: 'New password', type: 'password', required: true, autocomplete: 'new-password', onInput: meter });
    const cf = ui.input({ key: 'password-confirm', label: 'Confirm new password', type: 'password', required: true, autocomplete: 'new-password' });
    [cur, nw, cf].forEach(f => r.refs.pw.appendChild(f.el));
    const rules = [v => v.length >= 8, v => /[A-Z]/.test(v), v => /[a-z]/.test(v), v => /\d/.test(v), v => /[^A-Za-z0-9]/.test(v)];
    function meter() {
      const v = nw.input.value, ok = rules.map(fn => fn(v));
      Array.from(r.refs.rules.children).forEach((li, i) => li.classList.toggle('ok', ok[i]));
      const score = ok.filter(Boolean).length;
      const lab = !v ? '—' : score <= 2 ? 'Weak' : score <= 4 ? 'Medium' : 'Strong';
      r.refs.bar.style.width = (score * 20) + '%';
      r.refs.bar.style.background = score <= 2 ? '#f04438' : score <= 4 ? '#f79009' : '#12b76a';
      r.refs['password-strength'].textContent = 'Password strength: ' + lab;
    }
    r.refs['password-save'].onclick = () => {
      const c = cur.input.value, n = nw.input.value, k = cf.input.value;
      [cur, nw, cf].forEach(f => f.error(''));
      let bad = 0;
      if (!c) { cur.error('Current password is required'); bad++; } else if (c !== user.password) { cur.error('Current password is incorrect'); bad++; }
      if (!n) { nw.error('New password is required'); bad++; }
      else if (!rules.every(fn => fn(n))) { nw.error('Password does not meet all the requirements below'); bad++; }
      else if (n === c) { nw.error('New password must be different from the current password'); bad++; }
      if (!k) { cf.error('Please confirm the new password'); bad++; } else if (n && k !== n) { cf.error('Passwords do not match'); bad++; }
      if (bad) return;
      busy(r.refs['password-save'], () => { user.password = n; save(); [cur, nw, cf].forEach(f => f.set('')); meter(); }, 'Password updated. Use your new password next time you log in.');
    };
    const tfa = ui.toggle({ key: 'security-2fa', label: T('Two-factor authentication', '2-step verification'), desc: 'Require a one-time code sent to your mobile at login', checked: !!user.settings.twoFactor, onChange: v => {
      if (v) {
        const code = ui.input({ key: 'otp-code', label: 'Verification code', required: true, maxlength: 6, digits: true, inputmode: 'numeric', hint: 'Demo code: 123456' });
        const body = h('<div class="stack"><p class="muted">We sent a 6-digit code to +91 ' + esc(user.phone.slice(0, 2)) + 'xxxxxx' + esc(user.phone.slice(-2)) + '.</p></div>').el;
        body.appendChild(code.el);
        let ok = false;
        SN.modal({ key: 'otp-modal', title: 'Verify your mobile number', content: body, width: 420, onClose: () => { if (!ok) tfa.set(false); },
          actions: [{ key: 'otp-cancel', text: 'Cancel', onClick: m => m.close() }, { key: 'otp-verify', text: 'Verify & enable', kind: 'primary', onClick: (m, b) => {
            const v_ = code.get();
            if (!v_) return code.error('Enter the 6-digit code');
            if (!/^\d{6}$/.test(v_)) return code.error('Code must be exactly 6 digits');
            SN.setBusy(b, true, 'Verifying…');
            SN.api(() => v_ === '123456').then(valid => {
              SN.setBusy(b, false);
              if (!valid) return code.error('Invalid verification code. Please try again.');
              ok = true; user.settings.twoFactor = true; save(); m.close(); SN.toast('Two-factor authentication enabled.', 'success');
            });
          } }] });
      } else {
        SN.confirm('Turn off two-factor authentication?', 'Your account will be protected by password only.', 'Turn off', 'danger').then(yes => {
          if (yes) { user.settings.twoFactor = false; save(); SN.toast('Two-factor authentication disabled.', 'warn'); } else tfa.set(true);
        });
      }
    } });
    r.refs.tfa.appendChild(tfa.el);
    const to = ui.dropdown({ key: 'security-session-timeout', label: 'Auto logout after inactivity', value: user.settings.timeout || '30', options: [{ value: '15', label: '15 minutes' }, { value: '30', label: '30 minutes' }, { value: '60', label: '1 hour' }],
      onChange: v => { user.settings.timeout = v; save(); SN.toast('Session timeout updated.', 'info'); } });
    r.refs.timeout.appendChild(to.el);
    p.appendChild(r.el);
  }

  // ---------------------------------------------------------- documents
  function documents(p) {
    const docs = SN.db.data.documents[user.username] = SN.db.data.documents[user.username] || [];
    const MAX = 5, MB = 1024 * 1024;
    const r = h('<div>' + head(T('Documents', 'KYC documents'), 'Upload licence and KYC documents required by compliance. PDF, JPG or PNG up to 5 MB each, maximum ' + MAX + ' files.') +
      '<div class="grid two" data-sn="g"></div><div class="card" style="margin-top:20px;box-shadow:none"><div class="table-wrap" data-sn="tbl"></div></div></div>');
    const dtype = ui.dropdown({ key: 'document-type', label: 'Document type', required: true, placeholder: 'Select document type', options: opt(['PAN card', 'Address proof', 'Agent licence certificate', 'Cancelled cheque', 'Other']) });
    const up = ui.fileUpload({ key: 'document-upload', label: T('Upload documents', 'Add files'), multiple: true, accept: '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png', hint: 'PDF, JPG, PNG · max 5 MB each', onFiles });
    r.refs.g.appendChild(dtype.el); r.refs.g.appendChild(up.el);
    p.appendChild(r.el);
    function onFiles(files) {
      up.error('');
      if (!dtype.get()) { dtype.error('Select a document type before uploading'); return; }
      const errs = [], ok = [];
      files.forEach(f => {
        const ext = (f.name.split('.').pop() || '').toLowerCase();
        if (!['pdf', 'jpg', 'jpeg', 'png'].includes(ext)) errs.push(f.name + ': unsupported file type');
        else if (f.size === 0) errs.push(f.name + ': file is empty');
        else if (f.size > 5 * MB) errs.push(f.name + ': exceeds 5 MB');
        else if (docs.some(x => x.name.toLowerCase() === f.name.toLowerCase()) || ok.some(x => x.name.toLowerCase() === f.name.toLowerCase())) errs.push(f.name + ': a file with this name is already uploaded');
        else ok.push(f);
      });
      if (docs.length + ok.length > MAX) { errs.push('You can upload a maximum of ' + MAX + ' documents (' + (MAX - docs.length) + ' remaining)'); ok.splice(Math.max(0, MAX - docs.length)); }
      if (errs.length) up.error(errs.join(' · '));
      if (!ok.length) return;
      r.refs.tbl.insertAdjacentHTML('afterbegin', '<div data-up>' + SN.spinner('Uploading ' + ok.length + ' file' + (ok.length > 1 ? 's' : '') + '…') + '</div>');
      SN.api(() => {
        ok.forEach(f => docs.push({ name: f.name, type: dtype.get(), size: f.size, at: SN.toISO(SN.today()) }));
        save();
      }).then(() => { draw(); SN.toast(ok.length + ' document' + (ok.length > 1 ? 's' : '') + ' uploaded.', 'success'); });
    }
    function draw() {
      const kb = n => n >= MB ? (n / MB).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
      const t = h('<table class="data" ' + A('documents-table') + '><thead><tr><th>File name</th><th>Document type</th><th>Size</th><th>Uploaded on</th><th>Actions</th></tr></thead><tbody>' +
        (docs.length ? docs.map((x, i) => '<tr ' + A('document-row-' + (i + 1)) + '><td class="cell-strong">' + esc(x.name) + '</td><td>' + esc(x.type) + '</td><td>' + kb(x.size) + '</td><td>' + SN.fmtDate(x.at) + '</td>' +
          '<td><button type="button" class="btn btn-secondary btn-sm" data-i="' + i + '" ' + A('document-remove-' + (i + 1)) + '>' + T('Remove', 'Delete') + '</button></td></tr>').join('')
          : '<tr><td colspan="5"><div class="empty" ' + A('documents-empty') + '><strong>No documents uploaded yet</strong>Your uploaded files will appear here.</div></td></tr>') + '</tbody></table>');
      t.el.querySelectorAll('[data-i]').forEach(b => { const i = Number(b.dataset.i); b.removeAttribute('data-i'); b.onclick = async () => {
        if (await SN.confirm('Remove document?', '"' + docs[i].name + '" will be permanently removed.', 'Remove', 'danger')) { docs.splice(i, 1); save(); draw(); SN.toast('Document removed.', 'info'); }
      }; });
      r.refs.tbl.innerHTML = ''; r.refs.tbl.appendChild(t.el);
    }
    draw();
  }

  // ---------------------------------------------------------- preferences
  function preferences(p) {
    const pr = user.settings;
    const r = h('<div>' + head('Preferences', 'Regional and display settings for your workspace.') + '<div class="grid two" data-sn="g" style="max-width:720px"></div><div data-sn="t" style="max-width:640px;margin-top:8px"></div>' +
      saveBtn('preferences-save', 'Save Preferences', 'Apply preferences') + '</div>');
    const lang = ui.dropdown({ key: 'pref-language', label: 'Language', value: pr.language || 'English', options: opt(['English', 'हिन्दी (Hindi)', 'ಕನ್ನಡ (Kannada)', 'தமிழ் (Tamil)']) });
    const rows = ui.dropdown({ key: 'pref-rows-per-page', label: 'Default rows per page (Claims)', value: String(pr.rowsPerPage || 10), options: opt(['10', '25', '50']) });
    const df = ui.radios({ key: 'pref-date-format', label: 'Date format', options: ['DD/MM/YYYY', 'YYYY-MM-DD'] });
    df.set(pr.dateFormat || 'DD/MM/YYYY');
    const compact = ui.toggle({ key: 'pref-compact', label: 'Compact tables', desc: 'Show more rows on screen', checked: !!pr.compact });
    [lang, rows, df].forEach(f => r.refs.g.appendChild(f.el));
    r.refs.t.appendChild(compact.el);
    p.appendChild(r.el);
    r.refs['preferences-save'].onclick = () => busy(r.refs['preferences-save'], () => {
      Object.assign(pr, { language: lang.get(), rowsPerPage: Number(rows.get()), dateFormat: df.get(), compact: compact.get() }); save();
      document.body.classList.toggle('compact', compact.get());
    }, 'Preferences saved.');
  }

  // ---------------------------------------------------------- team (Manager only)
  function team(p) {
    const list = SN.db.data.team;
    const r = h('<div><div class="row" style="margin-bottom:18px"><div class="panel-head" style="margin:0">' + '<h2>' + T('Team', 'Team members') + '</h2><p>Agents reporting to you. Deactivated agents cannot log in or issue policies.</p></div><div class="spacer"></div>' +
      '<button type="button" class="btn btn-primary" ' + A('team-invite') + '>+ ' + T('Invite agent', 'Add team member') + '</button></div><div class="card" style="box-shadow:none" data-sn="tbl"></div></div>');
    p.appendChild(r.el);
    function draw() {
      const t = h('<div class="table-wrap"><table class="data" ' + A('team-table') + '><thead><tr><th>Name</th><th>Username</th><th>Branch</th><th>Active</th></tr></thead><tbody data-sn="tb"></tbody></table></div>');
      list.forEach(m => {
        const tg = ui.toggle({ key: 'team-active-' + SN.slug(m.username), label: m.name + ' active', checked: m.active, onChange: v => { m.active = v; const u = SN.db.data.users.find(x => x.username === m.username); if (u && u.status !== 'Locked') u.status = v ? 'Active' : 'Suspended'; save(); SN.toast(m.name + (v ? ' activated.' : ' deactivated.'), v ? 'success' : 'warn'); } });
        tg.el.style.padding = '0'; tg.el.style.border = '0';
        tg.el.querySelector('.toggle-text').hidden = true;
        const tr = h('<table><tr><td class="cell-strong">' + esc(m.name) + '</td><td>' + esc(m.username) + '</td><td>' + esc(m.branch) + '</td><td data-sn="c"></td></tr></table>');
        tr.refs.c.appendChild(tg.el);
        t.refs.tb.appendChild(tr.el.querySelector('tr'));
      });
      r.refs.tbl.innerHTML = ''; r.refs.tbl.appendChild(t.el);
    }
    draw();
    r.refs['team-invite'].onclick = () => {
      const nm = ui.input({ key: 'invite-name', label: 'Full name', required: true, maxlength: 60 });
      const em = ui.input({ key: 'invite-email', label: 'Work email', type: 'email', required: true, placeholder: 'name@safenest.example' });
      const br = ui.dropdown({ key: 'invite-branch', label: 'Branch', required: true, placeholder: 'Select branch', options: opt(['Bengaluru - Koramangala', 'Chennai - T. Nagar', 'Mumbai - Bandra', 'Pune - Shivajinagar']) });
      const body = h('<div class="stack"></div>').el; [nm, em, br].forEach(f => body.appendChild(f.el));
      SN.modal({ key: 'invite-modal', title: T('Invite agent', 'Add team member'), content: body, width: 480, actions: [
        { key: 'invite-cancel', text: 'Cancel', onClick: m => m.close() },
        { key: 'invite-send', text: T('Send invite', 'Add member'), kind: 'primary', onClick: (m, b) => {
          let bad = 0;
          if (!nm.get()) { nm.error('Full name is required'); bad++; }
          const e = em.get().toLowerCase();
          if (!e) { em.error('Work email is required'); bad++; }
          else if (!/^[^\s@]+@safenest\.example$/.test(e)) { em.error('Use a @safenest.example email address'); bad++; }
          else if (SN.db.data.users.some(u => u.email === e) || list.some(x => x.username === e.split('@')[0])) { em.error('This person is already on the team'); bad++; }
          if (!br.get()) { br.error('Select a branch'); bad++; }
          if (bad) return;
          SN.setBusy(b, true, 'Sending…');
          SN.api(() => { list.push({ username: e.split('@')[0], name: nm.get(), branch: br.get(), active: true }); save(); }).then(() => { m.close(); draw(); SN.toast('Invitation sent to ' + e + '.', 'success'); });
        } }] });
    };
  }

  activate((location.hash || '#profile').slice(1));
})();
