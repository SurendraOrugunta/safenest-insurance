/* SafeNest Insurance — deterministic demo data.
 * The same data is generated every time (seeded PRNG), so expected test cases
 * can reference specific records (e.g. CLM-1001, ananya.iyer@example.com). */
(function (global) {
  'use strict';

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const FIRST = ['Aarav','Vivaan','Aditya','Vihaan','Arjun','Sai','Reyansh','Krishna','Ishaan','Rohan','Ananya','Diya','Saanvi','Aadhya','Kavya','Meera','Pooja','Sneha','Lakshmi','Nisha','Rahul','Vikram','Suresh','Deepa','Farhan','Zoya','Harpreet','Gurdeep','Joseph','Maria','Tenzin','Nikhil','Shreya','Rakesh','Divya','Manoj','Swati','Karthik','Bhavana','Imran'];
  const LAST = ['Sharma','Iyer','Reddy','Nair','Patel','Gupta','Menon','Rao','Das','Kulkarni','Singh','Banerjee','Joshi','Pillai','Khan','Fernandes','Chatterjee','Hegde','Shetty','Verma'];
  const CITIES = [['Bengaluru','Karnataka','560034'],['Mysuru','Karnataka','570001'],['Chennai','Tamil Nadu','600017'],['Hyderabad','Telangana','500081'],['Pune','Maharashtra','411001'],['Mumbai','Maharashtra','400050'],['Kochi','Kerala','682016'],['New Delhi','Delhi','110017'],['Ahmedabad','Gujarat','380015'],['Kolkata','West Bengal','700019']];
  const STREETS = ['MG Road','Residency Road','4th Cross, Indiranagar','80 Feet Road','Brigade Road','Anna Salai','Banjara Hills Rd 12','FC Road','Linking Road','Marine Drive'];
  const OCC = ['Salaried','Self-employed','Business','Retired','Homemaker'];
  const INCOME = ['Below ₹3 lakh','₹3–6 lakh','₹6–12 lakh','₹12–25 lakh','Above ₹25 lakh'];

  // Fixed reference date so seeded data never changes between runs.
  const BASE = new Date(2026, 10, 30); // 30 Nov 2026
  function iso(d) { const z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
  function daysAgo(n) { const d = new Date(BASE); d.setDate(d.getDate() - n); return iso(d); }

  function seed() {
    const r = mulberry32(20261130);
    const pick = a => a[Math.floor(r() * a.length)];
    const int = (a, b) => a + Math.floor(r() * (b - a + 1));

    const users = [
      { username: 'agent',     password: 'Agent@123',   name: 'Priya Sharma', role: 'Agent',   email: 'priya.sharma@safenest.example', phone: '9876543210', branch: 'Bengaluru - Koramangala', status: 'Active', failed: 0 },
      { username: 'agent2',    password: 'Agent@123',   name: 'Arjun Nair',   role: 'Agent',   email: 'arjun.nair@safenest.example',   phone: '9876501234', branch: 'Chennai - T. Nagar',      status: 'Active', failed: 0 },
      { username: 'manager',   password: 'Manager@123', name: 'Rahul Mehta',  role: 'Manager', email: 'rahul.mehta@safenest.example',  phone: '9812345678', branch: 'Bengaluru - Koramangala', status: 'Active', failed: 0 },
      { username: 'suspended', password: 'Agent@123',   name: 'Kiran Rao',    role: 'Agent',   email: 'kiran.rao@safenest.example',    phone: '9800011122', branch: 'Pune - Shivajinagar',     status: 'Suspended', failed: 0 }
    ];

    // ---- Customers ----
    const customers = [];
    const usedEmail = {};
    for (let i = 0; i < 40; i++) {
      const fn = FIRST[i % FIRST.length], ln = pick(LAST);
      const c = pick(CITIES);
      let email = (fn + '.' + ln).toLowerCase() + '@example.com';
      if (usedEmail[email]) email = (fn + '.' + ln + i).toLowerCase() + '@example.com';
      usedEmail[email] = 1;
      const dob = new Date(int(1955, 2002), int(0, 11), int(1, 28));
      const pan = 'ABCDEFGHJKLMNPRSTUVWXYZ'.charAt(int(0, 22)) + 'BCDP' + String(int(1000, 9999)) + 'ABCDEFGHJK'.charAt(int(0, 9));
      customers.push({
        id: 'CUS-' + (10001 + i), title: ['Mr', 'Ms', 'Mrs', 'Dr'][int(0, 3)], firstName: fn, middleName: '', lastName: ln,
        dob: iso(dob), gender: i % 2 ? 'Female' : 'Male', maritalStatus: pick(['Single', 'Married', 'Married', 'Divorced']),
        email, mobile: String(int(6, 9)) + String(int(100000000, 999999999)), altMobile: '',
        contactPrefs: ['Email', 'SMS'], address1: int(1, 300) + ', ' + pick(STREETS), address2: '', city: c[0], state: c[1], pin: c[2],
        pan, occupation: pick(OCC), employer: '', income: pick(INCOME),
        nominee: null, owner: i % 3 === 2 ? 'agent2' : 'agent', createdAt: daysAgo(int(30, 400))
      });
    }
    // Known record used by expected tests (duplicate email / mobile / PAN checks)
    Object.assign(customers[10], { title: 'Ms', firstName: 'Ananya', lastName: 'Iyer', gender: 'Female', email: 'ananya.iyer@example.com', mobile: '9845012345', pan: 'ABCPI1234K', city: 'Bengaluru', state: 'Karnataka', pin: '560034', owner: 'agent' });

    // ---- Policies ----
    const TYPES = ['Motor', 'Health', 'Home', 'Life'];
    const SI = { Motor: [300000, 500000, 800000, 1200000], Health: [500000, 1000000, 1500000, 2500000], Home: [2500000, 5000000, 7500000], Life: [5000000, 10000000, 20000000] };
    const RATE = { Motor: 0.025, Health: 0.022, Home: 0.0009, Life: 0.0011 };
    const policies = [];
    for (let i = 0; i < 60; i++) {
      const cust = customers[int(0, customers.length - 1)];
      const type = TYPES[i % 4];
      const si = pick(SI[type]);
      const start = daysAgo(int(1, 360));
      const roll = r();
      const status = roll < 0.72 ? 'Active' : roll < 0.84 ? 'Pending Approval' : roll < 0.94 ? 'Expired' : 'Cancelled';
      policies.push({
        id: 'POL-2026-' + String(40001 + i), customerId: cust.id, customerName: cust.firstName + ' ' + cust.lastName,
        type, sumInsured: si, premium: Math.round(si * RATE[type] * (0.9 + r() * 0.3) * 1.18),
        startDate: start, frequency: pick(['Annual', 'Annual', 'Half-yearly', 'Monthly']), status,
        agent: cust.owner, createdAt: start, details: {}
      });
    }

    Object.assign(policies[0], { customerId: customers[10].id, customerName: 'Ananya Iyer', agent: 'agent', status: 'Active' });
    Object.assign(policies[1], { status: 'Active' });

    // ---- Claims ----
    const claims = [];
    const STATUSES = ['Pending', 'Pending', 'Under Review', 'Approved', 'Approved', 'Rejected'];
    const DESC = { Motor: ['Rear-end collision at signal', 'Windshield damage', 'Flood damage to engine', 'Theft of vehicle accessories'], Health: ['Hospitalisation - dengue', 'Appendectomy', 'Knee replacement surgery', 'Day-care cataract procedure'], Home: ['Water leakage damage', 'Burglary - electronics stolen', 'Short-circuit fire in kitchen', 'Storm damage to roof'], Life: ['Death claim - natural causes', 'Accidental disability benefit', 'Critical illness rider claim', 'Maturity benefit query'] };
    for (let i = 0; i < 87; i++) {
      const p = policies[int(0, policies.length - 1)];
      const amount = int(5, 400) * 1000;
      const status = pick(STATUSES);
      const filedAgo = int(0, 200);
      const filed = daysAgo(filedAgo);
      const c = {
        id: 'CLM-' + (1001 + i), policyId: p.id, customerName: p.customerName, type: p.type,
        incidentDate: daysAgo(filedAgo + int(0, 30)), filedDate: filed,
        amount, approvedAmount: status === 'Approved' ? Math.round(amount * (0.7 + r() * 0.3) / 100) * 100 : null,
        status, description: pick(DESC[p.type]),
        history: [{ at: filed, by: 'System', action: 'Claim registered' }]
      };
      if (status === 'Approved') c.history.push({ at: filed, by: 'Rahul Mehta', action: 'Approved ₹' + c.approvedAmount.toLocaleString('en-IN') });
      if (status === 'Rejected') { c.rejectReason = 'Insufficient documents'; c.history.push({ at: filed, by: 'Rahul Mehta', action: 'Rejected — Insufficient documents' }); }
      if (status === 'Under Review') c.history.push({ at: filed, by: 'Priya Sharma', action: 'Moved to review' });
      claims.push(c);
    }
    // Known records used by expected tests
    Object.assign(claims[0], { policyId: policies[0].id, type: 'Motor', amount: 45000, status: 'Pending', approvedAmount: null, description: 'Rear-end collision at signal', customerName: 'Ananya Iyer', filedDate: daysAgo(3), incidentDate: daysAgo(6), history: [{ at: daysAgo(3), by: 'System', action: 'Claim registered' }] });
    Object.assign(claims[1], { policyId: policies[1].id, customerName: policies[1].customerName, type: 'Health', amount: 185000, status: 'Pending', approvedAmount: null, description: 'Knee replacement surgery', filedDate: daysAgo(5), incidentDate: daysAgo(9), history: [{ at: daysAgo(5), by: 'System', action: 'Claim registered' }] });
    Object.assign(claims[2], { status: 'Approved', amount: 60000, approvedAmount: 52000, history: [{ at: daysAgo(20), by: 'System', action: 'Claim registered' }, { at: daysAgo(12), by: 'Rahul Mehta', action: 'Approved ₹52,000' }] });
    // Approval-limit boundary records (Agent limit is ₹50,000 inclusive)
    Object.assign(claims[5], { amount: 50000, status: 'Under Review', approvedAmount: null });
    Object.assign(claims[6], { amount: 50001, status: 'Under Review', approvedAmount: null });
    Object.assign(claims[3], { status: 'Rejected', rejectReason: 'Not covered under policy', history: [{ at: daysAgo(30), by: 'System', action: 'Claim registered' }, { at: daysAgo(25), by: 'Rahul Mehta', action: 'Rejected — Not covered under policy' }] });

    const team = users.filter(u => u.role === 'Agent').map(u => ({ username: u.username, name: u.name, branch: u.branch, active: u.status === 'Active' }));
    team.push({ username: 'neha.k', name: 'Neha Kapoor', branch: 'Mumbai - Bandra', active: true });

    return {
      schema: 3, users, customers, policies, claims, team,
      settings: {}, documents: {}, drafts: {}, seq: { customer: 10041, policy: 40061, claim: 1088 }
    };
  }

  global.SN_SEED = seed;
})(window);
