/* Module 2 — Dashboard */
(function () {
  'use strict';
  const SN = window.SN, { A, T, h, esc, level, version, money } = SN;
  const hr = new Date().getHours();
  const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const cu = SN.currentUser();
  const s = SN.shell({ page: 'dashboard', title: T('Dashboard', 'Overview'), subtitle: cu ? greet + ', ' + cu.name.split(' ')[0] + '. Here is your book of business.' : '' });
  if (!s) return;
  const { main, user } = s;
  const d = SN.db.data;
  const isMgr = user.role === 'Manager';
  const policies = isMgr ? d.policies : d.policies.filter(p => p.agent === user.username);
  const polIds = new Set(policies.map(p => p.id));
  const claims = isMgr ? d.claims : d.claims.filter(c => polIds.has(c.policyId));

  const kpis = [
    { key: 'kpi-active-policies', label: T('Active Policies', 'Policies in force'), icon: SN.ICON.shield, value: () => policies.filter(p => p.status === 'Active').length.toLocaleString('en-IN'), sub: '<span class="up">▲ 4.2%</span> vs last month', href: null },
    { key: 'kpi-premium', label: T('Premium Collected', 'Gross written premium'), icon: '₹', value: () => money(policies.filter(p => p.status === 'Active').reduce((a, p) => a + p.premium, 0)), sub: 'Active policies, incl. GST', href: null },
    { key: 'kpi-open-claims', label: T('Open Claims', 'Claims awaiting action'), icon: SN.ICON.file, value: () => claims.filter(c => c.status === 'Pending' || c.status === 'Under Review').length, sub: 'Pending + Under Review', href: 'claims.html' },
    isMgr
      ? { key: 'kpi-pending-approvals', label: T('Pending Approvals', 'Needs your approval'), icon: SN.ICON.bell, value: () => d.policies.filter(p => p.status === 'Pending Approval').length + d.claims.filter(c => c.status === 'Pending' && c.amount > 50000).length, sub: 'Policies + high-value claims', href: 'claims.html' }
      : { key: 'kpi-my-customers', label: T('My Customers', 'Clients assigned to me'), icon: SN.ICON.user, value: () => d.customers.filter(c => c.owner === user.username).length, sub: 'Assigned to you', href: 'customer.html' }
  ];
  if (version === '2') kpis.reverse();

  const quick = '<div class="quick">' +
    '<a class="btn btn-primary" href="' + SN.link('customer.html') + '" ' + A('quick-new-customer') + '>+ ' + T('New Customer', 'Add Client') + '</a>' +
    '<a class="btn btn-secondary" href="' + SN.link('policy.html') + '" ' + A('quick-new-policy') + '>+ ' + T('New Policy', 'Start a Quote') + '</a>' +
    '<a class="btn btn-secondary" href="' + SN.link('claims.html') + '" ' + A('quick-claims') + '>' + T('Review Claims', 'Go to Claims Desk') + '</a></div>';

  const tableCard = '<section class="card" ' + A('recent-policies') + '><div class="card-head"><div><h2>' + T('Recent Policies', 'Latest policy activity') + '</h2><p ' + A('policies-count') + '></p></div>' +
    '<div class="row"><input class="input" style="width:220px" type="search" placeholder="Filter by policy no. or customer" aria-label="' + T('Filter policies', 'Quick filter') + '" ' + A('policies-filter') + '><div data-sn="statusHost" style="width:190px"></div></div></div>' +
    '<div data-sn="tableHost"></div></section>';

  let html;
  if (version === '1') {
    html = '<div class="row" style="margin-bottom:20px"><div class="spacer"></div>' + quick + '</div><div class="kpis" data-sn="kpis"></div>' +
      '<div class="dash-grid">' + tableCard + '</div>';
  } else {
    html = '<div class="kpis" data-sn="kpis"></div><div class="dash-grid">' + tableCard +
      '<aside class="stack"><section class="card"><div class="card-head"><h3>Shortcuts</h3></div><div class="card-body">' + quick + '</div></section>' +
      '<section class="card"><div class="card-head"><h3>Recent activity</h3></div><div class="card-body"><ul class="timeline" data-sn="activity"></ul></div></section></aside></div>';
  }
  const { el, refs } = h(html);
  main.appendChild(el);

  // KPI cards
  kpis.forEach(k => {
    const card = h('<button type="button" class="card kpi" ' + A(k.key) + '><span class="kpi-label">' + esc(k.label) + '<span class="kpi-icon">' + k.icon + '</span></span>' +
      '<span class="kpi-value" data-sn="v">' + (level === 'hard' ? '<span class="skeleton skel-value"></span>' : '') + '</span><span class="kpi-sub">' + k.sub + '</span></button>');
    card.el.onclick = () => { if (k.href) SN.go(k.href); else document.querySelector('.dash-grid').scrollIntoView({ behavior: 'smooth' }); };
    refs.kpis.appendChild(card.el);
    SN.api(k.value).then(v => { card.refs.v.textContent = v; });
  });

  if (refs.activity) {
    const acts = d.claims.slice().sort((a, b) => b.filedDate.localeCompare(a.filedDate)).slice(0, 5);
    refs.activity.innerHTML = acts.map(c => '<li><div><b>' + esc(c.id) + '</b> ' + esc(c.history[c.history.length - 1].action) + '<small>' + SN.fmtLong(c.filedDate) + ' · ' + esc(c.customerName) + '</small></div></li>').join('');
  }

  // Policies table
  const status = SN.ui.dropdown({ key: 'policies-status-filter', label: 'Status', placeholder: 'All statuses', value: 'All',
    options: ['All', 'Active', 'Pending Approval', 'Expired', 'Cancelled'].map(v => ({ value: v, label: v === 'All' ? 'All statuses' : v })), onChange: () => { shown = 10; draw(); } });
  status.el.querySelector('.label-text').hidden = true;
  refs.statusHost.appendChild(status.el);

  let cols = [
    { k: 'id', label: 'Policy No.' }, { k: 'customerName', label: 'Customer' }, { k: 'type', label: 'Type' },
    { k: 'sumInsured', label: 'Sum Insured', num: true }, { k: 'premium', label: 'Premium', num: true },
    { k: 'startDate', label: 'Start Date' }, { k: 'status', label: 'Status' }
  ];
  if (version === '2') cols = [cols[6], cols[0], cols[1], cols[5], cols[2], cols[4], cols[3]];
  let sortKey = 'startDate', dir = -1, shown = 10, filterText = '';

  function cell(p, c) {
    switch (c.k) {
      case 'id': return '<td><button type="button" class="link-btn" ' + A('policy-link-' + p.id) + '>' + esc(p.id) + '</button></td>';
      case 'customerName': return '<td><span class="cell-strong">' + esc(p.customerName) + '</span><span class="cell-sub">' + esc(p.customerId) + '</span></td>';
      case 'sumInsured': case 'premium': return '<td class="num">' + money(p[c.k]) + '</td>';
      case 'startDate': return '<td>' + SN.fmtDate(p.startDate) + '</td>';
      case 'status': return '<td><span class="badge b-' + SN.slug(p.status) + '">' + esc(p.status) + '</span></td>';
      default: return '<td>' + esc(p[c.k]) + '</td>';
    }
  }
  function draw() {
    const st = status.get();
    const q = filterText.toLowerCase();
    let rows = policies.filter(p => (!st || st === 'All' || p.status === st) && (!q || p.id.toLowerCase().includes(q) || p.customerName.toLowerCase().includes(q)));
    rows.sort((a, b) => { const x = a[sortKey], y = b[sortKey]; return (x > y ? 1 : x < y ? -1 : 0) * dir; });
    const total = rows.length;
    rows = rows.slice(0, shown);
    refs['policies-count'].textContent = 'Showing ' + rows.length + ' of ' + total + ' ' + (total === 1 ? 'policy' : 'policies');
    const t = h('<div><div class="table-wrap"><table class="data" ' + A('policies-table') + '><thead><tr>' +
      cols.map(c => '<th class="sortable' + (c.num ? ' num' : '') + '" data-k="' + c.k + '" aria-sort="' + (sortKey === c.k ? (dir > 0 ? 'ascending' : 'descending') : 'none') + '">' + c.label + '<span class="sort-ind">' + (sortKey === c.k ? (dir > 0 ? '▲' : '▼') : '↕') + '</span></th>').join('') +
      '</tr></thead><tbody>' + (rows.length ? rows.map(p => '<tr ' + A('policy-row-' + p.id) + '>' + cols.map(c => cell(p, c)).join('') + '</tr>').join('')
        : '<tr><td colspan="' + cols.length + '"><div class="empty"><strong>No policies found</strong>Try a different filter.</div></td></tr>') +
      '</tbody></table></div>' + (total > shown ? '<div class="pager"><button type="button" class="btn btn-secondary btn-sm" ' + A('policies-show-more') + '>' + T('Show more', 'Load 10 more') + '</button></div>' : '') + '</div>');
    t.el.querySelectorAll('th.sortable').forEach(th => th.onclick = () => { const k = th.dataset.k; if (sortKey === k) dir = -dir; else { sortKey = k; dir = 1; } draw(); });
    t.el.querySelectorAll('.link-btn').forEach((b, i) => { b.onclick = () => openPolicy(rows[i]); });
    if (t.refs['policies-show-more']) t.refs['policies-show-more'].onclick = () => { shown += 10; draw(); };
    refs.tableHost.innerHTML = '';
    refs.tableHost.appendChild(t.el);
  }
  function openPolicy(p) {
    const cl = d.claims.filter(c => c.policyId === p.id);
    const body = h('<dl class="kv"><dt>Policy No.</dt><dd>' + esc(p.id) + '</dd><dt>Customer</dt><dd>' + esc(p.customerName) + ' (' + esc(p.customerId) + ')</dd><dt>Product</dt><dd>' + esc(p.type) + '</dd>' +
      '<dt>Sum insured</dt><dd>' + money(p.sumInsured) + '</dd><dt>Premium</dt><dd>' + money(p.premium) + ' · ' + esc(p.frequency) + '</dd><dt>Start date</dt><dd>' + SN.fmtLong(p.startDate) + '</dd>' +
      '<dt>Status</dt><dd><span class="badge b-' + SN.slug(p.status) + '">' + esc(p.status) + '</span></dd><dt>Agent</dt><dd>' + esc(p.agent) + '</dd><dt>Claims</dt><dd>' + (cl.length ? cl.map(c => esc(c.id)).join(', ') : 'None') + '</dd></dl>').el;
    SN.modal({ key: 'policy-details', title: 'Policy ' + p.id, content: body, width: 520, actions: [{ key: 'policy-details-close-btn', text: 'Close', onClick: c => c.close() }] });
  }

  refs['policies-filter'].addEventListener('input', e => { filterText = e.target.value.trim(); shown = 10; draw(); });
  SN.lazy(refs.tableHost, host => { host.innerHTML = SN.spinner('Loading policies…'); SN.api(() => null).then(draw); }, 'Policies table loads when scrolled into view');
})();
