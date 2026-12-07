# SafeNest Insurance — Test-Automation Demo Portal

A realistic insurance policy-management portal for **testing AI test-generation and self-healing tools**.
SafeNest Insurance is a **fictitious company**; all customers, policies and claims are fake data.

- Pure **HTML, CSS and JavaScript** — no build step, no backend, no dependencies
- Data is stored in the browser's **localStorage** (seeded automatically, deterministic)
- Three **locator difficulty levels** and two **UI versions**, switched with URL parameters

---

## 1. Run it

### Locally
Any static web server works (opening the files with `file://` is not recommended because some browsers restrict localStorage and iframes there).

```bash
cd safenest-insurance
python3 -m http.server 8080        # or: npx serve .
# open http://localhost:8080/index.html
```

### GitHub Pages
1. Create a repository and push this folder's contents to the root of the `main` branch.
2. **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**.
3. Open `https://<user>.github.io/<repo>/index.html`. (`.nojekyll` is included so files are served as-is.)

### Netlify
Drag the folder onto **app.netlify.com/drop**, or connect the repo with *Build command* empty and *Publish directory* `.`.

---

## 2. Test users

| Username | Password | Name | Role | Notes |
|---|---|---|---|---|
| `agent` | `Agent@123` | Priya Sharma | Agent | Owns most demo customers |
| `agent2` | `Agent@123` | Arjun Nair | Agent | Second agent, for data-isolation tests |
| `manager` | `Manager@123` | Rahul Mehta | Manager | Sees everything, approves any claim, has the Team tab |
| `suspended` | `Agent@123` | Kiran Rao | Agent | Always rejected: "account has been suspended" |

You can also log in with the work email (e.g. `priya.sharma@safenest.example`).
Three wrong passwords lock an account — reset demo data to unlock.

**Other demo values:** 2FA code `123456` · discount codes `SAFE10`, `NEST5` (valid), `NEWYEAR25` (expired).

---

## 3. URL parameters

Add them to any page. They are remembered for the browser tab, and every internal link carries them.

| Parameter | Values | Default |
|---|---|---|
| `level` | `easy`, `medium`, `hard` | `easy` |
| `version` | `1`, `2` | `1` |
| `reset` | `1` — wipe and re-seed all data, and sign out | — |

Examples:

```
index.html?level=easy&version=1&reset=1
claims.html?level=hard&version=2
policy.html?customer=CUS-10011        # wizard with customer pre-selected
settings.html#documents               # open a specific settings tab
```

A small **Test env** bar in the bottom-right corner shows the active level/version, lets you switch them and has a **Reset data** button.

### Locator difficulty — `level`

| | easy | medium | hard |
|---|---|---|---|
| `id` | Stable, meaningful (e.g. `customer-email`) | None | **Random on every page load** |
| `data-testid` | Same as `id` | None | None |
| `name` attributes | Yes | None (radio groups get random names) | Random |
| Labels / ARIA | Yes | **Only way in** — every field has a real label or `aria-label` | Yes |
| Duplicate button texts | No | No | Yes — e.g. two **Login** buttons (form + SSO), header **Search** + claims **Search**, two **Save** buttons on the customer form (draft + submit), **Save** on every Settings tab, **Continue** banner on the policy wizard |
| Shadow DOM | No (light DOM) | No | Policy **terms & conditions** checkbox lives in an **open shadow root** of `<sn-terms>` |
| iframe | No | No | Claim **approve/reject form** is inside an iframe (`claim-review.html`, title *Claim decision form*) |
| Lazy loading | No | No | Dashboard policies table, customer **Nominee** section and each **Settings tab** render only when scrolled into view / first opened |
| Fake API delay | ~150 ms | ~500 ms | **2 seconds** (login, saves, searches, dropdown option loading, wizard step 2) |

### UI version — `version`

Version 2 is a "release" of the same product. **Business rules and flows are identical**; what changes:

