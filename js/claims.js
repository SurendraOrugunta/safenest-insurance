/* Module 5 — Claims: search, filter, sort, paginate, approve / reject */
(function () {
  'use strict';
  const SN = window.SN, { A, T, h, esc, level, version, ui, money } = SN;
  const s = SN.shell({ page: 'claims', title: T('Claims', 'Claims Desk'), subtitle: T('Search, review and settle customer claims.', 'Review incoming claims and record decisions.') });
  if (!s) return;
  const { main, user } = s;
  const isMgr = user.role === 'Manager';
  const LIMIT = 50000;

  const st = { q: '', status: 'All', type: 'All', from: null, to: null, sort: 'id', dir: 1, page: 1, size: Number((user.settings && user.settings.rowsPerPage) || 10) };

  // ---------- filters ----------
  const search = h('<div class="field"><label class="field-label"><span class="label-text">' + T('Search claims', 'Find a claim') + '</span>' +
    '<span class="search-box"><input class="input" type="search" placeholder="' + T('Claim ID, policy no. or customer name', 'e.g. CLM-1001 or customer name') + '" ' + A('claims-search') + '>' +
    '<button type="button" class="btn btn-primary" ' + A('claims-search-btn') + '>' + T('Search', 'Find') + '</button></span></label>' +
    '<div class="field-error" role="alert" ' + A('claims-search-error') + '></div></div>');
  const fStatus = ui.dropdown({ key: 'claims-status-filter', label: 'Status', value: 'All', options: ['All', 'Pending', 'Under Review', 'Approved', 'Rejected'].map(v => ({ value: v, label: v === 'All' ? 'All statuses' : v })), onChange: v => { st.status = v || 'All'; apply(); } });
  const fType = ui.dropdown({ key: 'claims-type-filter', label: T('Claim type', 'Product'), value: 'All', options: ['All', 'Motor', 'Health', 'Home', 'Life'].map(v => ({ value: v, label: v === 'All' ? 'All types' : v })), onChange: v => { st.type = v || 'All'; apply(); } });
  const fFrom = ui.datepicker({ key: 'claims-from-date', label: T('Incident from', 'From date'), yearFrom: 2024, max: () => SN.today(), onChange: () => dateApply() });
  const fTo = ui.datepicker({ key: 'claims-to-date', label: T('Incident to', 'To date'), yearFrom: 2024, max: () => SN.today(), onChange: () => dateApply() });
  const resetBtn = h('<button type="button" class="btn btn-secondary" ' + A('claims-reset-filters') + '>' + T('Reset filters', 'Clear all') + '</button>').el;

  const filtersHtml = '<div class="filters" data-sn="filters"></div>';
  const resultsHtml = '<section class="card"><div class="results-bar"><span ' + A('claims-results-count') + ' aria-live="polite"></span>' +
    '<div class="row"><button type="button" class="btn btn-secondary btn-sm" ' + A('claims-export') + '>' + T('Export CSV', 'Download CSV') + '</button></div></div>' +
    '<div data-sn="tableHost"></div><div class="pager" data-sn="pager"></div></section>';
  const roleNote = '<div class="notice" style="margin-bottom:16px" ' + A('claims-role-note') + '>' + (isMgr ? 'You can approve or reject claims of any amount.' : 'As an Agent you can approve or reject claims up to ' + money(LIMIT) + '. Higher claims need Manager approval.') + '</div>';
  const { el, refs } = h('<div>' + roleNote + (version === '1'
    ? '<div class="claims-layout"><section class="card">' + filtersHtml + '</section>' + resultsHtml + '</div>'
    : '<div class="claims-layout"><section class="card"><div class="card-head"><h3>Filters</h3></div>' + filtersHtml + '</section>' + resultsHtml + '</div>') + '</div>');
  main.appendChild(el);
  [search.el, fStatus.el, fType.el, fFrom.el, fTo.el, resetBtn].forEach(x => refs.filters.appendChild(x));
  if (version === '1') resetBtn.style.alignSelf = 'end';

  const qInput = search.refs['claims-search'], qErr = search.refs['claims-search-error'];
  function doSearch() {
    const v = qInput.value.trim();
    if (v.length === 1) { qErr.textContent = 'Enter at least 2 characters to search'; search.el.classList.add('has-error'); return; }
    qErr.textContent = ''; search.el.classList.remove('has-error');
    st.q = v; apply();
  }
  search.refs['claims-search-btn'].onclick = doSearch;
  qInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); doSearch(); } });
  qInput.addEventListener('search', () => { if (!qInput.value) { st.q = ''; apply(); } }); // native clear (x)
  function dateApply() {
    fFrom.error(''); fTo.error('');
    const e1 = fFrom.check(false), e2 = fTo.check(false);
    if (e1) fFrom.error(e1);
    if (e2) fTo.error(e2);
    if (e1 || e2) return;
    const a = fFrom.date(), b = fTo.date();
    if (a && b && a > b) { fTo.error('To date must be on or after the From date'); return; }
    st.from = a; st.to = b; apply();
  }
  resetBtn.onclick = () => {
    qInput.value = ''; qErr.textContent = ''; search.el.classList.remove('has-error');
    fStatus.set('All', true); fType.set('All', true); fFrom.set(''); fTo.set(''); fFrom.error(''); fTo.error('');
    Object.assign(st, { q: '', status: 'All', type: 'All', from: null, to: null, page: 1, sort: 'id', dir: 1 });
    apply();
  };

  // ---------- data ----------
  function filtered() {
    const q = st.q.toLowerCase();
    return SN.db.data.claims.filter(c =>
      (!q || c.id.toLowerCase().includes(q) || c.policyId.toLowerCase().includes(q) || c.customerName.toLowerCase().includes(q)) &&
      (st.status === 'All' || c.status === st.status) && (st.type === 'All' || c.type === st.type) &&
      (!st.from || SN.fromISO(c.incidentDate) >= st.from) && (!st.to || SN.fromISO(c.incidentDate) <= st.to)
    ).sort((a, b) => { const x = a[st.sort], y = b[st.sort]; return (x > y ? 1 : x < y ? -1 : 0) * st.dir; });
  }
  let seq = 0;
  function apply(keepPage) {
    if (!keepPage) st.page = 1;
    const my = ++seq;
    if (level === 'hard' || level === 'medium') refs.tableHost.innerHTML = SN.spinner('Fetching claims…');
    SN.api(filtered).then(rows => { if (my === seq) draw(rows); });
  }

  // ---------- table ----------
  let cols = [
    { k: 'id', label: 'Claim ID', sort: true }, { k: 'policyId', label: 'Policy No.' }, { k: 'customerName', label: 'Customer', sort: true },
    { k: 'type', label: 'Type' }, { k: 'incidentDate', label: 'Incident Date', sort: true }, { k: 'amount', label: 'Claimed Amount', sort: true, num: true },
    { k: 'status', label: 'Status', sort: true }, { k: 'actions', label: 'Actions' }
  ];
  if (version === '2') cols = [cols[7], cols[0], cols[2], cols[1], cols[6], cols[5], cols[3], cols[4]];
  const actionable = c => c.status === 'Pending' || c.status === 'Under Review';
  const canDecide = c => isMgr || c.amount <= LIMIT;

  function cell(c, col) {
    switch (col.k) {
      case 'id': return '<td class="cell-strong">' + esc(c.id) + '</td>';
      case 'customerName': return '<td>' + esc(c.customerName) + '</td>';
      case 'incidentDate': return '<td>' + SN.fmtDate(c.incidentDate) + '</td>';
      case 'amount': return '<td class="num">' + money(c.amount) + '</td>';
      case 'status': return '<td><span class="badge b-' + SN.slug(c.status) + '">' + esc(c.status) + '</span></td>';
      case 'actions': {
        let a = '<button type="button" class="btn btn-secondary btn-sm" data-act="view" ' + A('claims-view-' + c.id) + '>' + T('View', 'Details') + '</button>';
        if (actionable(c)) {
          const dis = canDecide(c) ? '' : ' disabled title="Requires Manager approval"';
          a += '<button type="button" class="btn btn-success btn-sm" data-act="approve"' + dis + ' ' + A('claims-approve-' + c.id) + '>' + T('Approve', 'Accept') + '</button>' +
            '<button type="button" class="btn btn-danger btn-sm" data-act="reject"' + dis + ' ' + A('claims-reject-' + c.id) + '>' + T('Reject', 'Decline') + '</button>';
        }
        return '<td><div class="actions">' + a + '</div>' + (actionable(c) && !canDecide(c) ? '<span class="limit-note">Manager approval required</span>' : '') + '</td>';
      }
      default: return '<td>' + esc(c[col.k]) + '</td>';
    }
  }
  let lastRows = [];
  function draw(rows) {
    lastRows = rows;
    const total = rows.length, pages = Math.max(1, Math.ceil(total / st.size));
    if (st.page > pages) st.page = pages;
    const start = (st.page - 1) * st.size, slice = rows.slice(start, start + st.size);
    refs['claims-results-count'].textContent = total ? 'Showing ' + (start + 1) + '–' + (start + slice.length) + ' of ' + total + ' claim' + (total === 1 ? '' : 's') : '0 claims found';
    const t = h('<div class="table-wrap"><table class="data" ' + A('claims-table') + '><thead><tr>' + cols.map(c =>
      '<th class="' + (c.sort ? 'sortable' : '') + (c.num ? ' num' : '') + '" data-k="' + c.k + '" aria-sort="' + (st.sort === c.k ? (st.dir > 0 ? 'ascending' : 'descending') : 'none') + '">' + c.label + (c.sort ? '<span class="sort-ind">' + (st.sort === c.k ? (st.dir > 0 ? '▲' : '▼') : '↕') + '</span>' : '') + '</th>').join('') +
      '</tr></thead><tbody>' + (slice.length ? slice.map(c => '<tr data-id="' + c.id + '" ' + A('claims-row-' + c.id) + '>' + cols.map(col => cell(c, col)).join('') + '</tr>').join('')
        : '<tr><td colspan="' + cols.length + '"><div class="empty" ' + A('claims-empty') + '><strong>No claims match your search</strong>Try changing the filters or search term.</div></td></tr>') + '</tbody></table></div>');
    t.el.querySelectorAll('th.sortable').forEach(th => th.onclick = () => { const k = th.dataset.k; if (st.sort === k) st.dir = -st.dir; else { st.sort = k; st.dir = 1; } apply(); });
    t.el.querySelectorAll('tr[data-id]').forEach(tr => {
      const id = tr.dataset.id;
      tr.removeAttribute('data-id');
      tr.querySelectorAll('[data-act]').forEach(b => {
        const act = b.dataset.act;
        b.removeAttribute('data-act');
        b.onclick = () => { const c = SN.db.data.claims.find(x => x.id === id); if (act === 'view') view(c); else decide(c, act); };
      });
    });
    refs.tableHost.innerHTML = ''; refs.tableHost.appendChild(t.el);
    drawPager(total, pages);
  }
  function drawPager(total, pages) {
    const p = st.page;
    const nums = [];
    for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - p) <= 1) nums.push(i); else if (nums[nums.length - 1] !== '…') nums.push('…');
    const pg = h('<div class="row" style="width:100%"><div class="row"><span class="inline-label">' + T('Rows per page', 'Show') + '</span><div data-sn="size"></div></div><div class="spacer"></div>' +
      '<button type="button" class="page-btn" ' + A('claims-prev-page') + (p <= 1 ? ' disabled' : '') + '>' + T('Previous', '‹ Prev') + '</button>' +
      '<div class="pages">' + nums.map(n => n === '…' ? '<span class="page-gap">…</span>' : '<button type="button" class="page-btn" data-p="' + n + '" aria-label="Page ' + n + '"' + (n === p ? ' aria-current="page"' : '') + ' ' + A('claims-page-' + n) + '>' + n + '</button>').join('') + '</div>' +
      '<button type="button" class="page-btn" ' + A('claims-next-page') + (p >= pages ? ' disabled' : '') + '>' + T('Next', 'Next ›') + '</button></div>');
    const size = ui.dropdown({ key: 'claims-page-size', label: 'Rows per page', value: String(st.size), options: ['10', '25', '50'].map(v => ({ value: v, label: v })), onChange: v => { st.size = Number(v); apply(); } });
    size.el.querySelector('.label-text').hidden = true;
    pg.refs.size.appendChild(size.el);
    pg.refs['claims-prev-page'].onclick = () => { st.page--; draw(lastRows); };
    pg.refs['claims-next-page'].onclick = () => { st.page++; draw(lastRows); };
    pg.el.querySelectorAll('[data-p]').forEach(b => { const n = Number(b.dataset.p); b.removeAttribute('data-p'); b.onclick = () => { st.page = n; draw(lastRows); }; });
    refs.pager.innerHTML = ''; refs.pager.appendChild(pg.el);
    refs.pager.hidden = total === 0;
  }

  // ---------- view ----------
  function view(c) {
    const body = h('<div class="stack"><dl class="kv"><dt>Claim ID</dt><dd>' + esc(c.id) + '</dd><dt>Policy No.</dt><dd>' + esc(c.policyId) + '</dd><dt>Customer</dt><dd>' + esc(c.customerName) + '</dd>' +
      '<dt>Type</dt><dd>' + esc(c.type) + '</dd><dt>Description</dt><dd>' + esc(c.description) + '</dd><dt>Incident date</dt><dd>' + SN.fmtLong(c.incidentDate) + '</dd><dt>Filed on</dt><dd>' + SN.fmtLong(c.filedDate) + '</dd>' +
      '<dt>Claimed amount</dt><dd>' + money(c.amount) + '</dd><dt>Status</dt><dd><span class="badge b-' + SN.slug(c.status) + '" ' + A('claim-detail-status') + '>' + esc(c.status) + '</span></dd>' +
      (c.approvedAmount ? '<dt>Approved amount</dt><dd>' + money(c.approvedAmount) + '</dd>' : '') + (c.rejectReason ? '<dt>Rejection reason</dt><dd>' + esc(c.rejectReason) + '</dd>' : '') + '</dl>' +
      '<div><h3 style="margin-bottom:10px">History</h3><ul class="timeline">' + c.history.map(x => '<li><div>' + esc(x.action) + '<small>' + SN.fmtLong(x.at) + ' · ' + esc(x.by) + '</small></div></li>').join('') + '</ul></div></div>').el;
    SN.modal({ key: 'claim-details', title: T('Claim details', 'Claim summary') + ' — ' + c.id, content: body, width: 600, actions: [{ key: 'claim-details-close-btn', text: 'Close', onClick: m => m.close() }] });
  }

  // ---------- approve / reject ----------
  function finish(c, action, data, m) {
    try {
      const upd = SN.applyClaimDecision(c.id, action, data, user);
      m.close();
      SN.toast('Claim ' + upd.id + ' ' + (action === 'approve' ? 'approved for ' + money(upd.approvedAmount) : 'rejected') + '.', action === 'approve' ? 'success' : 'warn');
      apply(true);
    } catch (e) { m.close(); SN.toast(e.message, 'error'); apply(true); }
  }
  function decide(c, action) {
    const title = (action === 'approve' ? T('Approve claim', 'Accept claim') : T('Reject claim', 'Decline claim')) + ' ' + c.id;
    if (level === 'hard') {
      const src = SN.link('claim-review.html', { claim: c.id, action });
      const frame = h('<iframe class="claim-frame" title="Claim decision form" src="' + src + '"></iframe>').el;
      const m = SN.modal({ key: action + '-modal', title, content: frame, width: 620 });
      m.body.style.padding = '0';
      function onMsg(e) {
        if (e.source !== frame.contentWindow || !e.data || e.data.type !== 'sn-claim') return;
        window.removeEventListener('message', onMsg);
        if (e.data.cancel) { m.close(); return; }
        setTimeout(() => finish(c, action, e.data.data, m), 0);
      }
      window.addEventListener('message', onMsg);
      return;
    }
    const form = SN.claimForm(c, action);
    SN.modal({
      key: action + '-modal', title, content: form.el, width: 560,
      actions: [
        { key: action + '-cancel', text: 'Cancel', onClick: m => m.close() },
        { key: action + '-confirm', text: action === 'approve' ? T('Confirm Approval', 'Accept & settle') : T('Confirm Rejection', 'Decline claim'), kind: action === 'approve' ? 'success' : 'danger',
          onClick: (m, b) => { const data = form.collect(); if (!data) return; SN.setBusy(b, true, 'Saving…'); SN.api(() => null).then(() => finish(c, action, data, m)); } }
      ]
    });
  }

  // ---------- export ----------
  refs['claims-export'].onclick = () => {
    const rows = [['Claim ID', 'Policy No', 'Customer', 'Type', 'Incident Date', 'Claimed Amount', 'Status']].concat(lastRows.map(c => [c.id, c.policyId, c.customerName, c.type, SN.fmtDate(c.incidentDate), c.amount, c.status]));
    const csv = rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'safenest-claims-' + SN.toISO(SN.today()) + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    SN.toast('Exported ' + lastRows.length + ' claims.', 'info');
  };

  apply();
})();
