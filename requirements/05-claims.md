# Module 5 — Claims

Page: `claims.html` (decision form is inside an iframe, `claim-review.html`, on `level=hard`)

---

## Version A — Clear requirements

**Epic:** Let claims staff find claims quickly and record approve / reject decisions with an audit trail.

### US-CLM-01 — Search
1. A search box accepts Claim ID, Policy No. or Customer name (case-insensitive, partial match).
2. Search runs on **Search** click or **Enter** (not while typing).
3. A single character shows *"Enter at least 2 characters to search"*.
4. Clearing the box and searching again shows all claims.

### US-CLM-02 — Filters
1. **Status**: All / Pending / Under Review / Approved / Rejected.
2. **Claim type**: All / Motor / Health / Home / Life.
3. **Incident from / Incident to** date pickers (cannot be in the future). *To* before *From* → *"To date must be on or after the From date"*. Invalid date → *"Enter a valid date in DD/MM/YYYY format"*.
4. Filters combine with each other and with the search (AND).
5. **Reset filters** clears search, filters and sorting.
6. Any search/filter change returns to page 1.

### US-CLM-03 — Results table
1. Columns: Claim ID, Policy No., Customer, Type, Incident Date, Claimed Amount, Status, Actions.
2. Default sort: Claim ID ascending. Claim ID, Customer, Incident Date, Claimed Amount and Status are sortable (toggle asc/desc).
3. A caption shows *"Showing A–B of N claims"*; no results → *"No claims match your search"* and the pager is hidden.
4. **Export CSV** downloads the current filtered result set.

### US-CLM-04 — Pagination
1. Default 10 rows per page; **Rows per page** offers 10 / 25 / 50 (default can be changed in Settings → Preferences).
2. **Previous / Next** and numbered page buttons (with "…" for gaps). Previous is disabled on page 1, Next on the last page.

### US-CLM-05 — View claim
1. **View** opens a dialog with claim details, status and the history timeline (who did what, when).

### US-CLM-06 — Approve
1. **Approve** is available only for *Pending* and *Under Review* claims.
2. The approve dialog shows the claim summary and requires: **Approved amount** * (whole rupees, > 0, ≤ claimed amount; pre-filled with the claimed amount), **Payment mode** * (NEFT / Cheque / Cashless), optional **Remarks** (max 250), and the **documents verified** checkbox *.
3. **Confirm Approval** sets status to *Approved*, stores the amount, adds a history entry and shows a toast *"Claim CLM-xxxx approved for ₹X."*

### US-CLM-07 — Reject
1. The reject dialog requires **Rejection reason** * and **Comments to customer** * (20–500 chars, live counter).
2. Choosing *Fraud suspected* shows an optional **Refer to SIU** checkbox.
3. **Confirm Rejection** sets status to *Rejected* and records the reason in history.

### US-CLM-08 — Authority limits
1. **Agents** may approve/reject claims up to **₹50,000**. Above that, the buttons are disabled and the row shows *"Manager approval required"*.
2. **Managers** may decide any claim.
3. Already-decided claims show only **View**.

---

## Version B — Vague requirements

> The claims team needs a screen to see all claims, find a specific one, and approve or reject it. There are a lot of claims so it needs paging and filters. When rejecting we must give a reason. Agents shouldn't approve the big ones — only managers.