- **Layout:** left sidebar → top navigation; logout moves into a user dropdown (**Sign out**); login becomes a split screen.
- **Labels:** e.g. *Login → Sign in*, *Create Customer → Add New Client / Save Client*, *Next → Continue*, *Back → Previous*, *Submit Policy → Issue Policy*, *Approve/Reject → Accept/Decline*, *Search → Find*, *View → Details*.
- **Positions / order:** customer form sections reordered and buttons moved to the top; KPI cards reversed; table columns reordered (claims actions column first); wizard stepper becomes vertical; settings tabs become vertical; dialog buttons reversed; toasts move to the bottom-left.
- **IDs:** on `level=easy`, ids and `data-testid`s are renamed (e.g. `login-username → signin-user`, `customer-submit → save-client-btn`, `claims-search → claim-lookup`; all others follow `sn_camelCase`, e.g. `customer-email → sn_customerEmail`).

Typical self-healing experiment: record/generate tests on `version=1`, then run them unchanged on `version=2` at the same level.

---

## 4. Modules

| # | Module | Page | Highlights |
|---|---|---|---|
| 1 | Login | `index.html` | Validation, lockout after 3 failures, suspended user, remember me, show/hide password, forgot-password dialog, deep-link redirect |
| 2 | Dashboard | `dashboard.html` | Role-based KPI cards, sortable/filterable policies table, "show more", policy details dialog |
| 3 | Create Customer | `customer.html` | Long form, custom dropdowns (incl. searchable async), typeable date picker, conditional fields, duplicate checks, minor-nominee appointee |
| 4 | Create Policy | `policy.html` | 4-step wizard; Motor/Health/Home/Life conditional fields; inspection, mandate, add-on and approval rules; live premium breakdown |
| 5 | Claims | `claims.html` | Search, filters, date range, sorting, pagination with page size, CSV export, approve/reject dialogs with validation, agent ₹50,000 authority limit |
| 6 | Settings | `settings.html` | Tabs (hash deep links), toggles with dependencies, photo & document upload with type/size/duplicate checks, password rules, 2FA dialog, Manager-only Team tab |

---

## 5. Seeded data (deterministic)

40 customers, 60 policies, 87 claims, 4 users. The same records are generated on every reset, so tests can rely on them. Useful records:

- **Ananya Iyer** — `CUS-10011`, `ananya.iyer@example.com`, mobile `9845012345`, PAN `ABCPI1234K` (duplicate-check tests)
- **CLM-1001** — ₹45,000 Motor, Pending (agent can approve)
- **CLM-1002** — ₹1,85,000 Health, Pending (manager only)
- **CLM-1006 / CLM-1007** — ₹50,000 / ₹50,001 Under Review (agent limit boundary)
- **CLM-1003** Approved, **CLM-1004** Rejected
- New IDs start at **CUS-10041** and **POL-2026-40061**

Expected counts (KPIs, filter results) are listed in `expected-tests/`.

---

## 6. Requirements and expected tests

```
requirements/        one file per module
  01-login.md          Version A: clear user stories with acceptance criteria
  ...                  Version B: vague, customer-style request
expected-tests/      one file per module
  01-login.md          positive, negative and edge cases with exact expected results
  ...
```

Suggested evaluation: feed the **clear** or the **vague** requirements to the AI tool, generate tests, then compare against `expected-tests/` for coverage (found / missed cases), correctness of expected results, and noise (invented behaviour). Then run the generated tests across `level` and `version` to measure locator robustness and self-healing.

---

## 7. Project structure

```
index.html  dashboard.html  customer.html  policy.html  claims.html  settings.html
claim-review.html          iframe page used by Claims on level=hard
404.html  .nojekyll
css/styles.css
js/seed.js                 deterministic demo data
js/core.js                 level/version handling, storage, session, delays, toasts, modals, app shell
js/ui.js                   form components: input, custom dropdown, date picker, radios, toggles, file upload, <sn-terms>
js/login.js  dashboard.js  customer.js  policy.js  claims.js  claim-form.js  claim-review.js  settings.js
requirements/  expected-tests/
```

**Notes:** data lives in each browser's localStorage (key `safenest.db`), so every tester/browser has its own copy. Clearing site data or `?reset=1` restores the seed. Uploaded files are not stored — only their name, type and size.
