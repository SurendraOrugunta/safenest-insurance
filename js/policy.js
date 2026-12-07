/* Module 4 — Create Policy (multi-step wizard with conditional fields) */
(function () {
  'use strict';
  const SN = window.SN, { A, T, h, esc, level, version, ui, money } = SN;
  const s = SN.shell({ page: 'policy', title: T('Create Policy', 'New Policy Quote'), subtitle: T('Quote and issue a new policy in four steps.', 'Build a quote, confirm and issue.') });
  if (!s) return;
  const { main, user } = s;
  const d = SN.db.data;
  const opt = a => a.map(v => (typeof v === 'object' ? v : { value: String(v), label: String(v) }));
  const lakh = n => n >= 10000000 ? '₹' + (n / 10000000) + ' crore' : '₹' + (n / 100000) + ' lakh';
  const thisYear = new Date().getFullYear();

  const STEPS = [T('Customer & Product', 'Client & product'), T('Coverage Details', 'Risk details'), T('Cover & Payment', 'Plan & payment'), T('Review & Submit', 'Confirm & issue')];
  let step = 0, maxReached = 0;

  // ================================================================ STEP 1
  const custOpts = () => d.customers.slice().sort((a, b) => (a.firstName + a.lastName).localeCompare(b.firstName + b.lastName))
    .map(c => ({ value: c.id, label: c.firstName + ' ' + c.lastName, sub: c.id + ' · ' + c.city }));
  const preset = new URLSearchParams(location.search).get('customer');
  const s1 = {};
  s1.customer = ui.dropdown({ key: 'policy-customer', label: T('Customer', 'Client'), required: true, searchable: true, placeholder: 'Search by name or customer ID', loadOptions: custOpts, preload: custOpts(), value: preset && d.customers.some(c => c.id === preset) ? preset : null, onChange: showCustomer });
  s1.type = ui.radios({ key: 'policy-type', label: T('Policy type', 'Product'), required: true, cards: true, onChange: onTypeChange, options: [
    { value: 'Motor', label: 'Motor', desc: 'Car, two-wheeler & commercial vehicles', icon: '🚗' },
    { value: 'Health', label: 'Health', desc: 'Individual & family floater plans', icon: '🩺' },
    { value: 'Home', label: 'Home', desc: 'Structure, contents & valuables', icon: '🏠' },
    { value: 'Life', label: 'Life', desc: 'Term and endowment plans', icon: '🛡️' }] });
  const custInfo = h('<div class="notice" hidden ' + A('policy-customer-summary') + '></div>').el;
  function customer() { return d.customers.find(c => c.id === s1.customer.get()); }
  function custAge() { const c = customer(); return c ? SN.age(SN.fromISO(c.dob)) : null; }
  function showCustomer() {
    const c = customer();
    custInfo.hidden = !c;
    if (c) custInfo.innerHTML = '<span><b>' + esc(c.firstName + ' ' + c.lastName) + '</b> · Age ' + custAge() + ' · ' + esc(c.city + ', ' + c.state) + ' · ' + esc(c.email) + '</span>';
  }

  // ================================================================ STEP 2
  const M = {}, H = {}, O = {}, L = {};
  // Motor
  const MAKES = { 'Private car': ['Maruti Suzuki', 'Hyundai', 'Tata', 'Mahindra', 'Honda', 'Toyota'], 'Two-wheeler': ['Hero', 'Honda', 'Bajaj', 'TVS', 'Royal Enfield'], 'Commercial vehicle': ['Tata Motors', 'Ashok Leyland', 'Eicher', 'Mahindra'] };
  M.vehicleType = ui.radios({ key: 'motor-vehicle-type', label: 'Vehicle type', required: true, options: Object.keys(MAKES), onChange: v => {
    M.make.setOptions(opt(MAKES[v])); M.permit.show(v === 'Commercial vehicle'); M.seating.show(v === 'Commercial vehicle' && ['Passenger carrier', 'Taxi'].includes(M.permit.get()));
    M.fuel.disableOption('Diesel', v === 'Two-wheeler'); } });
  M.reg = ui.input({ key: 'motor-registration', label: 'Registration number', required: true, uppercase: true, maxlength: 13, placeholder: 'KA01AB1234' });
  M.make = ui.dropdown({ key: 'motor-make', label: 'Make', required: true, placeholder: 'Select vehicle type first', options: [] });
  M.model = ui.input({ key: 'motor-model', label: 'Model / variant', required: true, maxlength: 40 });
  M.year = ui.dropdown({ key: 'motor-year', label: 'Year of manufacture', required: true, placeholder: 'Select year', options: opt(Array.from({ length: 21 }, (_, i) => thisYear - i)), onChange: y => {
    const old = y && thisYear - Number(y) > 10; M.inspNote.hidden = !old; M.inspection.show(!!old); } });
  M.fuel = ui.radios({ key: 'motor-fuel', label: 'Fuel type', required: true, options: ['Petrol', 'Diesel', 'CNG', 'Electric'] });
  M.inspNote = h('<div class="notice warn span-all" hidden ' + A('motor-inspection-notice') + '>Vehicles older than 10 years require a physical inspection before the policy is issued.</div>').el;
  M.inspection = ui.datepicker({ key: 'motor-inspection-date', label: 'Preferred inspection date', required: true, min: () => SN.addDays(SN.today(), 1), max: () => SN.addDays(SN.today(), 15), minMsg: 'Inspection must be scheduled from tomorrow onwards', maxMsg: 'Inspection must be within the next 15 days' });
  M.permit = ui.dropdown({ key: 'motor-permit', label: 'Permit type', required: true, placeholder: 'Select permit', options: opt(['Goods carrier', 'Passenger carrier', 'Taxi']), onChange: v => M.seating.show(['Passenger carrier', 'Taxi'].includes(v)) });
  M.seating = ui.input({ key: 'motor-seating', label: 'Seating capacity', required: true, type: 'number', min: 2, max: 50, inputmode: 'numeric' });
  M.prev = ui.toggle({ key: 'motor-previous-policy', label: T('Renewal from previous insurer', 'Switching from another insurer?'), desc: 'Carry forward your No Claim Bonus (NCB)', onChange: v => { M.prevBox.hidden = !v; } });
  M.prevInsurer = ui.dropdown({ key: 'motor-prev-insurer', label: 'Previous insurer', required: true, placeholder: 'Select insurer', options: opt(['Shieldwise General', 'Harbor Mutual', 'Kestrel Assurance', 'Other']) });
  M.prevExpiry = ui.datepicker({ key: 'motor-prev-expiry', label: 'Previous policy expiry date', required: true, min: () => SN.addDays(SN.today(), -90), max: () => SN.addDays(SN.today(), 60), minMsg: 'Policies expired more than 90 days ago are not eligible for NCB', maxMsg: 'Expiry date must be within the next 60 days' });
  M.prevClaims = ui.radios({ key: 'motor-prev-claims', label: 'Any claims in the previous policy?', required: true, options: ['Yes', 'No'], onChange: v => { if (v === 'Yes') M.ncb.set('0'); M.ncb.disable(v === 'Yes'); M.ncbNote.hidden = v !== 'Yes'; } });
  M.ncb = ui.dropdown({ key: 'motor-ncb', label: 'No Claim Bonus (NCB)', required: true, placeholder: 'Select NCB %', options: ['0', '20', '25', '35', '45', '50'].map(v => ({ value: v, label: v + '%' })) });
  M.ncbNote = h('<div class="field-hint span-all" hidden>NCB is reset to 0% when a claim was made in the previous policy.</div>').el;
  M.inspection.show(false); M.permit.show(false); M.seating.show(false);

  // Health
  H.plan = ui.radios({ key: 'health-plan-type', label: 'Plan type', required: true, options: [{ value: 'Individual', label: 'Individual' }, { value: 'Family Floater', label: 'Family floater' }], onChange: v => { H.adults.show(v === 'Family Floater'); H.children.show(v === 'Family Floater'); } });
  H.adults = ui.dropdown({ key: 'health-adults', label: 'Adults covered', required: true, placeholder: 'Select', options: opt(['1', '2']) });
  H.children = ui.dropdown({ key: 'health-children', label: 'Children covered', required: true, placeholder: 'Select', options: opt(['0', '1', '2', '3', '4']) });
  H.eldest = ui.input({ key: 'health-eldest-age', label: T('Age of eldest member', 'Eldest insured age'), required: true, type: 'number', min: 18, max: 65, inputmode: 'numeric', hint: 'Entry age 18–65 years', onInput: v => {
    const n = Number(v); const med = n > 55 && n <= 65; H.medNote.hidden = !med; H.medAck.show(med); } });
  H.medNote = h('<div class="notice warn span-all" hidden ' + A('health-medical-notice') + '>Members above 55 years must complete a pre-policy medical check-up at a SafeNest network centre.</div>').el;
  H.medAck = ui.checkbox({ key: 'health-medical-ack', label: 'Customer agrees to a pre-policy medical check-up', required: true, cls: 'span-all' });
  H.ped = ui.radios({ key: 'health-ped', label: 'Any pre-existing illness (diabetes, hypertension, etc.)?', required: true, options: ['Yes', 'No'], onChange: v => H.pedDetails.show(v === 'Yes') });
  H.pedDetails = ui.textarea({ key: 'health-ped-details', label: 'Please describe the condition(s) and current treatment', required: true, maxlength: 300, cls: 'span-all' });
  H.adults.show(false); H.children.show(false); H.medAck.show(false); H.pedDetails.show(false);

  // Home
  O.property = ui.radios({ key: 'home-property-type', label: 'Property type', required: true, options: ['Apartment', 'Independent house', 'Villa'] });
  O.ownership = ui.radios({ key: 'home-ownership', label: 'Ownership', required: true, options: ['Owned', 'Rented'], onChange: v => { O.area.show(v === 'Owned'); O.built.show(v === 'Owned'); O.rentNote.hidden = v !== 'Rented'; } });
  O.rentNote = h('<div class="notice span-all" hidden ' + A('home-rented-notice') + '>For rented homes only household contents are covered — the building structure is not insured.</div>').el;
  O.area = ui.input({ key: 'home-area', label: 'Built-up area (sq ft)', required: true, type: 'number', min: 300, max: 20000, inputmode: 'numeric' });
  O.built = ui.dropdown({ key: 'home-construction-year', label: 'Year of construction', required: true, placeholder: 'Select year', options: opt(Array.from({ length: thisYear - 1959 }, (_, i) => thisYear - i)) });
  O.contents = ui.input({ key: 'home-contents-value', label: 'Value of household contents (₹)', required: true, type: 'number', min: 50000, inputmode: 'numeric', hint: '₹50,000 to ₹50,00,000' });
  O.jewel = ui.toggle({ key: 'home-jewellery', label: 'Add jewellery & valuables cover', desc: 'Covers theft and burglary of declared valuables', onChange: v => O.jewelValue.show(v) });
  O.jewelValue = ui.input({ key: 'home-jewellery-value', label: 'Declared value of jewellery (₹)', required: true, type: 'number', inputmode: 'numeric', hint: 'Maximum ₹10,00,000' });
  O.area.show(false); O.built.show(false); O.jewelValue.show(false);

  // Life
  L.plan = ui.radios({ key: 'life-plan', label: 'Plan', required: true, options: [{ value: 'Term Protect', label: 'Term Protect', desc: 'Pure protection' }, { value: 'Endowment Saver', label: 'Endowment Saver', desc: 'Protection + maturity benefit' }] });
  L.term = ui.dropdown({ key: 'life-term', label: 'Policy term', required: true, placeholder: 'Select term', options: [10, 15, 20, 25, 30, 35, 40].map(v => ({ value: String(v), label: v + ' years' })) });
  L.smoker = ui.radios({ key: 'life-smoker', label: 'Does the customer smoke or use tobacco?', required: true, options: ['Yes', 'No'], onChange: v => L.cigs.show(v === 'Yes') });
  L.cigs = ui.input({ key: 'life-cigarettes', label: 'Cigarettes per day', required: true, type: 'number', min: 1, max: 60, inputmode: 'numeric' });
  L.cigs.show(false);

  // ================================================================ STEP 3
  const SI = { Motor: [300000, 500000, 800000, 1200000, 2000000], Health: [500000, 1000000, 1500000, 2500000, 5000000], Home: [2500000, 5000000, 7500000, 10000000], Life: [2500000, 5000000, 10000000, 20000000] };
  const ADDONS = {
    Motor: [{ value: 'Zero depreciation', pct: 15 }, { value: 'Roadside assistance', pct: 3 }, { value: 'Engine protection', pct: 6 }],
    Health: [{ value: 'Maternity cover', pct: 12 }, { value: 'OPD cover', pct: 8 }, { value: 'Critical illness', pct: 10 }],
    Home: [{ value: 'Earthquake cover', pct: 5 }, { value: 'Burglary cover', pct: 7 }],
    Life: [{ value: 'Accidental death benefit', pct: 6 }, { value: 'Waiver of premium', pct: 4 }]
  };
  const C = {};
  C.si = ui.dropdown({ key: 'policy-sum-insured', label: 'Sum insured', required: true, placeholder: 'Select amount', options: [] });
  C.start = ui.datepicker({ key: 'policy-start-date', label: 'Policy start date', required: true, min: () => SN.today(), max: () => SN.addDays(SN.today(), 60), minMsg: 'Start date cannot be in the past', maxMsg: 'Start date must be within 60 days from today' });
  C.freq = ui.radios({ key: 'policy-frequency', label: 'Payment frequency', required: true, options: ['Annual', 'Half-yearly', 'Quarterly', 'Monthly'], onChange: v => { C.mandateBox.hidden = !(v === 'Monthly' || v === 'Quarterly'); } });
  C.mandateBox = h('<div class="span-all" hidden ' + A('policy-mandate') + '><div class="notice" style="margin-bottom:14px">Monthly and quarterly payments require an auto-debit (e-mandate) from the customer\'s bank account.</div><div class="grid" data-sn="g"></div></div>');
  C.bank = ui.dropdown({ key: 'mandate-bank', label: 'Bank', required: true, placeholder: 'Select bank', searchable: true, options: opt(['Northbridge Bank', 'Coastal Co-operative Bank', 'Unity Federal Bank', 'Metro City Bank', 'Deccan Rural Bank']) });
  C.holder = ui.input({ key: 'mandate-account-holder', label: 'Account holder name', required: true, maxlength: 60 });
  C.ifsc = ui.input({ key: 'mandate-ifsc', label: 'IFSC code', required: true, uppercase: true, maxlength: 11, placeholder: 'ABCD0123456' });
  [C.bank, C.holder, C.ifsc].forEach(f => C.mandateBox.refs.g.appendChild(f.el));
  C.mandateBox = C.mandateBox.el;
  C.addons = ui.checkboxes({ key: 'policy-addons', label: T('Optional add-ons', 'Riders & add-ons'), options: [], cls: 'span-all' });
  C.discount = ui.input({ key: 'policy-discount', label: 'Discount code', uppercase: true, maxlength: 12, placeholder: 'Optional', hint: 'Agents: try SAFE10' });

  // ================================================================ LAYOUT
  const navBtns = '<div class="form-actions"><button type="button" class="btn btn-ghost" ' + A('policy-cancel') + '>Cancel</button><div class="spacer"></div>' +
    '<button type="button" class="btn btn-secondary" ' + A('policy-back') + '>' + T('Back', 'Previous') + '</button>' +
    '<button type="button" class="btn btn-primary" ' + A('policy-next') + '>' + T('Next', 'Continue') + '</button>' +
    '<button type="button" class="btn btn-primary" hidden ' + A('policy-submit') + '>' + T('Submit Policy', 'Issue Policy') + '</button></div>';
  const resume = level === 'hard' ? '<div class="banner">You have an unfinished quote from yesterday.<button type="button" class="btn btn-secondary btn-sm" ' + A('policy-resume') + '>Continue</button></div>' : '';
  const { el, refs } = h('<div>' + resume + '<div class="wizard" data-sn="wiz"><ol class="stepper card" aria-label="Progress" ' + A('policy-stepper') + '>' +
    STEPS.map((t, i) => '<li data-sn="li' + i + '"><button type="button" class="step-btn" ' + A('policy-step-' + (i + 1)) + '><span class="step-dot">' + (i + 1) + '</span><span>' + esc(t) + '</span></button></li>').join('') + '</ol>' +
    '<div class="card"><div class="form-alert" role="alert" hidden ' + A('policy-form-error') + '></div>' +
    '<section class="form-section" data-sn="p0"><div class="section-title"><div><h2>' + STEPS[0] + '</h2><p>Who is the policy for, and which product?</p></div></div><div class="stack" data-sn="g0"></div></section>' +
    '<section class="form-section" data-sn="p1" hidden><div class="section-title"><div><h2 data-sn="h1">' + STEPS[1] + '</h2><p data-sn="sub1"></p></div></div><div data-sn="g1"></div></section>' +
    '<section class="form-section" data-sn="p2" hidden><div class="section-title"><div><h2>' + STEPS[2] + '</h2><p>Choose the cover amount, start date and how the customer will pay.</p></div></div><div class="grid" data-sn="g2"></div></section>' +
    '<section class="form-section" data-sn="p3" hidden><div class="section-title"><div><h2>' + STEPS[3] + '</h2><p>Check everything with the customer before submitting.</p></div></div><div data-sn="g3"></div></section>' +
    navBtns + '</div></div><div data-sn="done" hidden></div></div>');
  main.appendChild(el);

  [s1.customer.el, custInfo, s1.type.el].forEach(x => refs.g0.appendChild(x));
  const grid = list => { const g = h('<div class="grid"></div>').el; list.forEach(x => g.appendChild(x.el || x)); return g; };
  const groups = {
    Motor: grid([M.vehicleType, M.reg, M.make, M.model, M.year, M.fuel, M.inspNote, M.inspection, M.permit, M.seating]),
    Health: grid([H.plan, H.adults, H.children, H.eldest, H.medNote, H.medAck, H.ped, H.pedDetails]),
    Home: grid([O.property, O.ownership, O.rentNote, O.area, O.built, O.contents, O.jewel, O.jewelValue]),
    Life: grid([L.plan, L.term, L.smoker, L.cigs])
  };
  M.vehicleType.el.classList.add('span-2'); M.fuel.el.classList.add('span-2'); H.plan.el.classList.add('span-all'); H.ped.el.classList.add('span-all');
  O.property.el.classList.add('span-2'); O.jewel.el.classList.add('span-all'); L.plan.el.classList.add('span-all'); L.smoker.el.classList.add('span-all');
  const prevBox = h('<div class="span-all" style="margin-top:8px"></div>').el;
  prevBox.appendChild(M.prev.el);
  M.prevBox = grid([M.prevInsurer, M.prevExpiry, M.prevClaims, M.ncb, M.ncbNote]); M.prevBox.hidden = true;
  prevBox.appendChild(M.prevBox);
  groups.Motor.appendChild(prevBox);
  Object.values(groups).forEach(g => { g.hidden = true; refs.g1.appendChild(g); });
  [C.si, C.start, C.discount, C.freq, C.mandateBox, C.addons].forEach(x => refs.g2.appendChild(x.el || x));
  C.freq.el.classList.add('span-all');

  // ================================================================ BEHAVIOUR
  function onTypeChange(t) {
    maxReached = Math.min(maxReached, 0);
    C.si.setOptions(SI[t].map(v => ({ value: String(v), label: lakh(v) })));
    const siLabel = t === 'Motor' ? 'Insured declared value (IDV)' : t === 'Life' ? 'Sum assured' : 'Sum insured';
    C.si.el.querySelector('.label-text').firstChild.textContent = siLabel;
    C.si.trigger.setAttribute('aria-label', siLabel);
    C.freq.disableOption('Half-yearly', t === 'Motor'); C.freq.disableOption('Quarterly', t === 'Motor'); C.freq.disableOption('Monthly', t === 'Motor');
    C.mandateBox.hidden = !(['Monthly', 'Quarterly'].includes(C.freq.get()));
    refreshAddons();
    paintStepper();
  }
  function vehicleAge() { const y = Number(M.year.get()); return y ? thisYear - y : 0; }
  function refreshAddons() {
    const t = s1.type.get(); if (!t) return;
    C.addons.setOptions(ADDONS[t].map(a => {
      let disabled = false, note = '+' + a.pct + '% of base premium';
      if (a.value === 'Zero depreciation' && vehicleAge() > 5) { disabled = true; note = 'Not available for vehicles older than 5 years'; }
      if (a.value === 'Maternity cover' && H.plan.get() !== 'Family Floater') { disabled = true; note = 'Family floater plans only'; }
      return { value: a.value, label: a.value, note, disabled };
    }));
    C.addons.set(C.addons.get().filter(v => { const i = C.addons.el.querySelector('input[value="' + v + '"]'); return i && !i.disabled; }));
  }

  // ---------- validation per step ----------
  const showErr = (f, m) => { f.error(m); return m ? 1 : 0; };
  function reqd(f, msg) { const v = f.get(); return showErr(f, v == null || v === '' || v === false ? msg : ''); }
  function num(f, label, min, max) {
    const v = f.get();
    if (v === '') return showErr(f, label + ' is required');
    const n = Number(v);
    if (!Number.isFinite(n) || !Number.isInteger(n)) return showErr(f, 'Enter a whole number');
    if (n < min || n > max) return showErr(f, label + ' must be between ' + min.toLocaleString('en-IN') + ' and ' + max.toLocaleString('en-IN'));
    return showErr(f, '');
  }
  function vis(f) { return f.visible; }
  function validateStep(i) {
    let n = 0;
    const t = s1.type.get();
    if (i === 0) {
      n += reqd(s1.customer, 'Select a customer');
      n += reqd(s1.type, 'Select a policy type');
      const a = custAge();
      if (a != null && t === 'Life' && a > 60) n += showErr(s1.type, 'Life cover is available only for customers up to 60 years (customer is ' + a + ')');
    }
    if (i === 1) {
      if (t === 'Motor') {
        n += reqd(M.vehicleType, 'Select a vehicle type');
        const reg = M.reg.get().replace(/[\s-]/g, '');
        if (!reg) n += showErr(M.reg, 'Registration number is required');
        else if (!/^[A-Z]{2}\d{1,2}[A-Z]{1,3}\d{4}$/.test(reg)) n += showErr(M.reg, 'Enter a valid registration number (e.g. KA01AB1234)');
        else if (d.policies.some(p => p.status === 'Active' && p.details && p.details.registration === reg)) n += showErr(M.reg, 'An active policy already exists for this vehicle');
        n += reqd(M.make, 'Select the vehicle make');
        n += reqd(M.model, 'Model is required');
        n += reqd(M.year, 'Select the year of manufacture');
        n += reqd(M.fuel, 'Select the fuel type');
        if (vis(M.inspection)) n += showErr(M.inspection, M.inspection.check(true));
        if (vis(M.permit)) n += reqd(M.permit, 'Select the permit type');
        if (vis(M.seating)) n += num(M.seating, 'Seating capacity', 2, 50);
        if (M.prev.get()) {
          n += reqd(M.prevInsurer, 'Select the previous insurer');
          n += showErr(M.prevExpiry, M.prevExpiry.check(true));
          n += reqd(M.prevClaims, 'Tell us whether a claim was made');
          n += reqd(M.ncb, 'Select the NCB percentage');
        }
      } else if (t === 'Health') {
        n += reqd(H.plan, 'Select a plan type');
        if (H.plan.get() === 'Family Floater') {
          n += reqd(H.adults, 'Select number of adults'); n += reqd(H.children, 'Select number of children');
          if (H.adults.get() && H.children.get() && Number(H.adults.get()) + Number(H.children.get()) < 2) n += showErr(H.children, 'A family floater must cover at least 2 members');
        }
        n += num(H.eldest, 'Age of eldest member', 18, 65);
        const ca = custAge();
        if (!H.eldest.el.classList.contains('has-error') && ca != null && Number(H.eldest.get()) < ca) n += showErr(H.eldest, 'Eldest member age cannot be less than the customer\'s age (' + ca + ')');
        if (vis(H.medAck) && !H.medAck.get()) n += showErr(H.medAck, 'Medical check-up consent is required');
        n += reqd(H.ped, 'Answer the pre-existing illness question');
        if (vis(H.pedDetails)) { const v = H.pedDetails.get(); if (v.length < 10) n += showErr(H.pedDetails, v ? 'Please provide at least 10 characters' : 'Condition details are required'); }
      } else if (t === 'Home') {
        n += reqd(O.property, 'Select a property type');
        n += reqd(O.ownership, 'Select ownership');
        if (vis(O.area)) n += num(O.area, 'Built-up area', 300, 20000);
        if (vis(O.built)) n += reqd(O.built, 'Select the year of construction');
        n += num(O.contents, 'Contents value', 50000, 5000000);
        if (O.jewel.get()) {
          n += num(O.jewelValue, 'Jewellery value', 10000, 1000000);
          if (!O.jewelValue.el.classList.contains('has-error') && !O.contents.el.classList.contains('has-error') && Number(O.jewelValue.get()) > Number(O.contents.get())) n += showErr(O.jewelValue, 'Jewellery value cannot exceed the total contents value');
        }
      } else if (t === 'Life') {
        n += reqd(L.plan, 'Select a plan');
        n += reqd(L.term, 'Select the policy term');
        const a = custAge();
        if (L.term.get() && a != null && a + Number(L.term.get()) > 75) n += showErr(L.term, 'Age at maturity (' + (a + Number(L.term.get())) + ') cannot exceed 75 years');
        n += reqd(L.smoker, 'Answer the tobacco question');
        if (vis(L.cigs)) n += num(L.cigs, 'Cigarettes per day', 1, 60);
      }
    }
    if (i === 2) {
      n += reqd(C.si, 'Select the sum insured');
      if (t === 'Life' && L.smoker.get() === 'Yes' && Number(C.si.get()) > 10000000) n += showErr(C.si, 'Maximum sum assured for tobacco users is ₹1 crore');
      n += showErr(C.start, C.start.check(true));
      n += reqd(C.freq, 'Select a payment frequency');
      if (!C.mandateBox.hidden) {
        n += reqd(C.bank, 'Select the bank');
        n += reqd(C.holder, 'Account holder name is required');
        if (C.holder.get() && !/^[A-Za-z .'\-]{2,60}$/.test(C.holder.get())) n += showErr(C.holder, 'Account holder name can contain letters only');
        if (!C.ifsc.get()) n += showErr(C.ifsc, 'IFSC code is required');
        else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(C.ifsc.get())) n += showErr(C.ifsc, 'Enter a valid 11-character IFSC (e.g. ABCD0123456)');
      }
      const code = C.discount.get();
      if (code && !DISCOUNTS[code]) n += showErr(C.discount, code === 'NEWYEAR25' ? 'This discount code has expired' : 'Invalid discount code');
    }
    const alert = refs['policy-form-error'];
    alert.textContent = n ? 'Please fix ' + n + ' error' + (n > 1 ? 's' : '') + ' on this step to continue.' : '';
    alert.hidden = !n;
    if (n) { const first = refs['p' + i].querySelector('.has-error'); if (first) first.scrollIntoView({ block: 'center' }); }
    return n === 0;
  }
  const DISCOUNTS = { SAFE10: 10, NEST5: 5 };

  // ---------- premium ----------
  function quote() {
    const t = s1.type.get(), si = Number(C.si.get()) || 0, a = custAge() || 30;
    let base = 0;
    if (t === 'Motor') base = si * ({ 'Private car': 0.025, 'Two-wheeler': 0.018, 'Commercial vehicle': 0.035 }[M.vehicleType.get()] || 0.025) * (vehicleAge() > 10 ? 1.2 : 1) * (1 - (M.prev.get() ? Number(M.ncb.get() || 0) : 0) / 100);
    if (t === 'Health') { const mem = H.plan.get() === 'Family Floater' ? Number(H.adults.get()) + Number(H.children.get()) : 1; base = si * 0.02 * (1 + 0.35 * (mem - 1)) * (Number(H.eldest.get()) > 45 ? 1.4 : 1) * (H.ped.get() === 'Yes' ? 1.25 : 1); }
    if (t === 'Home') base = (O.ownership.get() === 'Owned' ? si * 0.0008 : 0) + Number(O.contents.get() || 0) * 0.004 + (O.jewel.get() ? Number(O.jewelValue.get() || 0) * 0.01 : 0);
    if (t === 'Life') base = si * 0.0012 * (L.smoker.get() === 'Yes' ? 1.6 : 1) * (Number(L.term.get() || 20) / 20) * (a > 40 ? 1.5 : 1);
    base = Math.round(base);
    const addPct = C.addons.get().reduce((s_, v) => s_ + (ADDONS[t].find(x => x.value === v) || { pct: 0 }).pct, 0);
    const addons = Math.round(base * addPct / 100);
    const disc = Math.round((base + addons) * (DISCOUNTS[C.discount.get()] || 0) / 100);
    const load = Math.round((base + addons - disc) * ({ Annual: 0, 'Half-yearly': 2, Quarterly: 3, Monthly: 5 }[C.freq.get()] || 0) / 100);
    const net = base + addons - disc + load;
    const gst = Math.round(net * 0.18);
    const total = net + gst;
    const inst = { Annual: 1, 'Half-yearly': 2, Quarterly: 4, Monthly: 12 }[C.freq.get()] || 1;
    return { base, addons, disc, load, gst, total, inst, perInst: Math.round(total / inst) };
  }
  function needsApproval() {
    if (user.role === 'Manager') return false;
    return Number(C.si.get()) >= 5000000 || (s1.type.get() === 'Motor' && vehicleAge() > 10) || (s1.type.get() === 'Health' && Number(H.eldest.get()) > 55);
  }

  // ---------- review ----------
  let terms = null;
  function renderReview() {
    const t = s1.type.get(), c = customer(), q = quote();
    const kv = rows => '<dl class="kv">' + rows.filter(r => r[1] !== '' && r[1] != null).map(r => '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>').join('') + '</dl>';
    let det = [];
    if (t === 'Motor') det = [['Vehicle', M.vehicleType.get()], ['Registration', M.reg.get().replace(/[\s-]/g, '')], ['Make / model', M.make.get() + ' ' + M.model.get()], ['Year', M.year.get()], ['Fuel', M.fuel.get()],
      ['Inspection', M.inspection.visible ? M.inspection.get() : ''], ['Permit', M.permit.visible ? M.permit.get() : ''], ['Previous insurer', M.prev.get() ? M.prevInsurer.get() : ''], ['NCB', M.prev.get() ? M.ncb.get() + '%' : '']];
    if (t === 'Health') det = [['Plan', H.plan.get()], ['Members', H.plan.get() === 'Family Floater' ? H.adults.get() + ' adult(s), ' + H.children.get() + ' child(ren)' : '1'], ['Eldest age', H.eldest.get()], ['Pre-existing illness', H.ped.get()], ['Medical check-up', H.medAck.visible ? 'Required' : '']];
    if (t === 'Home') det = [['Property', O.property.get()], ['Ownership', O.ownership.get()], ['Built-up area', O.area.visible ? O.area.get() + ' sq ft' : ''], ['Contents value', money(O.contents.get())], ['Jewellery cover', O.jewel.get() ? money(O.jewelValue.get()) : 'No']];
    if (t === 'Life') det = [['Plan', L.plan.get()], ['Term', L.term.get() + ' years'], ['Tobacco user', L.smoker.get()], ['Cigarettes / day', L.cigs.visible ? L.cigs.get() : '']];
    const block = (title, stepNo, inner) => '<div class="review-block"><h4>' + title + '<button type="button" class="link-btn" data-goto="' + stepNo + '" ' + A('policy-edit-step-' + (stepNo + 1)) + '>Edit</button></h4>' + inner + '</div>';
    const r = h('<div class="stack"><div class="review-grid">' +
      block('Customer & product', 0, kv([['Customer', c.firstName + ' ' + c.lastName], ['Customer ID', c.id], ['Age', String(custAge())], ['Product', t]])) +
      block(t + ' details', 1, kv(det)) +
      block('Cover & payment', 2, kv([['Sum insured', money(C.si.get())], ['Start date', C.start.get()], ['Frequency', C.freq.get()], ['Add-ons', C.addons.get().join(', ') || 'None'], ['Discount code', C.discount.get()], ['Auto-debit bank', C.mandateBox.hidden ? '' : C.bank.get()]])) +
      '<div class="premium" ' + A('policy-premium') + '><h4>Premium breakdown</h4>' +
      '<div class="line"><span>Base premium</span><span>' + money(q.base) + '</span></div><div class="line"><span>Add-ons</span><span>' + money(q.addons) + '</span></div>' +
      (q.disc ? '<div class="line"><span>Discount (' + esc(C.discount.get()) + ')</span><span>− ' + money(q.disc) + '</span></div>' : '') +
      (q.load ? '<div class="line"><span>Instalment loading</span><span>' + money(q.load) + '</span></div>' : '') +
      '<div class="line"><span>GST @ 18%</span><span>' + money(q.gst) + '</span></div><div class="line total"><span>Total payable</span><span ' + A('policy-total') + '>' + money(q.total) + '</span></div>' +
      (q.inst > 1 ? '<div class="line"><span>' + esc(C.freq.get()) + ' instalment</span><span>' + money(q.perInst) + ' × ' + q.inst + '</span></div>' : '') + '</div></div>' +
      (needsApproval() ? '<div class="notice warn" ' + A('policy-approval-notice') + '>This policy will be sent to your manager for approval before it becomes active.</div>' : '') +
      '<sn-terms data-sn="terms"></sn-terms></div>');
    refs.g3.innerHTML = ''; refs.g3.appendChild(r.el);
    terms = r.refs.terms;
    r.el.querySelectorAll('[data-goto]').forEach(b => b.onclick = () => goTo(Number(b.dataset.goto)));
  }

  // ---------- navigation ----------
  function paintStepper() {
    STEPS.forEach((_, i) => {
      const li = refs['li' + i];
      li.className = i === step ? 'current' : i < step || i <= maxReached ? 'done' : '';
      if (i === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      refs['policy-step-' + (i + 1)].disabled = !(i <= maxReached && i !== step);
    });
    refs['policy-back'].disabled = step === 0;
    refs['policy-next'].hidden = step === 3;
    refs['policy-submit'].hidden = step !== 3;
  }
  function show(i) {
    step = i;
    for (let k = 0; k < 4; k++) refs['p' + k].hidden = k !== i;
    refs['policy-form-error'].hidden = true;
    if (i === 1) {
      const t = s1.type.get();
      Object.keys(groups).forEach(k => { groups[k].hidden = true; });
      refs.sub1.textContent = { Motor: 'Tell us about the vehicle.', Health: 'Tell us who will be covered.', Home: 'Tell us about the property.', Life: 'Plan and lifestyle details.' }[t];
      refs.h1.textContent = t + ' — ' + STEPS[1];
      if (level === 'hard' && !groups[t]._loaded) {
        const ph = h('<div>' + SN.spinner('Fetching ' + t.toLowerCase() + ' product rules…') + '</div>').el;
        refs.g1.appendChild(ph);
        refs['policy-next'].disabled = true;
        setTimeout(() => { ph.remove(); groups[t]._loaded = true; groups[t].hidden = step !== 1; refs['policy-next'].disabled = false; }, SN.DELAY.hard);
      } else groups[t].hidden = false;
    }
    if (i === 2) refreshAddons();
    if (i === 3) renderReview();
    paintStepper();
    window.scrollTo({ top: 0 });
  }
  function goTo(target) {
    if (target <= step) return show(target);
    for (let k = step; k < target; k++) { if (k !== step) show(k); if (!validateStep(k)) return; }
    show(target);
  }
  refs['policy-next'].onclick = () => {
    if (!validateStep(step)) return;
    if (step === 0 && s1.type.get() !== lastType) { maxReached = 0; lastType = s1.type.get(); }
    maxReached = Math.max(maxReached, step + 1);
    show(step + 1);
  };
  let lastType = null;
  refs['policy-back'].onclick = () => { if (step > 0) show(step - 1); };
  STEPS.forEach((_, i) => { refs['policy-step-' + (i + 1)].onclick = () => goTo(i); });
  refs['policy-cancel'].onclick = async () => { if (await SN.confirm(T('Cancel this quote?', 'Discard quote?'), 'The information entered in this wizard will be lost.', T('Yes, cancel', 'Discard'), 'danger')) SN.go('dashboard.html'); };
  if (refs['policy-resume']) refs['policy-resume'].onclick = () => SN.toast('That draft quote has expired. Please start a new one.', 'warn');

  refs['policy-submit'].onclick = () => {
    if (!terms.checked) { terms.error('You must accept the terms & conditions to submit'); refs['policy-form-error'].textContent = 'Please accept the terms & conditions.'; refs['policy-form-error'].hidden = false; return; }
    const btn = refs['policy-submit'];
    SN.setBusy(btn, true, 'Submitting…');
    SN.api(() => {
      const t = s1.type.get(), c = customer(), q = quote();
      const id = 'POL-2026-' + SN.db.nextId('policy');
      const status = needsApproval() ? 'Pending Approval' : 'Active';
      const details = { addons: C.addons.get(), discount: C.discount.get() };
      if (t === 'Motor') Object.assign(details, { vehicleType: M.vehicleType.get(), registration: M.reg.get().replace(/[\s-]/g, ''), make: M.make.get(), model: M.model.get(), year: M.year.get() });
      if (t === 'Health') Object.assign(details, { plan: H.plan.get(), eldestAge: H.eldest.get(), ped: H.ped.get() });
      if (t === 'Home') Object.assign(details, { property: O.property.get(), ownership: O.ownership.get(), contents: O.contents.get() });
      if (t === 'Life') Object.assign(details, { plan: L.plan.get(), term: L.term.get(), smoker: L.smoker.get() });
      const p = { id, customerId: c.id, customerName: c.firstName + ' ' + c.lastName, type: t, sumInsured: Number(C.si.get()), premium: q.total, startDate: SN.toISO(C.start.date()), frequency: C.freq.get(), status, agent: user.username, createdAt: SN.toISO(SN.today()), details };
      SN.db.data.policies.unshift(p); SN.db.save();
      return p;
    }).then(p => {
      refs.wiz.hidden = true; if (el.querySelector('.banner')) el.querySelector('.banner').hidden = true;
      refs.done.hidden = false;
      const pending = p.status !== 'Active';
      const r = h('<div class="card success-panel" ' + A('policy-success') + '><div class="success-icon' + (pending ? ' warn' : '') + '">' + (pending ? '!' : '✓') + '</div>' +
        '<h2>' + (pending ? 'Policy submitted for approval' : T('Policy issued successfully', 'Policy is now in force')) + '</h2>' +
        '<div class="ref-no" ' + A('policy-number') + '>' + esc(p.id) + '</div><p>Status: <span class="badge b-' + SN.slug(p.status) + '" ' + A('policy-status') + '>' + esc(p.status) + '</span></p>' +
        '<p class="muted">' + esc(p.type) + ' cover of ' + money(p.sumInsured) + ' for ' + esc(p.customerName) + ' · Total premium ' + money(p.premium) + '</p>' +
        '<div class="row" style="justify-content:center"><a class="btn btn-primary" href="' + SN.link('dashboard.html') + '" ' + A('policy-go-dashboard') + '>' + T('Go to dashboard', 'Back to overview') + '</a>' +
        '<a class="btn btn-secondary" href="' + SN.link('policy.html') + '" ' + A('policy-create-another') + '>' + T('Create another policy', 'New quote') + '</a></div></div>');
      refs.done.appendChild(r.el);
      SN.toast('Policy ' + p.id + (pending ? ' sent for approval.' : ' issued.'), pending ? 'warn' : 'success');
    });
  };

  showCustomer();
  show(0);
})();
