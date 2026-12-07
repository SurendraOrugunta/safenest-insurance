# Expected test cases — Claims

Seeded facts (after `?reset=1`): 87 claims — Pending 32, Under Review 18, Approved 23, Rejected 14; Motor 24, Health 20, Home 22, Life 21.
Known records: **CLM-1001** Ananya Iyer, Motor, ₹45,000, Pending · **CLM-1002** Saanvi Gupta, Health, ₹1,85,000, Pending · **CLM-1003** Approved · **CLM-1004** Rejected · **CLM-1006** ₹50,000 Under Review · **CLM-1007** ₹50,001 Under Review (agent limit boundary).

| ID | Type | Scenario | Steps / data | Expected result |
|---|---|---|---|---|
| CLM-P01 | Positive | Default listing | Open Claims | "Showing 1–10 of 87 claims"; first row CLM-1001; page 1 active |
| CLM-P02 | Positive | Search by claim ID | `CLM-1001` → Search | 1 row, "Showing 1–1 of 1 claim" |
| CLM-P03 | Positive | Search by policy no. | `POL-2026-40002` | CLM-1002, CLM-1010, CLM-1026 |
| CLM-P04 | Positive | Search by customer, case-insensitive | `iyer` | 14 claims |
| CLM-P05 | Positive | Search with Enter key | Type `CLM-1002`, press Enter | 1 row |
| CLM-P06 | Positive | Status filter | Status = Rejected | 14 claims, all Rejected |
| CLM-P07 | Positive | Type + status combined | Motor + Pending | 7 claims |
| CLM-P08 | Positive | Date range | From 01/11/2026, To 30/11/2026 | 9 claims, all incident dates in November 2026 |
| CLM-P09 | Positive | Sort by amount | Click Claimed Amount twice | Descending: first row CLM-1073 (₹3,99,000) |
| CLM-P10 | Positive | Pagination | Next → page 2 | "Showing 11–20 of 87 claims"; Previous enabled |
| CLM-P11 | Positive | Last page | Click page 9 | "Showing 81–87 of 87 claims"; Next disabled |
| CLM-P12 | Positive | Rows per page | Rows per page = 25 | "Showing 1–25 of 87"; 4 pages |
| CLM-P13 | Positive | View claim | View on CLM-1003 | Dialog with Approved status, approved amount ₹52,000 and history |
| CLM-P14 | Positive | Agent approves within limit | `agent`: Approve CLM-1001 → amount 40000, NEFT, verified → Confirm Approval | Toast "Claim CLM-1001 approved for ₹40,000."; row status Approved; actions show only View |
| CLM-P15 | Positive | Manager approves high value | `manager`: Approve CLM-1002, 185000 | Approved |
| CLM-P16 | Positive | Reject with reason | Reject CLM-1005: reason *Insufficient documents*, comments ≥ 20 chars | Status Rejected; history "Rejected — Insufficient documents" |
| CLM-P17 | Positive | SIU referral | Reject with *Fraud suspected*, tick SIU | History "… (referred to SIU)" |
| CLM-P18 | Positive | Reset filters | Apply search + filters + sort → Reset filters | All cleared, 87 claims, sorted by Claim ID |
| CLM-P19 | Positive | Export CSV | Filter Rejected → Export CSV | CSV downloaded with header + 14 rows |
| CLM-P20 | Positive | Decision persists | Approve a claim, reload page | Still Approved |
| CLM-N01 | Negative | Agent above limit | `agent`: CLM-1002 (₹1,85,000) | Approve/Reject disabled; "Manager approval required" |
| CLM-N02 | Negative | Approve more than claimed | CLM-1001, amount 50000 | "Approved amount cannot exceed the claimed amount (₹45,000)" |
| CLM-N03 | Negative | Approve zero / empty | 0, then empty | "Approved amount must be greater than zero" / "Approved amount is required" |
| CLM-N04 | Negative | Decimal amount | 40000.50 | "Enter the amount in whole rupees" |
| CLM-N05 | Negative | Missing payment mode / verification | Leave empty | "Select a payment mode", "Please confirm the documents have been verified" |
| CLM-N06 | Negative | Reject without reason | Confirm Rejection | "Select a rejection reason", "Comments are required" |
| CLM-N07 | Negative | Short comments | 9 chars | "Comments must be at least 20 characters (9/20)" |
| CLM-N08 | Negative | No search results | `XYZ999` | "No claims match your search"; "0 claims found"; pager hidden |
| CLM-N09 | Negative | One-character search | `C` | "Enter at least 2 characters to search" |
| CLM-N10 | Negative | To before From | From 10/11/2026, To 01/11/2026 | "To date must be on or after the From date" |
| CLM-N11 | Negative | Invalid / future date | `32/13/2026`, tomorrow | Format error / "Date cannot be after …" |
| CLM-N12 | Negative | Decided claims not actionable | CLM-1003, CLM-1004 | Only View button |
| CLM-E01 | Edge | Agent approval boundary | `agent`: CLM-1006 (₹50,000) and CLM-1007 (₹50,001), both Under Review | CLM-1006 Approve/Reject enabled; CLM-1007 disabled with "Manager approval required" |
| CLM-E02 | Edge | Partial approval | CLM-1001 approve 30000 | Saved with ₹30,000 (less than claimed) |
| CLM-E03 | Edge | Cancel dialog | Open Approve → Cancel / Esc / click backdrop | Dialog closes; claim unchanged |
| CLM-E04 | Edge | Filter returns to page 1 | Go to page 3 → change status | Page 1 shown |
| CLM-E05 | Edge | Page size larger than results | Status Rejected + 50 rows | "Showing 1–14 of 14"; single page |
| CLM-E06 | Edge | Comments counter | Type in comments | Counter shows N / 500; max 500 chars |
| CLM-E07 | Edge | Search trims spaces | `  CLM-1001  ` | 1 row |
| CLM-E08 | Edge (hard) | Iframe decision form | `level=hard`, Approve | Form fields are inside an iframe titled *Claim decision form*; table updates after ~2 s |
| CLM-E09 | Edge (hard) | Duplicate "Search" buttons | `level=hard` | Header global search button also reads **Search** and only shows an info toast |
| CLM-E10 | Edge (hard) | Slow search | `level=hard` | "Fetching claims…" ~2 s on every search/filter/sort |

**Version 2 differences:** title **Claims Desk**, filters in a left panel, search button **Find**, actions column first with **Details / Accept / Decline**, dialog buttons **Accept & settle** / **Decline claim**, pager **‹ Prev / Next ›** and **Show**, export **Download CSV**, column order changed.
