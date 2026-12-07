/* SafeNest Insurance — core runtime
 * - Reads ?level=easy|medium|hard and ?version=1|2 (persisted for the browser tab)
 * - A(key)  -> locator attributes for an element, depending on level/version
 * - T(v1, v2, hardText) -> visible text depending on version (and level=hard)
 * - localStorage "database", session, fake API delays, toasts, modals, app shell
 */
(function (global) {
  'use strict';

  // ------------------------------------------------------------------ params
  const qs = new URLSearchParams(location.search);
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  function pick(name, allowed, def) {
    const q = (qs.get(name) || '').toLowerCase();
    if (allowed.includes(q)) { ssSet('sn_' + name, q); return q; }
    const s = ssGet('sn_' + name);
    return allowed.includes(s) ? s : def;
  }
  const level = pick('level', ['easy', 'medium', 'hard'], 'easy');
  const version = pick('version', ['1', '2'], '1');
  document.documentElement.classList.add('v' + version, 'lvl-' + level);

  const DELAY = { easy: 150, medium: 500, hard: 2000 };

  // ---------------------------------------------------------------- locators
  // Version 2 renames ids/test ids. Explicit renames for key elements,
  // everything else follows a different naming convention (sn_camelCase).
  const V2_IDS = {
    'login-username': 'signin-user', 'login-password': 'signin-secret', 'login-submit': 'signin-btn',
    'login-remember': 'keep-signed-in', 'login-error': 'signin-alert', 'nav-logout': 'usermenu-signout',
    'customer-submit': 'save-client-btn', 'customer-reset': 'clear-client-form', 'customer-cancel': 'client-back',
    'policy-next': 'wizard-continue', 'policy-back': 'wizard-previous', 'policy-submit': 'issue-policy-btn',
    'claims-search': 'claim-lookup', 'claims-search-btn': 'claim-lookup-go', 'claims-table': 'claims-grid',
    'approve-confirm': 'accept-claim-submit', 'reject-confirm': 'decline-claim-submit', 'settings-tabs': 'account-sections'
  };
  function camel(k) { return k.replace(/-([a-z0-9])/g, (m, c) => c.toUpperCase()); }
  function idFor(key) { return version === '2' ? (V2_IDS[key] || 'sn_' + camel(key)) : key; }
  function rid() { return 'x' + Math.random().toString(36).slice(2, 10); }

  /** Locator attributes. data-sn is internal and removed after binding. */
  function A(key) {
    let s = 'data-sn="' + key + '"';
    if (level === 'easy') { const k = idFor(key); s += ' id="' + k + '" data-testid="' + k + '"'; }
    else if (level === 'hard') { s += ' id="' + rid() + '"'; }
    return s;
  }
  /** name attribute: only on easy (medium/hard must be found by label/text). */
  function N(key, radio) {
    if (level === 'easy') return 'name="' + key + '"';
    return radio ? 'name="' + rid() + '"' : '';
  }
  /** Version-dependent text. hardText (optional) overrides on level=hard to create duplicate texts. */
  function T(v1, v2, hardText) {
    if (level === 'hard' && hardText != null) return hardText;
    return version === '2' && v2 != null ? v2 : v1;
  }

  // ------------------------------------------------------------------ DOM
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function bind(root) {
    const refs = {};
    root.querySelectorAll('[data-sn]').forEach(el => { refs[el.getAttribute('data-sn')] = el; el.removeAttribute('data-sn'); });
    return refs;
  }
  /** Build DOM from an HTML string. Returns {el, refs}. */
  function h(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    const frag = t.content;
    const refs = bind(frag);
    const el = frag.childElementCount === 1 ? frag.firstElementChild : frag;
    return { el, refs };
  }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

  // --------------------------------------------------------------- formats
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function z(n) { return String(n).padStart(2, '0'); }
  function money(n) { return n == null || n === '' ? '—' : '₹' + Math.round(Number(n)).toLocaleString('en-IN'); }
  function toISO(d) { return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
  function fromISO(s) { if (!s) return null; const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function fmtDate(d) { if (typeof d === 'string') d = fromISO(d); return d ? z(d.getDate()) + '/' + z(d.getMonth() + 1) + '/' + d.getFullYear() : ''; }
  function fmtLong(d) { if (typeof d === 'string') d = fromISO(d); return d ? z(d.getDate()) + ' ' + MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear() : ''; }
  /** Parse strict DD/MM/YYYY. Returns Date or null. */
  function parseDate(s) {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s || '').trim());
    if (!m) return null;
    const d = new Date(+m[3], +m[2] - 1, +m[1]);
    if (d.getFullYear() !== +m[3] || d.getMonth() !== +m[2] - 1 || d.getDate() !== +m[1]) return null;
    return d;
  }
  function today() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function age(dob, at) {
    at = at || today();
    let a = at.getFullYear() - dob.getFullYear();
    const m = at.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && at.getDate() < dob.getDate())) a--;
    return a;
  }

  // -------------------------------------------------------------- database
  const DB_KEY = 'safenest.db', SESSION_KEY = 'safenest.session';
  let _db = null;
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  const db = {
    get data() {
      if (_db) return _db;
      const raw = lsGet(DB_KEY);
      if (raw) { try { _db = JSON.parse(raw); } catch (e) { _db = null; } }
      if (!_db || _db.schema !== 3) { _db = global.SN_SEED(); db.save(); }
      return _db;
    },
    save() { if (!lsSet(DB_KEY, JSON.stringify(_db))) toast('Could not save — browser storage is full or blocked.', 'error'); },
    reset() { lsDel(DB_KEY); lsDel(SESSION_KEY); _db = null; return db.data; },
    nextId(kind) { const d = db.data; const n = d.seq[kind]++; db.save(); return n; }
  };

  if (qs.get('reset') === '1') {
    db.reset();
    qs.delete('reset');
    history.replaceState(null, '', location.pathname + (qs.toString() ? '?' + qs : ''));
  }

  // --------------------------------------------------------------- session
  function session() { try { return JSON.parse(lsGet(SESSION_KEY) || 'null'); } catch (e) { return null; } }
  function setSession(s) { if (s) lsSet(SESSION_KEY, JSON.stringify(s)); else lsDel(SESSION_KEY); }
  function currentUser() { const s = session(); return s ? db.data.users.find(u => u.username === s.username) : null; }

  function link(page, extra) {
    const p = new URLSearchParams();
    p.set('level', level); p.set('version', version);
    if (extra) Object.keys(extra).forEach(k => extra[k] != null && p.set(k, extra[k]));
    return page + '?' + p.toString();
  }
  function go(page, extra) { location.href = link(page, extra); }
  function flash(msg, kind) { ssSet('sn_flash', JSON.stringify({ msg, kind: kind || 'success' })); }

  function requireAuth() {
    const u = currentUser();
    if (!u) { go('index.html', { next: location.pathname.split('/').pop() || 'dashboard.html' }); return null; }
    return u;
  }

  // ------------------------------------------------------------- fake API
  function api(fn, ms) {
    return new Promise((resolve, reject) => {
      setTimeout(() => { try { resolve(fn ? fn() : undefined); } catch (e) { reject(e); } }, ms != null ? ms : DELAY[level]);
    });
  }
  function spinner(text) { return '<div class="loading" role="status"><span class="spin" aria-hidden="true"></span><span>' + esc(text || 'Loading…') + '</span></div>'; }
  function setBusy(btn, busy, busyText) {
    if (!btn) return;
    if (busy) { btn._txt = btn.innerHTML; btn.disabled = true; btn.classList.add('busy'); btn.innerHTML = '<span class="spin sm" aria-hidden="true"></span>' + esc(busyText || 'Please wait…'); }
    else { btn.disabled = false; btn.classList.remove('busy'); if (btn._txt != null) btn.innerHTML = btn._txt; }
  }
  /** Hard level: render content only when scrolled into view, after a fake delay. */
  function lazy(container, render, label) {
    if (level !== 'hard') { render(container); return; }
    container.innerHTML = '<div class="lazy-ph"><div class="skeleton"></div><div class="skeleton short"></div><p>' + esc(label || 'Section loads when visible') + '</p></div>';
    const io = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      io.disconnect();
      container.innerHTML = spinner('Loading…');
      setTimeout(() => { container.innerHTML = ''; render(container); }, DELAY.hard);
    }, { rootMargin: '0px' });
    io.observe(container);
  }

  // ------------------------------------------------------------- feedback
  function toast(msg, kind) {
    let host = document.querySelector('.toast-host');
    if (!host) { host = document.createElement('div'); host.className = 'toast-host'; host.setAttribute('aria-live', 'polite'); document.body.appendChild(host); }
    const { el, refs } = h('<div class="toast toast-' + (kind || 'success') + '" role="' + (kind === 'error' ? 'alert' : 'status') + '" ' + A('toast') + '>' +
      '<span class="toast-msg">' + esc(msg) + '</span><button type="button" class="toast-x" aria-label="Dismiss notification" data-sn="x">×</button></div>');
    refs.x.onclick = () => el.remove();
    host.appendChild(el);
    setTimeout(() => el.remove(), 5000);
  }

  let modalSeq = 0;
  /** opts: {key, title, content(Node), actions:[{key,text,kind,onClick(ctx)}], width, onClose} */
  function modal(opts) {
    const k = opts.key || 'modal';
    modalSeq++;
    const { el, refs } = h('<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true" aria-label="' + esc(opts.title) + '" ' + A(k) + ' style="' + (opts.width ? 'max-width:' + opts.width + 'px' : '') + '">' +
      '<div class="modal-head"><h2>' + esc(opts.title) + '</h2><button type="button" class="icon-btn" aria-label="Close dialog" ' + A(k + '-close') + '>×</button></div>' +
      '<div class="modal-body" data-sn="body"></div><div class="modal-foot" data-sn="foot"></div></div></div>');
    const ctx = { el, body: refs.body, close };
    if (opts.content) refs.body.appendChild(opts.content);
    (opts.actions || []).forEach(a => {
      const b = h('<button type="button" class="btn btn-' + (a.kind || 'secondary') + '" ' + A(a.key) + '>' + esc(a.text) + '</button>').el;
      b.onclick = () => a.onClick ? a.onClick(ctx, b) : close();
      refs.foot.appendChild(b);
      ctx[a.key] = b;
    });
    if (!opts.actions || !opts.actions.length) refs.foot.remove();
    function onKey(e) { if (e.key === 'Escape') close(); }
    function close() { el.remove(); document.removeEventListener('keydown', onKey); if (opts.onClose) opts.onClose(); }
    refs[k + '-close'].onclick = close;
    el.addEventListener('mousedown', e => { if (e.target === el) close(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(el);
    const f = el.querySelector('input:not([type=hidden]),textarea,button.dd-trigger');
    setTimeout(() => (f || refs[k + '-close']).focus(), 30);
    return ctx;
  }
  function confirmDialog(title, message, okText, kind) {
    return new Promise(resolve => {
      let done = false;
      const m = modal({
        key: 'confirm-dialog', title, width: 440, content: h('<p class="confirm-msg">' + esc(message) + '</p>').el,
        onClose: () => { if (!done) resolve(false); },
        actions: [
          { key: 'confirm-cancel', text: T('Cancel', 'No, go back'), onClick: c => c.close() },
          { key: 'confirm-ok', text: okText || 'Confirm', kind: kind || 'primary', onClick: c => { done = true; c.close(); resolve(true); } }
        ]
      });
      return m;
    });
  }

  // --------------------------------------------------------------- icons
  const I = p => '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const ICON = {
    grid: I('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    user: I('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'),
    shield: I('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
    file: I('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>'),
    cog: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    bell: I('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>'),
    chev: I('<path d="M6 9l6 6 6-6"/>'),
    cal: I('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
    upload: I('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>'),
    out: I('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
    search: I('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>'),
    logo: '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M16 2l12 4.5v9c0 7.4-5.1 12.6-12 14.5C9.1 28.1 4 22.9 4 15.5v-9z" fill="#0f766e"/><path d="M9.5 16.5l6.5-6 6.5 6v6h-4.2v-4h-4.6v4H9.5z" fill="#fff"/></svg>'
  };

  // ---------------------------------------------------------------- shell
  function initials(n) { return n.split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase(); }

  /** Render the authenticated app shell. Returns {main, user} or null when redirected. */
  function shell(opts) {
    const u = requireAuth();
    if (!u) return null;
    document.title = opts.title + ' · SafeNest Insurance';
    const nav = [
      { k: 'dashboard', href: 'dashboard.html', text: T('Dashboard', 'Overview'), icon: ICON.grid },
      { k: 'customer', href: 'customer.html', text: T('Create Customer', 'Add Client'), icon: ICON.user },
      { k: 'policy', href: 'policy.html', text: T('Create Policy', 'New Policy'), icon: ICON.shield },
      { k: 'claims', href: 'claims.html', text: T('Claims', 'Claims Desk'), icon: ICON.file },
      { k: 'settings', href: 'settings.html', text: T('Settings', 'Account'), icon: ICON.cog }
    ];
    const links = nav.map(n => '<a class="nav-link' + (n.k === opts.page ? ' active" aria-current="page"' : '"') + ' href="' + link(n.href) + '" ' + A('nav-' + n.k) + '>' + n.icon + '<span>' + esc(n.text) + '</span></a>').join('');
    const hardSearch = level === 'hard'
      ? '<form class="global-search" role="search" data-sn="gs"><input class="input" type="search" placeholder="Search policies, customers…" aria-label="Global search" ' + A('global-search') + '><button class="btn btn-secondary" type="submit" ' + A('global-search-btn') + '>Search</button></form>' : '';
    const today_ = fmtLong(today());
    let html;
    if (version === '1') {
      html = '<div class="app layout-side">' +
        '<aside class="sidebar"><div class="brand">' + ICON.logo + '<div><strong>SafeNest</strong><small>Insurance</small></div></div>' +
        '<nav class="side-nav" aria-label="Main navigation">' + links + '</nav>' +
        '<div class="side-foot"><div class="user-chip"><span class="avatar" data-sn="avatar">' + initials(u.name) + '</span><div><strong ' + A('user-name') + '>' + esc(u.name) + '</strong><span class="role-badge" ' + A('user-role') + '>' + esc(u.role) + '</span></div></div>' +
        '<button type="button" class="btn btn-ghost btn-block" ' + A('nav-logout') + '>' + ICON.out + ' Logout</button></div></aside>' +
        '<div class="main-col"><header class="topbar"><div class="page-head"><h1 ' + A('page-title') + '>' + esc(opts.title) + '</h1>' + (opts.subtitle ? '<p>' + esc(opts.subtitle) + '</p>' : '') + '</div>' + hardSearch +
        '<div class="topbar-right"><span class="muted">' + today_ + '</span><button type="button" class="icon-btn" aria-label="Notifications" data-sn="bell">' + ICON.bell + '<span class="dot"></span></button></div></header>' +
        '<main class="content" data-sn="main"></main>' + footer() + '</div></div>';
    } else {
      html = '<div class="app layout-top">' +
        '<header class="topnav"><div class="brand">' + ICON.logo + '<div><strong>SafeNest</strong><small>Insurance</small></div></div>' +
        '<nav class="top-links" aria-label="Primary">' + links + '</nav>' + hardSearch +
        '<div class="user-menu"><button type="button" class="user-menu-btn" aria-haspopup="menu" aria-expanded="false" ' + A('user-menu') + '><span class="avatar" data-sn="avatar">' + initials(u.name) + '</span><span class="um-name">' + esc(u.name.split(' ')[0]) + '</span>' + ICON.chev + '</button>' +
        '<div class="menu" role="menu" hidden data-sn="menu"><div class="menu-head"><strong ' + A('user-name') + '>' + esc(u.name) + '</strong><span class="role-badge" ' + A('user-role') + '>' + esc(u.role) + '</span><small>' + esc(u.branch) + '</small></div>' +
        '<a role="menuitem" href="' + link('settings.html') + '">My account</a><button type="button" role="menuitem" ' + A('nav-logout') + '>Sign out</button></div></div></header>' +
        '<div class="page-band"><div class="page-head"><h1 ' + A('page-title') + '>' + esc(opts.title) + '</h1>' + (opts.subtitle ? '<p>' + esc(opts.subtitle) + '</p>' : '') + '</div><span class="muted">' + today_ + '</span></div>' +
        '<main class="content" data-sn="main"></main>' + footer() + '</div>';
    }
    const { el, refs } = h(html);
    document.body.prepend(el);
    if (u.avatar) { refs.avatar.innerHTML = '<img src="' + u.avatar + '" alt="">'; }
    refs['nav-logout'].onclick = () => { setSession(null); flash(T('You have been logged out.', 'You are signed out.'), 'info'); go('index.html'); };
    if (refs['user-menu']) {
      const btn = refs['user-menu'];
      btn.onclick = e => { e.stopPropagation(); const open = refs.menu.hidden; refs.menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
      document.addEventListener('click', e => { if (!refs.menu.contains(e.target)) { refs.menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
    }
    if (refs.bell) refs.bell.onclick = () => toast('You have no new notifications.', 'info');
    if (refs.gs) refs.gs.addEventListener('submit', e => { e.preventDefault(); toast('Global search is being re-indexed. Please use the module search.', 'info'); });
    if (u.settings && u.settings.compact) document.body.classList.add('compact');
    return { main: refs.main, user: u };
  }

  function footer() {
    return '<footer class="app-footer"><span>© 2026 SafeNest Insurance Ltd. — fictitious company for test-automation demos.</span><span>Support: help@safenest.example · 1800-000-0000</span></footer>';
  }

  /** Small environment ribbon so testers always know which mode they're in. */
  function envBadge() {
    if (global.SN_NO_ENV || window.top !== window) return;
    const other = (k, v) => { const p = new URLSearchParams(location.search); p.set('level', level); p.set('version', version); p.set(k, v); p.delete('reset'); return location.pathname + '?' + p; };
    const { el, refs } = h('<div class="env-badge" aria-label="Test environment"><span>Test env</span>' +
      ['easy', 'medium', 'hard'].map(l => '<a href="' + other('level', l) + '" class="' + (l === level ? 'on' : '') + '">' + l + '</a>').join('') + '<i></i>' +
      ['1', '2'].map(v => '<a href="' + other('version', v) + '" class="' + (v === version ? 'on' : '') + '">v' + v + '</a>').join('') +
      '<i></i><button type="button" data-sn="reset">Reset data</button></div>');
    refs.reset.onclick = async () => {
      if (await confirmDialog('Reset demo data', 'This restores all seeded customers, policies and claims and signs you out. Continue?', 'Reset data', 'danger')) {
        db.reset(); try { sessionStorage.removeItem('sn_flash'); } catch (e) { /* ignore */ }
        go('index.html');
      }
    };
    document.body.appendChild(el);
  }

  function showFlash() {
    const f = ssGet('sn_flash');
    if (!f) return;
    try { sessionStorage.removeItem('sn_flash'); } catch (e) { /* ignore */ }
    try { const o = JSON.parse(f); toast(o.msg, o.kind); } catch (e) { /* ignore */ }
  }

  document.addEventListener('DOMContentLoaded', () => { envBadge(); showFlash(); });

  global.SN = {
    level, version, DELAY, A, N, T, h, bind, esc, slug, rid, idFor,
    money, fmtDate, fmtLong, parseDate, toISO, fromISO, today, addDays, age, MONTHS,
    db, session, setSession, currentUser, link, go, flash, requireAuth,
    api, spinner, setBusy, lazy, toast, modal, confirm: confirmDialog, shell, ICON, initials
  };
})(window);
