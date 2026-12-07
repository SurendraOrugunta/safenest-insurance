/* Module 3 — Create Customer */
(function () {
  'use strict';
  const SN = window.SN, { A, T, h, esc, level, version, ui } = SN;
  const s = SN.shell({ page: 'customer', title: T('Create Customer', 'Add New Client'), subtitle: T('Capture KYC, contact and nominee details for a new customer.', 'Onboard a client before issuing a policy.') });
  if (!s) return;
  const { main, user } = s;

  const STATES = ['Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
  const opt = a => a.map(v => ({ value: v, label: v }));
  const NAME_RE = /^[A-Za-z][A-Za-z '\-]{1,39}$/;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const MOBILE_RE = /^[6-9]\d{9}$/;
  const PAN_RE = /^[A-Z]{5}\d{4}[A-Z]$/;
  const PIN_RE = /^[1-9]\d{5}$/;

  // ---------- fields ----------
  const F = {};
  F.title = ui.dropdown({ key: 'customer-title', label: 'Title', placeholder: 'Select', options: opt(['Mr', 'Ms', 'Mrs', 'Dr']) });
  F.firstName = ui.input({ key: 'customer-first-name', label: 'First name', required: true, maxlength: 40, autocomplete: 'given-name' });
  F.middleName = ui.input({ key: 'customer-middle-name', label: 'Middle name', maxlength: 40 });
  F.lastName = ui.input({ key: 'customer-last-name', label: 'Last name', required: true, maxlength: 40, autocomplete: 'family-name' });
  F.dob = ui.datepicker({ key: 'customer-dob', label: 'Date of birth', required: true, yearFrom: 1925, max: () => SN.today(), maxMsg: 'Date of birth cannot be in the future', defaultView: new Date(1990, 0, 1) });
  F.gender = ui.radios({ key: 'customer-gender', label: 'Gender', required: true, options: ['Male', 'Female', 'Other'] });
  F.marital = ui.dropdown({ key: 'customer-marital-status', label: 'Marital status', placeholder: 'Select status', options: opt(['Single', 'Married', 'Divorced', 'Widowed']) });

  F.email = ui.input({ key: 'customer-email', label: T('Email address', 'Email'), type: 'email', required: true, placeholder: 'name@example.com', maxlength: 80 });
  F.mobile = ui.input({ key: 'customer-mobile', label: T('Mobile number', 'Primary mobile'), required: true, prefix: '+91', maxlength: 10, inputmode: 'numeric', digits: true, placeholder: '10-digit mobile' });
  F.altMobile = ui.input({ key: 'customer-alt-mobile', label: 'Alternate mobile', prefix: '+91', maxlength: 10, inputmode: 'numeric', digits: true });
  F.contactPrefs = ui.checkboxes({ key: 'customer-contact-pref', label: T('Preferred communication', 'Contact me via'), required: true, options: ['Email', 'SMS', 'WhatsApp'] });

  F.address1 = ui.input({ key: 'customer-address1', label: 'Address line 1', required: true, maxlength: 100, placeholder: 'House / flat no., street' });
  F.address2 = ui.input({ key: 'customer-address2', label: 'Address line 2', maxlength: 100, placeholder: 'Area, landmark (optional)' });
  F.city = ui.input({ key: 'customer-city', label: 'City', required: true, maxlength: 40 });
  F.state = ui.dropdown({ key: 'customer-state', label: 'State', required: true, placeholder: 'Select state', searchable: true, loadOptions: () => opt(STATES) });
  F.pin = ui.input({ key: 'customer-pin', label: 'PIN code', required: true, maxlength: 6, inputmode: 'numeric', digits: true });

  F.pan = ui.input({ key: 'customer-pan', label: 'PAN', required: true, maxlength: 10, uppercase: true, placeholder: 'ABCDE1234F', hint: '5 letters, 4 digits, 1 letter' });
  F.occupation = ui.dropdown({ key: 'customer-occupation', label: 'Occupation', required: true, placeholder: 'Select occupation', options: opt(['Salaried', 'Self-employed', 'Business', 'Student', 'Retired', 'Homemaker', 'Other']), onChange: v => { F.employer.show(v === 'Salaried'); F.occOther.show(v === 'Other'); } });
  F.employer = ui.input({ key: 'customer-employer', label: 'Employer name', required: true, maxlength: 80 });
  F.occOther = ui.input({ key: 'customer-occupation-other', label: 'Please specify occupation', required: true, maxlength: 60 });
  F.income = ui.dropdown({ key: 'customer-income', label: 'Annual income', required: true, placeholder: 'Select range', options: opt(['Below ₹3 lakh', '₹3–6 lakh', '₹6–12 lakh', '₹12–25 lakh', 'Above ₹25 lakh']) });
  F.employer.show(false); F.occOther.show(false);

  F.consent = ui.checkbox({ key: 'customer-consent', required: true, label: 'I confirm that the customer has consented to SafeNest storing and processing their personal data for policy servicing.' });

  // Nominee fields are created lazily (hard level loads the section on scroll)
  let nominee = null;
  function buildNominee(host) {
    nominee = {};
    nominee.name = ui.input({ key: 'nominee-name', label: 'Nominee full name', maxlength: 80 });
    nominee.rel = ui.dropdown({ key: 'nominee-relationship', label: 'Relationship', placeholder: 'Select relationship', options: opt(['Spouse', 'Son', 'Daughter', 'Father', 'Mother', 'Brother', 'Sister', 'Other']) });
    nominee.dob = ui.datepicker({ key: 'nominee-dob', label: 'Nominee date of birth', yearFrom: 1925, max: () => SN.today(), maxMsg: 'Date of birth cannot be in the future',
      onChange: d => { const minor = !!d && SN.age(d) < 18; nominee.appointee.show(minor); nominee.minorNote.hidden = !minor; } });
    nominee.appointee = ui.input({ key: 'nominee-appointee', label: 'Appointee name (guardian)', required: true, maxlength: 80 });
    nominee.appointee.show(false);
    nominee.minorNote = h('<div class="notice warn span-all" hidden>Nominee is a minor. An appointee (guardian) is required to receive benefits on their behalf.</div>').el;
    const g = h('<div class="grid"></div>').el;
    [nominee.name.el, nominee.rel.el, nominee.dob.el, nominee.minorNote, nominee.appointee.el].forEach(x => g.appendChild(x));
    host.appendChild(g);
  }

  // ---------- layout ----------
  const sec = (key, no, title, sub) => '<section class="form-section" ' + A(key) + '><div class="section-title"><span class="step-no">' + no + '</span><div><h2>' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div></div><div class="grid" data-sn="' + key + '-grid"></div></section>';
  const personal = sec('section-personal', 1, T('Personal details', 'About the client'), 'As per PAN / government ID');
  const contact = sec('section-contact', 2, T('Contact details', 'How to reach them'));
  const address = sec('section-address', 3, T('Residential address', 'Address'));
  const kyc = sec('section-kyc', 4, T('KYC & occupation', 'Identity & income'));
  const nomineeSec = '<section class="form-section" ' + A('section-nominee') + '><div class="section-title"><span class="step-no">5</span><div><h2>' + T('Nominee details', 'Nominee (optional)') + '</h2><p>Optional — can be added later from the policy.</p></div></div><div data-sn="nomineeHost"></div></section>';
  const consentSec = '<section class="form-section" data-sn="consentHost"></section>';

  const btns = version === '1'
    ? '<div class="form-actions"><button type="button" class="btn btn-ghost" ' + A('customer-cancel') + '>Cancel</button><button type="button" class="btn btn-secondary" ' + A('customer-reset') + '>Reset</button><button type="submit" class="btn btn-primary" ' + A('customer-submit') + '>' + T('Create Customer', null, 'Save') + '</button></div>'
    : '<div class="form-actions top"><button type="submit" class="btn btn-primary" ' + A('customer-submit') + '>' + T(null, 'Save Client', 'Save') + '</button><button type="button" class="btn btn-secondary" ' + A('customer-reset') + '>Clear form</button><button type="button" class="btn btn-ghost" ' + A('customer-cancel') + '>Back to overview</button></div>';
  const draftBar = level === 'hard' ? '<div class="banner" style="margin:16px 24px 0">Long form? Save a draft and finish later.<button type="button" class="btn btn-secondary btn-sm" ' + A('customer-save-draft') + '>Save</button></div>' : '';

  const order = (version === '1' ? [personal, contact, address, kyc] : [contact, personal, kyc, address]).map((x, i) => x.replace(/<span class="step-no">\d<\/span>/, '<span class="step-no">' + (i + 1) + '</span>'));
  const { el, refs } = h('<div><form class="card" novalidate data-sn="form">' + (version === '2' ? btns : '') + draftBar +
    '<div class="form-alert" role="alert" hidden ' + A('customer-form-error') + '></div>' + order.join('') + nomineeSec + consentSec + (version === '1' ? btns : '') + '</form><div data-sn="done" hidden></div></div>');
  main.appendChild(el);

  const put = (grid, list) => list.forEach(f => refs[grid].appendChild(f.el));
  put('section-personal-grid', [F.title, F.firstName, F.middleName, F.lastName, F.dob, F.marital, F.gender]);
  put('section-contact-grid', [F.email, F.mobile, F.altMobile, F.contactPrefs]);
  put('section-address-grid', [F.address1, F.address2, F.city, F.state, F.pin]);
  put('section-kyc-grid', [F.pan, F.occupation, F.employer, F.occOther, F.income]);
  F.gender.el.classList.add('span-2'); F.contactPrefs.el.classList.add('span-all'); F.address1.el.classList.add('span-2');
  refs.consentHost.appendChild(F.consent.el);
  SN.lazy(refs.nomineeHost, buildNominee, 'Nominee section loads when scrolled into view');

  // ---------- validation ----------
  function validate() {
    const d = SN.db.data, e = {};
    const req = (f, msg) => { if (!f.get() || (Array.isArray(f.get()) && !f.get().length)) { e[f === F.contactPrefs ? 'contactPrefs' : keyOf(f)] = msg; return false; } return true; };
    const keyOf = f => Object.keys(F).find(k => F[k] === f);
    const name = (f, label) => { if (req(f, label + ' is required') && !NAME_RE.test(f.get())) e[keyOf(f)] = label + ' must be 2–40 letters (spaces, apostrophes and hyphens allowed)'; };
    name(F.firstName, 'First name');
    name(F.lastName, 'Last name');
    if (F.middleName.get() && !/^[A-Za-z '\-]{1,40}$/.test(F.middleName.get())) e.middleName = 'Middle name can contain letters only';
    const dobErr = F.dob.check(true, dt => { const a = SN.age(dt); if (a < 18) return 'Customer must be at least 18 years old'; if (a > 75) return 'Customer age cannot exceed 75 years'; });
    if (dobErr) e.dob = dobErr;
    req(F.gender, 'Select a gender');
    const email = F.email.get().toLowerCase();
    if (req(F.email, 'Email address is required')) {
      if (!EMAIL_RE.test(email)) e.email = 'Enter a valid email address';
      else if (d.customers.some(c => c.email.toLowerCase() === email)) e.email = 'A customer with this email already exists';
    }
    if (req(F.mobile, 'Mobile number is required')) {
      if (!MOBILE_RE.test(F.mobile.get())) e.mobile = 'Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9';
      else if (d.customers.some(c => c.mobile === F.mobile.get())) e.mobile = 'This mobile number is already registered';
    }
    if (F.altMobile.get()) {
      if (!MOBILE_RE.test(F.altMobile.get())) e.altMobile = 'Enter a valid 10-digit mobile number';
      else if (F.altMobile.get() === F.mobile.get()) e.altMobile = 'Alternate mobile must be different from the primary mobile';
    }
    if (!F.contactPrefs.get().length) e.contactPrefs = 'Select at least one communication preference';
    if (F.contactPrefs.get().includes('WhatsApp') && !F.mobile.get()) e.contactPrefs = 'WhatsApp requires a mobile number';
    req(F.address1, 'Address line 1 is required');
    if (req(F.city, 'City is required') && !/^[A-Za-z .\-]{2,40}$/.test(F.city.get())) e.city = 'City can contain letters only';
    req(F.state, 'Select a state');
    if (req(F.pin, 'PIN code is required') && !PIN_RE.test(F.pin.get())) e.pin = 'Enter a valid 6-digit PIN code';
    if (req(F.pan, 'PAN is required')) {
      if (!PAN_RE.test(F.pan.get())) e.pan = 'Enter a valid PAN (e.g. ABCDE1234F)';
      else if (d.customers.some(c => c.pan === F.pan.get())) e.pan = 'A customer with this PAN already exists';
    }
    req(F.occupation, 'Select an occupation');
    if (F.occupation.get() === 'Salaried') req(F.employer, 'Employer name is required for salaried customers');
    if (F.occupation.get() === 'Other') req(F.occOther, 'Please specify the occupation');
    req(F.income, 'Select an annual income range');
    if (!F.consent.get()) e.consent = 'Customer consent is required to proceed';

    const ne = {};
    if (nominee) {
      const any = nominee.name.get() || nominee.rel.get() || nominee.dob.get();
      if (any) {
        if (!nominee.name.get()) ne.name = 'Nominee name is required when nominee details are entered';
        else if (!/^[A-Za-z][A-Za-z '\-]{1,79}$/.test(nominee.name.get())) ne.name = 'Nominee name can contain letters only';
        if (!nominee.rel.get()) ne.rel = 'Select the nominee relationship';
        const nd = nominee.dob.check(false);
        if (nd) ne.dob = nd;
        const dt = nominee.dob.date();
        if (dt && SN.age(dt) < 18 && !nominee.appointee.get()) ne.appointee = 'Appointee name is required for a minor nominee';
        const full = (F.firstName.get() + ' ' + F.lastName.get()).toLowerCase();
        if (nominee.name.get() && nominee.name.get().toLowerCase() === full) ne.name = 'Customer cannot be their own nominee';
      }
    }
    return { e, ne };
  }

  function clearErrors() { Object.values(F).forEach(f => f.error && f.error('')); if (nominee) ['name', 'rel', 'dob', 'appointee'].forEach(k => nominee[k].error('')); }

  refs.form.addEventListener('submit', ev => {
    ev.preventDefault();
    clearErrors();
    const { e, ne } = validate();
    Object.keys(e).forEach(k => F[k].error(e[k]));
    Object.keys(ne).forEach(k => nominee[k].error(ne[k]));
    const n = Object.keys(e).length + Object.keys(ne).length;
    const alert = refs['customer-form-error'];
    if (n) {
      alert.textContent = 'Please correct the ' + n + ' highlighted field' + (n > 1 ? 's' : '') + ' before saving.';
      alert.hidden = false;
      const first = Object.keys(e)[0];
      if (first) F[first].focus(); else nominee[Object.keys(ne)[0]].focus();
      return;
    }
    alert.hidden = true;
    const btn = refs['customer-submit'];
    SN.setBusy(btn, true, 'Saving…');
    SN.api(() => {
      const d = SN.db.data;
      const id = 'CUS-' + SN.db.nextId('customer');
      const dob = F.dob.date();
      const c = {
        id, title: F.title.get() || '', firstName: F.firstName.get(), middleName: F.middleName.get(), lastName: F.lastName.get(), dob: SN.toISO(dob),
        gender: F.gender.get(), maritalStatus: F.marital.get() || '', email: F.email.get().toLowerCase(), mobile: F.mobile.get(), altMobile: F.altMobile.get(),
        contactPrefs: F.contactPrefs.get(), address1: F.address1.get(), address2: F.address2.get(), city: F.city.get(), state: F.state.get(), pin: F.pin.get(),
        pan: F.pan.get(), occupation: F.occupation.get() === 'Other' ? F.occOther.get() : F.occupation.get(), employer: F.employer.get(), income: F.income.get(),
        nominee: nominee && nominee.name.get() ? { name: nominee.name.get(), relationship: nominee.rel.get(), dob: nominee.dob.date() ? SN.toISO(nominee.dob.date()) : '', appointee: nominee.appointee.get() } : null,
        owner: user.username, createdAt: SN.toISO(SN.today())
      };
      d.customers.push(c); SN.db.save();
      return c;
    }).then(c => {
      SN.setBusy(btn, false);
      refs.form.hidden = true;
      refs.done.hidden = false;
      const r = h('<div class="card success-panel" ' + A('customer-success') + '><div class="success-icon">✓</div><h2>' + T('Customer created successfully', 'Client added') + '</h2>' +
        '<p class="muted">' + esc(c.firstName + ' ' + c.lastName) + ' has been added to your book.</p><div class="ref-no" ' + A('customer-id') + '>' + esc(c.id) + '</div>' +
        '<div class="row" style="justify-content:center;margin-top:8px"><a class="btn btn-primary" href="' + SN.link('policy.html', { customer: c.id }) + '" ' + A('customer-create-policy') + '>' + T('Create policy for this customer', 'Start a quote for this client') + '</a>' +
        '<button type="button" class="btn btn-secondary" ' + A('customer-create-another') + '>' + T('Create another customer', 'Add another client') + '</button></div></div>');
      r.refs['customer-create-another'].onclick = () => location.reload();
      refs.done.innerHTML = ''; refs.done.appendChild(r.el);
      SN.toast('Customer ' + c.id + ' created successfully.', 'success');
      window.scrollTo(0, 0);
    });
  });

  refs['customer-reset'].onclick = async () => {
    if (await SN.confirm(T('Reset form?', 'Clear all fields?'), 'All values you have entered will be cleared.', T('Reset', 'Clear form'), 'danger')) {
      Object.values(F).forEach(f => { if (f.set) f.set(Array.isArray(f.get()) ? [] : f === F.consent ? false : ''); });
      F.employer.show(false); F.occOther.show(false);
      if (nominee) { nominee.name.set(''); nominee.rel.set(''); nominee.dob.set(''); nominee.appointee.set(''); nominee.appointee.show(false); nominee.minorNote.hidden = true; }
      clearErrors(); refs['customer-form-error'].hidden = true;
      window.scrollTo(0, 0);
    }
  };
  refs['customer-cancel'].onclick = async () => {
    const dirty = F.firstName.get() || F.lastName.get() || F.email.get() || F.mobile.get();
    if (!dirty || await SN.confirm('Discard changes?', 'You have unsaved changes. Leave this page?', 'Discard', 'danger')) SN.go('dashboard.html');
  };
  if (refs['customer-save-draft']) refs['customer-save-draft'].onclick = () => {
    const b = refs['customer-save-draft'];
    SN.setBusy(b, true, 'Saving…');
    SN.api(() => { SN.db.data.drafts.customer = { firstName: F.firstName.get(), lastName: F.lastName.get(), email: F.email.get(), at: Date.now() }; SN.db.save(); })
      .then(() => { SN.setBusy(b, false); SN.toast('Draft saved.', 'info'); });
  };
})();
