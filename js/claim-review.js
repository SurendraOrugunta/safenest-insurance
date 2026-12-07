/* Claim decision form rendered inside an iframe (level=hard). Posts the result to the parent page. */
(function () {
  'use strict';
  const SN = window.SN, { A, T, h, esc } = SN;
  const p = new URLSearchParams(location.search);
  const action = p.get('action') === 'reject' ? 'reject' : 'approve';
  const claim = SN.db.data.claims.find(c => c.id === p.get('claim'));
  const send = msg => window.parent.postMessage(Object.assign({ type: 'sn-claim' }, msg), location.origin === 'null' ? '*' : location.origin);
  if (!claim) { document.body.innerHTML = '<p class="empty">Claim not found.</p>'; return; }
  const form = SN.claimForm(claim, action);
  const { el, refs } = h('<form class="iframe-form" novalidate><div data-sn="body"></div><div class="form-actions" style="margin:20px -22px -20px">' +
    '<button type="button" class="btn btn-secondary" ' + A(action + '-cancel') + '>Cancel</button>' +
    '<button type="submit" class="btn ' + (action === 'approve' ? 'btn-success' : 'btn-danger') + '" ' + A(action + '-confirm') + '>' +
    (action === 'approve' ? T('Confirm Approval', 'Accept & settle') : T('Confirm Rejection', 'Decline claim')) + '</button></div></form>');
  refs.body.appendChild(form.el);
  document.body.appendChild(el);
  refs[action + '-cancel'].onclick = () => send({ cancel: true });
  el.addEventListener('submit', e => {
    e.preventDefault();
    const data = form.collect();
    if (!data) return;
    const b = refs[action + '-confirm'];
    SN.setBusy(b, true, 'Saving…');
    SN.api(() => null).then(() => send({ data }));
  });
  document.title = esc(claim.id) + ' decision';
})();
