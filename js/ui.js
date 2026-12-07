/* SafeNest UI components: inputs, custom dropdown, date picker, radios,
 * checkboxes, toggles, file upload, and the <sn-terms> web component
 * (rendered in an open shadow root on level=hard). */
(function (global) {
  'use strict';
  const { A, N, T, h, esc, slug, level, ICON } = global.SN;
  const REQ = '<span class="req" aria-hidden="true">*</span>';

  function field(el, errEl, get, set, focusEl, extra) {
    const f = {
      el, get, set,
      focus() { if (focusEl) { focusEl.scrollIntoView({ block: 'center' }); focusEl.focus(); } },
      error(msg) {
        errEl.textContent = msg || '';
        el.classList.toggle('has-error', !!msg);
        if (focusEl) focusEl.setAttribute('aria-invalid', msg ? 'true' : 'false');
      },
      show(v) { el.hidden = !v; if (!v) f.error(''); },
      get visible() { return !el.hidden && !el.closest('[hidden]'); }
    };
    return Object.assign(f, extra || {});
  }

  // ------------------------------------------------------------ text input
  function input(o) {
    const k = o.key;
    const inputHtml = '<input class="input" type="' + (o.type || 'text') + '" ' + A(k) + ' ' + N(k) +
      (o.placeholder ? ' placeholder="' + esc(o.placeholder) + '"' : '') + (o.maxlength ? ' maxlength="' + o.maxlength + '"' : '') +
      (o.inputmode ? ' inputmode="' + o.inputmode + '"' : '') + (o.readonly ? ' readonly' : '') + (o.min != null ? ' min="' + o.min + '"' : '') + (o.max != null ? ' max="' + o.max + '"' : '') +
      ' autocomplete="' + (o.autocomplete || 'off') + '"' + (o.value != null ? ' value="' + esc(o.value) + '"' : '') + '>';
    const { el, refs } = h('<div class="field ' + (o.cls || '') + '"><label class="field-label"><span class="label-text">' + esc(o.label) + (o.required ? REQ : '') + '</span>' +
      (o.prefix ? '<span class="input-group"><span class="prefix" aria-hidden="true">' + esc(o.prefix) + '</span>' + inputHtml + '</span>' : inputHtml) + '</label>' +
      (o.hint ? '<div class="field-hint">' + esc(o.hint) + '</div>' : '') + '<div class="field-error" role="alert" ' + A(k + '-error') + '></div></div>');
    const inp = refs[k];
    const f = field(el, refs[k + '-error'], () => inp.value.trim(), v => { inp.value = v == null ? '' : v; }, inp, { input: inp });
    if (o.uppercase) inp.addEventListener('input', () => { const p = inp.selectionStart; inp.value = inp.value.toUpperCase(); try { inp.setSelectionRange(p, p); } catch (e) { /* ignore */ } });
    if (o.digits) inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, ''); });
    inp.addEventListener('input', () => { f.error(''); if (o.onInput) o.onInput(inp.value); });
    if (o.onChange) inp.addEventListener('change', () => o.onChange(inp.value));
    return f;
  }

  function textarea(o) {
    const k = o.key;
    const { el, refs } = h('<div class="field ' + (o.cls || '') + '"><label class="field-label"><span class="label-text">' + esc(o.label) + (o.required ? REQ : '') + '</span>' +
      '<textarea class="input" rows="' + (o.rows || 3) + '" ' + A(k) + ' ' + N(k) + (o.maxlength ? ' maxlength="' + o.maxlength + '"' : '') + (o.placeholder ? ' placeholder="' + esc(o.placeholder) + '"' : '') + '></textarea></label>' +
      '<div class="field-meta"><div class="field-error" role="alert" ' + A(k + '-error') + '></div>' + (o.maxlength ? '<span class="counter" ' + A(k + '-counter') + '>0 / ' + o.maxlength + '</span>' : '') + '</div></div>');
    const ta = refs[k];
    const f = field(el, refs[k + '-error'], () => ta.value.trim(), v => { ta.value = v || ''; upd(); }, ta, { input: ta });
    function upd() { if (refs[k + '-counter']) refs[k + '-counter'].textContent = ta.value.length + ' / ' + o.maxlength; }
    ta.addEventListener('input', () => { upd(); f.error(''); });
    return f;
  }

  // --------------------------------------------------------- custom dropdown
  /** o: {key,label,options:[{value,label,sub}],placeholder,searchable,required,value,onChange,loadOptions()} */
  function dropdown(o) {
    const k = o.key;
    let options = o.options || [];
    let value = null;
    let loaded = !o.loadOptions;
    let loading = false;
    const { el, refs } = h('<div class="field ' + (o.cls || '') + '"><span class="label-text" data-sn="lbl">' + esc(o.label) + (o.required ? REQ : '') + '</span>' +
      '<div class="dd" data-sn="dd"><button type="button" class="input dd-trigger" aria-haspopup="listbox" aria-expanded="false" aria-label="' + esc(o.label) + '" ' + A(k) + '>' +
      '<span class="dd-value is-placeholder" data-sn="val">' + esc(o.placeholder || 'Select') + '</span>' + ICON.chev + '</button>' +
      '<div class="dd-panel" hidden data-sn="panel">' +
      (o.searchable ? '<div class="dd-search-wrap">' + ICON.search + '<input class="dd-search" type="text" placeholder="Type to search…" aria-label="Search ' + esc(o.label) + '" ' + A(k + '-search') + '></div>' : '') +
      '<ul class="dd-list" role="listbox" aria-label="' + esc(o.label) + ' options" data-sn="list"></ul></div></div>' +
      '<div class="field-error" role="alert" ' + A(k + '-error') + '></div></div>');
    const trig = refs[k], panel = refs.panel, list = refs.list, search = refs[k + '-search'];

    function labelOf(v) { const x = options.find(op => String(op.value) === String(v)); return x ? x.label : ''; }
    function render(filter) {
      list.innerHTML = '';
      if (!loaded) { list.innerHTML = '<li class="dd-empty">' + global.SN.spinner('Loading options…') + '</li>'; return; }
      const q = (filter || '').toLowerCase();
      const shown = options.filter(op => !q || op.label.toLowerCase().includes(q) || String(op.sub || '').toLowerCase().includes(q));
      if (!shown.length) { list.innerHTML = '<li class="dd-empty">No matches found</li>'; return; }
      shown.forEach(op => {
        const li = h('<li role="option" tabindex="-1" class="dd-option" aria-selected="' + (String(op.value) === String(value)) + '" ' + A(k + '-option-' + slug(op.value)) + '>' +
          '<span>' + esc(op.label) + '</span>' + (op.sub ? '<small>' + esc(op.sub) + '</small>' : '') + '</li>').el;
        li.addEventListener('click', () => { set(op.value); close(); trig.focus(); });
        li.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); li.click(); }
          else if (e.key === 'ArrowDown') { e.preventDefault(); (li.nextElementSibling || li).focus(); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); (li.previousElementSibling || search || li).focus(); }
          else if (e.key === 'Escape') { close(); trig.focus(); }
        });
        list.appendChild(li);
      });
    }
    function open() {
      if (trig.disabled) return;
      document.querySelectorAll('.dd-panel:not([hidden])').forEach(p => { if (p !== panel) p.dispatchEvent(new Event('sn-close')); });
      panel.hidden = false; trig.setAttribute('aria-expanded', 'true'); el.classList.add('open');
      if (search) search.value = '';
      render('');
      if (!loaded && !loading) {
        loading = true;
        global.SN.api(o.loadOptions).then(opts => { options = opts; loaded = true; loading = false; if (!panel.hidden) render(search ? search.value : ''); });
      }
      setTimeout(() => (search || list.querySelector('[aria-selected=true]') || list.querySelector('.dd-option') || trig).focus(), 10);
    }
    function close() { panel.hidden = true; trig.setAttribute('aria-expanded', 'false'); el.classList.remove('open'); }
    function set(v, silent) {
      const changed = String(v) !== String(value);
      value = v == null || v === '' ? null : v;
      const lab = value == null ? '' : labelOf(value);
      refs.val.textContent = lab || o.placeholder || 'Select';
      refs.val.classList.toggle('is-placeholder', !lab);
      f.error('');
      if (changed && !silent && o.onChange) o.onChange(value);
    }
    panel.addEventListener('sn-close', close);
    trig.addEventListener('click', () => (panel.hidden ? open() : close()));
    trig.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); open(); } if (e.key === 'Escape') close(); });
    refs.lbl.addEventListener('click', () => trig.focus());
    if (search) {
      search.addEventListener('input', () => render(search.value));
      search.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown') { e.preventDefault(); const f1 = list.querySelector('.dd-option'); if (f1) f1.focus(); }
        if (e.key === 'Enter') { e.preventDefault(); const f1 = list.querySelector('.dd-option'); if (f1) f1.click(); }
        if (e.key === 'Escape') { close(); trig.focus(); }
      });
    }
    document.addEventListener('mousedown', e => { if (!refs.dd.contains(e.target)) close(); });

    const f = field(el, refs[k + '-error'], () => value, set, trig, {
      trigger: trig,
      setOptions(opts, keep) { options = opts; loaded = true; if (!keep || !options.some(x => String(x.value) === String(value))) set(null, true); else set(value, true); },
      disable(d) { trig.disabled = !!d; if (d) close(); },
      label() { return labelOf(value); },
      get options() { return options; }
    });
    if (o.value != null) { if (!loaded) { options = o.preload || options; } set(o.value, true); }
    return f;
  }

  // ------------------------------------------------------------ date picker
  /** o: {key,label,required,min(),max(),yearFrom,yearTo,onChange,hint} — value format DD/MM/YYYY */
  function datepicker(o) {
    const k = o.key, SN = global.SN;
    const { el, refs } = h('<div class="field ' + (o.cls || '') + '"><div class="date-wrap"><label class="field-label"><span class="label-text">' + esc(o.label) + (o.required ? REQ : '') + '</span>' +
      '<input class="input" type="text" inputmode="numeric" maxlength="10" placeholder="DD/MM/YYYY" autocomplete="off" ' + A(k) + ' ' + N(k) + '></label>' +
      '<button type="button" class="date-btn" aria-label="Choose date" ' + A(k + '-calendar') + '>' + ICON.cal + '</button></div>' +
      '<div class="cal-pop" hidden data-sn="pop" role="dialog" aria-label="Calendar"></div>' +
      (o.hint ? '<div class="field-hint">' + esc(o.hint) + '</div>' : '') +
      '<div class="field-error" role="alert" ' + A(k + '-error') + '></div></div>');
    const inp = refs[k], pop = refs.pop;
    let view = null;
    const lim = fn => (typeof fn === 'function' ? fn() : fn) || null;

    function render() {
      const min = lim(o.min), max = lim(o.max);
      const y0 = o.yearFrom || (min ? min.getFullYear() : 1940), y1 = o.yearTo || (max ? max.getFullYear() : new Date().getFullYear() + 5);
      const y = view.getFullYear(), m = view.getMonth();
      const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
      const sel = SN.parseDate(inp.value);
      let grid = '';
      for (let i = 0; i < first; i++) grid += '<span></span>';
      for (let d = 1; d <= days; d++) {
        const dt = new Date(y, m, d);
        const dis = (min && dt < min) || (max && dt > max);
        const isSel = sel && dt.getTime() === sel.getTime();
        const isToday = dt.getTime() === SN.today().getTime();
        grid += '<button type="button" class="cal-day' + (isSel ? ' sel' : '') + (isToday ? ' today' : '') + '" data-d="' + d + '" aria-label="' + d + ' ' + SN.MONTHS[m] + ' ' + y + '"' + (dis ? ' disabled' : '') + ' ' + A(k + '-day-' + d) + '>' + d + '</button>';
      }
      let years = ''; for (let yy = y1; yy >= y0; yy--) years += '<option' + (yy === y ? ' selected' : '') + '>' + yy + '</option>';
      const r = h('<div><div class="cal-head"><button type="button" class="icon-btn" aria-label="Previous month" ' + A(k + '-prev') + '>‹</button>' +
        '<select aria-label="Month" ' + A(k + '-month') + '>' + SN.MONTHS.map((mn, i) => '<option value="' + i + '"' + (i === m ? ' selected' : '') + '>' + mn + '</option>').join('') + '</select>' +
        '<select aria-label="Year" ' + A(k + '-year') + '>' + years + '</select>' +
        '<button type="button" class="icon-btn" aria-label="Next month" ' + A(k + '-next') + '>›</button></div>' +
        '<div class="cal-dow"><span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span></div>' +
        '<div class="cal-grid" data-sn="grid">' + grid + '</div>' +
        '<div class="cal-foot"><button type="button" class="link-btn" ' + A(k + '-today') + '>Today</button><button type="button" class="link-btn" ' + A(k + '-clear') + '>Clear</button></div></div>');
      pop.innerHTML = ''; pop.appendChild(r.el);
      const R = r.refs;
      R[k + '-prev'].onclick = () => { view = new Date(y, m - 1, 1); render(); };
      R[k + '-next'].onclick = () => { view = new Date(y, m + 1, 1); render(); };
      R[k + '-month'].onchange = e => { view = new Date(y, +e.target.value, 1); render(); };
      R[k + '-year'].onchange = e => { view = new Date(+e.target.value, m, 1); render(); };
      R.grid.addEventListener('click', e => { const b = e.target.closest('.cal-day'); if (!b || b.disabled) return; pick(new Date(y, m, +b.dataset.d)); });
      R[k + '-today'].onclick = () => { const t = SN.today(); if ((min && t < min) || (max && t > max)) { view = t; render(); return; } pick(t); };
      R[k + '-clear'].onclick = () => { inp.value = ''; close(); changed(); };
    }
    function pick(d) { inp.value = SN.fmtDate(d); close(); f.error(''); changed(); inp.focus(); }
    function changed() { if (o.onChange) o.onChange(SN.parseDate(inp.value)); }
    function open() {
      document.querySelectorAll('.cal-pop:not([hidden])').forEach(p => { p.hidden = true; });
      const sel = SN.parseDate(inp.value), min = lim(o.min), max = lim(o.max);
      let base = sel || o.defaultView || SN.today();
      if (!sel && max && base > max) base = max;
      if (!sel && min && base < min) base = min;
      view = new Date(base.getFullYear(), base.getMonth(), 1);
      render(); pop.hidden = false;
    }
    function close() { pop.hidden = true; }
    refs[k + '-calendar'].addEventListener('click', e => { e.preventDefault(); pop.hidden ? open() : close(); });
    inp.addEventListener('input', e => {
      let v = inp.value.replace(/[^\d/]/g, '');
      if (e.inputType === 'insertText' && /^\d{2}$|^\d{2}\/\d{2}$/.test(v)) v += '/';
      inp.value = v; f.error('');
    });
    inp.addEventListener('change', changed);
    inp.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    document.addEventListener('mousedown', e => { if (!el.contains(e.target)) close(); });

    const f = field(el, refs[k + '-error'], () => inp.value.trim(), v => { inp.value = v ? (v instanceof Date ? SN.fmtDate(v) : v) : ''; }, inp, {
      input: inp,
      date() { return SN.parseDate(inp.value); },
      /** Standard validation. Returns error message or ''. */
      check(req, extra) {
        const raw = inp.value.trim();
        if (!raw) return req ? (o.label + ' is required') : '';
        const d = SN.parseDate(raw);
        if (!d) return 'Enter a valid date in DD/MM/YYYY format';
        const min = lim(o.min), max = lim(o.max);
        if (min && d < min) return o.minMsg || ('Date cannot be before ' + SN.fmtDate(min));
        if (max && d > max) return o.maxMsg || ('Date cannot be after ' + SN.fmtDate(max));
        return extra ? extra(d) || '' : '';
      }
    });
    return f;
  }

  // ------------------------------------------------------------- radios
  function radios(o) {
    const k = o.key, name = N(k, true);
    const opts = o.options.map(op => {
      const v = typeof op === 'string' ? op : op.value, lab = typeof op === 'string' ? op : op.label;
      return '<label class="radio' + (o.cards ? ' radio-card' : '') + '"><input type="radio" ' + name + ' value="' + esc(v) + '" ' + A(k + '-' + slug(v)) + '>' +
        (o.cards && op.icon ? '<span class="rc-icon" aria-hidden="true">' + op.icon + '</span>' : '<span class="radio-ui" aria-hidden="true"></span>') +
        '<span class="radio-text"><span>' + esc(lab) + '</span>' + (op.desc ? '<small>' + esc(op.desc) + '</small>' : '') + '</span></label>';
    }).join('');
    const { el, refs } = h('<fieldset class="field ' + (o.cls || '') + '" ' + A(k) + '><legend class="label-text">' + esc(o.label) + (o.required ? REQ : '') + '</legend>' +
      '<div class="radio-row' + (o.cards ? ' cards' : '') + '">' + opts + '</div><div class="field-error" role="alert" ' + A(k + '-error') + '></div></fieldset>');
    const inputs = () => Array.from(el.querySelectorAll('input[type=radio]'));
    const f = field(el, refs[k + '-error'], () => { const c = inputs().find(i => i.checked); return c ? c.value : ''; },
      v => { inputs().forEach(i => { i.checked = i.value === v; }); }, null, {
        focus() { const i = inputs()[0]; if (i) { i.scrollIntoView({ block: 'center' }); i.focus(); } },
        disableOption(v, d) { const i = inputs().find(x => x.value === v); if (i) { i.disabled = d; if (d && i.checked) i.checked = false; } }
      });
    el.addEventListener('change', () => { f.error(''); if (o.onChange) o.onChange(f.get()); });
    return f;
  }

  // ------------------------------------------------------------- checkboxes
  function checkboxes(o) {
    const k = o.key;
    const { el, refs } = h('<fieldset class="field ' + (o.cls || '') + '" ' + A(k) + '><legend class="label-text">' + esc(o.label) + (o.required ? REQ : '') + '</legend><div class="check-row" data-sn="row"></div>' +
      '<div class="field-error" role="alert" ' + A(k + '-error') + '></div></fieldset>');
    let opts = [];
    const f = field(el, refs[k + '-error'], () => Array.from(el.querySelectorAll('input:checked')).map(i => i.value),
      vals => { el.querySelectorAll('input').forEach(i => { i.checked = (vals || []).includes(i.value); }); }, null, {
        focus() { const i = el.querySelector('input'); if (i) { i.scrollIntoView({ block: 'center' }); i.focus(); } },
        setOptions(list) {
          const prev = f.get();
          opts = list;
          refs.row.innerHTML = list.map(op => {
            const v = typeof op === 'string' ? op : op.value, lab = typeof op === 'string' ? op : op.label;
            return '<label class="check"><input type="checkbox" value="' + esc(v) + '" ' + A(k + '-' + slug(v)) + (prev.includes(v) ? ' checked' : '') + (op.disabled ? ' disabled' : '') + '><span>' + esc(lab) + (op.note ? ' <small class="muted">' + esc(op.note) + '</small>' : '') + '</span></label>';
          }).join('');
          global.SN.bind(refs.row);
        }
      });
    f.setOptions(o.options || []);
    el.addEventListener('change', () => { f.error(''); if (o.onChange) o.onChange(f.get()); });
    return f;
  }

  function checkbox(o) {
    const k = o.key;
    const { el, refs } = h('<div class="field ' + (o.cls || '') + '"><label class="check"><input type="checkbox" ' + A(k) + ' ' + N(k) + '><span>' + (o.html || esc(o.label)) + (o.required ? REQ : '') + '</span></label>' +
      '<div class="field-error" role="alert" ' + A(k + '-error') + '></div></div>');
    const cb = refs[k];
    const f = field(el, refs[k + '-error'], () => cb.checked, v => { cb.checked = !!v; }, cb, { input: cb });
    cb.addEventListener('change', () => { f.error(''); if (o.onChange) o.onChange(cb.checked); });
    return f;
  }

  // ------------------------------------------------------------- toggle
  function toggle(o) {
    const k = o.key;
    const { el, refs } = h('<div class="toggle-row ' + (o.cls || '') + '"><label class="toggle"><span class="toggle-text"><span class="toggle-title">' + esc(o.label) + '</span>' + (o.desc ? '<small>' + esc(o.desc) + '</small>' : '') + '</span>' +
      '<span class="switch"><input type="checkbox" role="switch" ' + A(k) + ' ' + N(k) + (o.checked ? ' checked' : '') + '><span class="slider" aria-hidden="true"></span></span></label></div>');
    const cb = refs[k];
    cb.setAttribute('aria-checked', String(!!o.checked));
    cb.addEventListener('change', () => { cb.setAttribute('aria-checked', String(cb.checked)); if (o.onChange) o.onChange(cb.checked); });
    return { el, input: cb, get: () => cb.checked, set(v) { cb.checked = !!v; cb.setAttribute('aria-checked', String(!!v)); }, disable(d) { cb.disabled = !!d; el.classList.toggle('disabled', !!d); }, show(v) { el.hidden = !v; } };
  }

  // ------------------------------------------------------------- file upload
  function fileUpload(o) {
    const k = o.key;
    const { el, refs } = h('<div class="field ' + (o.cls || '') + '"><span class="label-text">' + esc(o.label) + (o.required ? REQ : '') + '</span>' +
      '<label class="dropzone" data-sn="zone"><input type="file" class="file-input" aria-label="' + esc(o.label) + '" ' + A(k) + (o.accept ? ' accept="' + o.accept + '"' : '') + (o.multiple ? ' multiple' : '') + '>' +
      '<span class="dz-inner">' + ICON.upload + '<span><strong>' + esc(T('Drag & drop files here', 'Drop your files here')) + '</strong> ' + T('or', 'or') + ' <span class="link">' + T('browse', 'choose from device') + '</span></span><small>' + esc(o.hint || '') + '</small></span></label>' +
      '<div class="field-error" role="alert" ' + A(k + '-error') + '></div></div>');
    const inp = refs[k], zone = refs.zone;
    const f = field(el, refs[k + '-error'], () => null, () => {}, inp, { input: inp });
    inp.addEventListener('change', () => { if (inp.files.length) o.onFiles(Array.from(inp.files)); inp.value = ''; });
    ['dragenter', 'dragover'].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.add('drag'); }));
    ['dragleave', 'drop'].forEach(ev => zone.addEventListener(ev, () => zone.classList.remove('drag')));
    zone.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer && e.dataTransfer.files.length) o.onFiles(Array.from(e.dataTransfer.files)); });
    return f;
  }

  // ------------------------------------------------- <sn-terms> web component
  const TERMS_CSS = ':host{display:block}.terms{border:1px solid #d5dde5;border-radius:10px;padding:14px 16px;background:#f8fafb;font:14px/1.5 Inter,system-ui,sans-serif;color:#1f2a37}' +
    '.check{display:flex;gap:10px;align-items:flex-start;cursor:pointer}.check input{width:18px;height:18px;margin-top:2px;accent-color:#0f766e}' +
    '.link-btn{background:none;border:0;color:#0f766e;font:inherit;font-weight:600;cursor:pointer;padding:0;margin-top:8px}.text{margin-top:8px;max-height:140px;overflow:auto;font-size:13px;color:#475467;background:#fff;border:1px solid #e4e7ec;border-radius:8px;padding:10px}' +
    '.err{color:#b42318;font-size:13px;margin-top:6px;min-height:0}.req{color:#b42318;margin-left:2px}';
  class SNTerms extends HTMLElement {
    connectedCallback() {
      if (this._ready) return;
      this._ready = true;
      const root = global.SN.level === 'hard' ? this.attachShadow({ mode: 'open' }) : this;
      root.innerHTML = (root !== this ? '<style>' + TERMS_CSS + '</style>' : '') +
        '<div class="terms"><label class="check"><input type="checkbox" ' + A('policy-terms') + '><span>' +
        esc(T('I confirm the details are accurate and the customer accepts the policy terms & conditions.', 'Customer has read and agreed to the policy wording and declarations.')) + '<span class="req" aria-hidden="true">*</span></span></label>' +
        '<button type="button" class="link-btn" ' + A('policy-terms-view') + '>' + esc(T('View terms & conditions', 'Read policy wording')) + '</button>' +
        '<div class="text" hidden data-sn="text">1. Cover begins on the policy start date after receipt of premium. 2. Pre-existing conditions are subject to waiting periods. 3. Claims must be intimated within 30 days. 4. Misrepresentation of material facts voids the policy. 5. Disputes are subject to Bengaluru jurisdiction.</div>' +
        '<div class="err field-error" role="alert" ' + A('policy-terms-error') + '></div></div>';
      const refs = global.SN.bind(root);
      this._cb = refs['policy-terms']; this._err = refs['policy-terms-error'];
      refs['policy-terms-view'].onclick = () => { refs.text.hidden = !refs.text.hidden; };
      this._cb.addEventListener('change', () => { this.error(''); this.dispatchEvent(new CustomEvent('terms-change', { bubbles: true, composed: true, detail: this._cb.checked })); });
    }
    get checked() { return !!(this._cb && this._cb.checked); }
    error(msg) { if (this._err) this._err.textContent = msg || ''; }
  }
  if (!customElements.get('sn-terms')) customElements.define('sn-terms', SNTerms);

  global.SN.ui = { input, textarea, dropdown, datepicker, radios, checkboxes, checkbox, toggle, fileUpload, REQ };
})(window);
