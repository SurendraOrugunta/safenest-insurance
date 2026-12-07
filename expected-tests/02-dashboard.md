# Expected test cases — Dashboard

Seeded numbers assume `?reset=1` and no changes since.

| ID | Type | Scenario | Steps / data | Expected result |
|---|---|---|---|---|
| DASH-P01 | Positive | Agent KPI values | Log in as `agent` | Active Policies **29**, Premium Collected **₹6,43,049**, Open Claims **30**, My Customers **27** |
| DASH-P02 | Positive | Manager KPI values | Log in as `manager` | **41**, **₹10,13,211**, **50**, Pending Approvals **36** |
| DASH-P03 | Positive | Role-specific 4th card | Compare agent vs manager | Agent: *My Customers*; Manager: *Pending Approvals* |
| DASH-P04 | Positive | Greeting | Open dashboard | Subtitle starts with Good morning/afternoon/evening and the user's first name |
| DASH-P05 | Positive | Table default | Manager | "Showing 10 of 60 policies"; rows sorted by Start Date newest first |
| DASH-P06 | Positive | Show more | Click Show more | "Showing 20 of 60 policies" |
| DASH-P07 | Positive | Sort by Premium | Click Premium header twice | Ascending then descending; header shows ▲ / ▼ |
| DASH-P08 | Positive | Text filter by policy no. | Type `40001` | Only POL-2026-40001 (Ananya Iyer) |
| DASH-P09 | Positive | Text filter by customer | Type `ananya` | POL-2026-40001 and POL-2026-40048 only |
| DASH-P10 | Positive | Status filter | Status = Pending Approval (manager) | 8 policies, all with Pending Approval badge |
| DASH-P11 | Positive | Policy details dialog | Click POL-2026-40001 | Dialog shows Ananya Iyer (CUS-10011), Motor, related claim CLM-1001 |
| DASH-P12 | Positive | Card navigation | Click Open Claims | Claims page opens |
| DASH-P13 | Positive | Quick actions | Click + New Customer / + New Policy / Review Claims | Correct module opens |
| DASH-P14 | Positive | New policy reflected | Issue an Active policy as agent, return | Active Policies becomes 30 and the policy is first in the table |
| DASH-N01 | Negative | Filter with no match | Type `zzz` | "No policies found"; "Showing 0 of 0 policies" |
| DASH-N02 | Negative | Unauthenticated access | Open `dashboard.html` without session | Redirected to login |
| DASH-E01 | Edge | Agent data isolation | Log in as `agent2` | Table only contains agent2's 21 policies; no POL-2026-40001 |
| DASH-E02 | Edge | Filter + status combined | Text `iyer` + Status Active | Only Active policies of customers named Iyer |
| DASH-E03 | Edge | Show more disappears | Click Show more until all shown | Button disappears when all rows are visible |
| DASH-E04 | Edge | Filter resets paging | Show more, then type a filter | Count resets to max 10 shown |
| DASH-E05 | Edge (hard) | Lazy table + delays | `level=hard` | KPI skeletons for ~2 s; table loads only when scrolled into view, then after a further delay — tests must wait, not sleep blindly |

**Version 2 differences:** title **Overview**, KPI cards in reverse order with renamed labels (e.g. *Policies in force*, *Gross written premium*), table columns reordered (Status first), quick actions moved to a right-hand **Shortcuts** panel with new labels (*Add Client*, *Start a Quote*, *Go to Claims Desk*), **Load 10 more** instead of Show more, and a Recent activity panel.
