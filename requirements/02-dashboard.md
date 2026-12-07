# Module 2 — Dashboard

Page: `dashboard.html`

---

## Version A — Clear requirements

**Epic:** Give each user an at-a-glance view of their book of business.

### US-DASH-01 — Greeting
1. The page title is **Dashboard** and the subtitle greets the user by first name (*"Good morning / afternoon / evening, {name}."* based on local time).

### US-DASH-02 — Summary cards (KPIs)
Four summary cards are shown at the top.

| Card | Agent sees | Manager sees |
|---|---|---|
| **Active Policies** | Count of the agent's own policies with status *Active* | Count of all *Active* policies |
| **Premium Collected** | Sum of premium of the agent's *Active* policies, in ₹ with Indian digit grouping | Same, for all policies |
| **Open Claims** | Claims in *Pending* or *Under Review* on the agent's policies | All *Pending* + *Under Review* claims |
| 4th card | **My Customers** — customers assigned to the agent | **Pending Approvals** — policies in *Pending Approval* + *Pending* claims above ₹50,000 |

1. Clicking **Open Claims** or **Pending Approvals** opens the Claims page. Clicking **My Customers** opens Create Customer.
2. With the seeded demo data: Agent `agent` → 29 / ₹6,43,049 / 30 / 27. Manager → 41 / ₹10,13,211 / 50 / 36.

### US-DASH-03 — Recent Policies table
1. Columns: Policy No., Customer (name + customer ID), Type, Sum Insured, Premium, Start Date (DD/MM/YYYY), Status.
2. Default sort: Start Date, newest first. Clicking a sortable header sorts ascending; clicking again sorts descending.
3. The table shows 10 rows. **Show more** adds 10 more rows and disappears when all rows are shown.
4. A caption shows *"Showing X of Y policies"*.
5. A text filter matches Policy No. or Customer name (case-insensitive, partial match) as the user types.
6. A **Status** dropdown filters by All / Active / Pending Approval / Expired / Cancelled.
7. If nothing matches, the table shows *"No policies found"*.
8. Clicking a Policy No. opens a details dialog (customer, product, sum insured, premium, frequency, start date, status, agent, related claims).
9. Status is shown as a coloured badge.

### US-DASH-04 — Quick actions
1. **+ New Customer**, **+ New Policy** and **Review Claims** buttons navigate to the respective modules.

---

## Version B — Vague requirements

> The home page should show the important numbers — how many policies, how much money, how many claims are waiting — and a list of the latest policies. Agents should only see their own stuff, managers see everything. It would be nice to search and sort the list. Some shortcuts to the common tasks would help too.
