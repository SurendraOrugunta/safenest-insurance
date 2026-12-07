/* Claim approve / reject form — shared by the claims modal (easy/medium)
 * and the claim-review.html iframe (hard). */
(function () {
  'use strict';
  const SN = window.SN, { A, T, h, esc, ui, money } = SN;

  /** Returns {el, collect()} — collect() validates and returns data or null. */
  SN.claimForm = function (claim, action) {
    const head = h('<div class="notice" ' + A('decision-claim-summary') + '><span><b>' + esc(claim.id) + '</b> · ' + esc(claim.customerName) + ' · ' + esc(claim.type) +
      ' · Claimed <b>' + money(claim.amount) + '</b></span></div>').el;
    const wrap = h('<div class="stack"></div>').el;
    wrap.appendChild(head);
    const f = {};
    if (action === 'approve') {
      f.amount = ui.input({ key: 'approve-amount', label: T('Approved amount (₹)', 'Settlement amount (₹)'), required: true, type: 'number', inputmode: 'numeric', min: 1, value: claim.amount, hint: 'Cannot exceed the claimed amount of ' + money(claim.amount) });
      f.mode = ui.dropdown({ key: 'approve-payment-mode', label: 'Payment mode', required: true, placeholder: 'Select mode', options: [{ value: 'NEFT', label: 'NEFT to registered bank account' }, { value: 'Cheque', label: 'Cheque' }, { value: 'Cashless', label: 'Cashless (network partner)' }] });
      f.remarks = ui.textarea({ key: 'approve-remarks', label: 'Remarks', maxlength: 250, rows: 2 });
      f.verified = ui.checkbox({ key: 'approve-verified', required: true, label: T('I have verified the claim documents and survey report.', 'Documents and surveyor report verified.') });
      [f.amount, f.mode, f.remarks, f.verified].forEach(x => wrap.appendChild(x.el));
    } else {
      f.reason = ui.dropdown({ key: 'reject-reason', label: T('Rejection reason', 'Reason for declining'), required: true, placeholder: 'Select a reason',
        options: ['Policy lapsed', 'Not covered under policy', 'Insufficient documents', 'Fraud suspected', 'Duplicate claim', 'Other'].map(v => ({ value: v, label: v })),
        onChange: v => f.siu.show(v === 'Fraud suspected') });
      f.comments = ui.textarea({ key: 'reject-comments', label: T('Comments to customer', 'Explanation for the customer'), required: true, maxlength: 500, rows: 4, placeholder: 'Minimum 20 characters' });
      f.siu = ui.checkbox({ key: 'reject-siu', label: 'Refer this claim to the Special Investigation Unit (SIU)' });
      f.siu.show(false);
      [f.reason, f.comments, f.siu].forEach(x => wrap.appendChild(x.el));
    }
    function collect() {
      let bad = 0;
      const err = (x, m) => { x.error(m); if (m) bad++; };
      if (action === 'approve') {
        const raw = f.amount.get(), n = Number(raw);
        if (raw === '') err(f.amount, 'Approved amount is required');
        else if (!Number.isFinite(n) || n <= 0) err(f.amount, 'Approved amount must be greater than zero');
        else if (!Number.isInteger(n)) err(f.amount, 'Enter the amount in whole rupees');
        else if (n > claim.amount) err(f.amount, 'Approved amount cannot exceed the claimed amount (' + money(claim.amount) + ')');
        if (!f.mode.get()) err(f.mode, 'Select a payment mode');
        if (!f.verified.get()) err(f.verified, 'Please confirm the documents have been verified');
        return bad ? null : { approvedAmount: n, mode: f.mode.get(), remarks: f.remarks.get() };
      }
      if (!f.reason.get()) err(f.reason, 'Select a rejection reason');
      const c = f.comments.get();
      if (!c) err(f.comments, 'Comments are required');
      else if (c.length < 20) err(f.comments, 'Comments must be at least 20 characters (' + c.length + '/20)');
      return bad ? null : { reason: f.reason.get(), comments: c, siu: f.siu.get() };
    }
    return { el: wrap, collect, fields: f };
  };

  /** Persist a decision. Returns the updated claim. */
  SN.applyClaimDecision = function (id, action, data, user) {
    const c = SN.db.data.claims.find(x => x.id === id);
    if (!c) throw new Error('Claim not found');
    if (!['Pending', 'Under Review'].includes(c.status)) throw new Error('Claim ' + id + ' has already been ' + c.status.toLowerCase() + '.');
    if (user.role !== 'Manager' && c.amount > 50000) throw new Error('Claims above ₹50,000 require Manager approval.');
    const at = SN.toISO(SN.today());
    if (action === 'approve') {
      c.status = 'Approved'; c.approvedAmount = data.approvedAmount; c.paymentMode = data.mode;
      c.history.push({ at, by: user.name, action: 'Approved ' + money(data.approvedAmount) + (data.remarks ? ' — ' + data.remarks : '') });
    } else {
      c.status = 'Rejected'; c.rejectReason = data.reason; c.rejectComments = data.comments;
      c.history.push({ at, by: user.name, action: 'Rejected — ' + data.reason + (data.siu ? ' (referred to SIU)' : '') });
    }
    SN.db.save();
    return c;
  };
})();
