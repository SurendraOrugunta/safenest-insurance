# Expected test cases — Create Policy (wizard)

Customer used: **Ananya Iyer (CUS-10011)**, age 46 as of Dec 2026. "Today" = the date the test runs.

| ID | Type | Scenario | Steps / data | Expected result |
|---|---|---|---|---|
| POL-P01 | Positive | Motor policy, new car (agent) | Ananya → Motor → Private car, `KA01AB1234`, Hyundai, Creta, 2023, Petrol → ₹5 lakh, start today, Annual → accept terms → Submit | **POL-2026-40061**, status **Active** |
| POL-P02 | Positive | Health individual | Health → Individual, eldest 50, PED No → ₹10 lakh, Annual | Active policy |
| POL-P03 | Positive | Health family floater | Family floater, 2 adults, 1 child, eldest 50 | Adults/Children fields shown; saved |
| POL-P04 | Positive | Home owned with jewellery | Owned, 1200 sq ft, 2010, contents 500000, jewellery 200000 | Saved; review shows jewellery value |
| POL-P05 | Positive | Life term | Term Protect, 20 years, non-smoker, ₹50 lakh | Agent: **Pending Approval** (≥ ₹50 lakh) |
| POL-P06 | Positive | Monthly with mandate | Health, Monthly, bank + holder + IFSC `METR0001234` | Mandate block shown; review shows "Monthly instalment … × 12" |
| POL-P07 | Positive | Discount code | `safe10` | Review shows "Discount (SAFE10)" line |
| POL-P08 | Positive | Back keeps values | Step 2 → Back → Next | Values still filled |
| POL-P09 | Positive | Edit from review | Review → Edit on Cover & payment | Jumps to step 3 |
| POL-P10 | Positive | Pre-selected customer | `policy.html?customer=CUS-10011` | Customer dropdown shows Ananya Iyer |
| POL-P11 | Positive | Manager never needs approval | Manager issues ₹1 crore Life policy | Status Active |
| POL-P12 | Positive | Searchable customer | Type `10011` in customer search | Only Ananya Iyer listed |
| POL-N01 | Negative | Next on empty step 1 | Next | "Select a customer", "Select a policy type"; banner "Please fix 2 errors on this step to continue." |
| POL-N02 | Negative | Invalid registration | `KA-ABC-12` | "Enter a valid registration number (e.g. KA01AB1234)" |
| POL-N03 | Negative | Duplicate active vehicle | Issue P01, then another Motor policy with `KA 01 AB 1234` | "An active policy already exists for this vehicle" |
| POL-N04 | Negative | Old car without inspection date | Year = current year − 12 | Notice shown; "Preferred inspection date is required" |
| POL-N05 | Negative | Inspection date out of range | Today, or today + 20 | "Inspection must be scheduled from tomorrow onwards" / "…within the next 15 days" |
| POL-N06 | Negative | Family floater with 1 member | 1 adult, 0 children | "A family floater must cover at least 2 members" |
| POL-N07 | Negative | Eldest age below customer age | Eldest 30 for Ananya (46) | "Eldest member age cannot be less than the customer's age (46)" |
| POL-N08 | Negative | Eldest age out of range | 70, then 17 | "Age of eldest member must be between 18 and 65" |
| POL-N09 | Negative | PED Yes without details | PED Yes, details `bp` | "Please provide at least 10 characters" |
| POL-N10 | Negative | Jewellery > contents | contents 100000, jewellery 200000 | "Jewellery value cannot exceed the total contents value" |
| POL-N11 | Negative | Life maturity age > 75 | Ananya (46), term 30 | "Age at maturity (76) cannot exceed 75 years" |
| POL-N12 | Negative | Life for customer over 60 | Krishna Singh (CUS-10008, age 66) + Life | "Life cover is available only for customers up to 60 years …" |
| POL-N13 | Negative | Smoker above ₹1 crore | Smoker Yes → ₹2 crore | "Maximum sum assured for tobacco users is ₹1 crore" |
| POL-N14 | Negative | Start date in past / > 60 days | Yesterday, today + 61 | "Start date cannot be in the past" / "Start date must be within 60 days from today" |
| POL-N15 | Negative | Invalid IFSC | `METR123` | "Enter a valid 11-character IFSC (e.g. ABCD0123456)" |
| POL-N16 | Negative | Invalid / expired discount | `HELLO`, `NEWYEAR25` | "Invalid discount code" / "This discount code has expired" |
| POL-N17 | Negative | Submit without terms | Review → Submit | "You must accept the terms & conditions to submit" |
| POL-N18 | Negative | Seating out of range | Commercial → Taxi → seating 1 | "Seating capacity must be between 2 and 50" |
| POL-E01 | Edge | Motor allows Annual only | Motor on step 3 | Half-yearly, Quarterly, Monthly disabled |
| POL-E02 | Edge | Two-wheeler can't be Diesel | Vehicle type Two-wheeler | Diesel option disabled |
| POL-E03 | Edge | Make list depends on vehicle type | Car → Two-wheeler | Make options change (Hero, Bajaj, TVS…) and previous make is cleared |
| POL-E04 | Edge | Zero depreciation for > 5-year-old car | Year = current year − 7 | Zero depreciation disabled with note |
| POL-E05 | Edge | Maternity only for family | Individual health | Maternity cover disabled |
| POL-E06 | Edge | Previous claim forces NCB 0 | Renewal on, previous claims Yes | NCB = 0% and disabled with hint |
| POL-E07 | Edge | Rented home | Ownership Rented | Area/year hidden; contents-only notice shown |
| POL-E08 | Edge | Medical check-up above 55 | Eldest 58 | Notice + mandatory consent checkbox; agent policy → Pending Approval |
| POL-E09 | Edge | Old car → approval | Agent, vehicle > 10 years | Review shows approval notice; status **Pending Approval** |
| POL-E10 | Edge | Changing type resets progress | Reach step 3, go to step 1, switch Motor → Health | Stepper steps 2–4 no longer clickable; step 2 shows Health fields |
| POL-E11 | Edge | Stepper can't skip ahead | On step 1 click step 4 in stepper | Not clickable (disabled) |
| POL-E12 | Edge | Premium maths | Note base/add-ons/discount/loading | GST = 18% of net; total = net + GST; instalment = total ÷ number of instalments (rounded) |
| POL-E13 | Edge | Label changes by product | Motor vs Life on step 3 | Field label *Insured declared value (IDV)* vs *Sum assured* |
| POL-E14 | Edge (hard) | Shadow DOM terms | `level=hard`, review step | Terms checkbox is inside an open shadow root of `<sn-terms>`; locator must pierce shadow DOM |
| POL-E15 | Edge (hard) | Slow step 2 | `level=hard` | "Fetching … product rules…" for ~2 s, Next disabled until loaded |
| POL-E16 | Edge (hard) | Duplicate "Continue" | `level=hard` | Banner button **Continue** (expired draft toast) vs wizard **Next** |

**Version 2 differences:** vertical stepper on the left, step names *Client & product / Risk details / Plan & payment / Confirm & issue*, buttons **Previous / Continue / Issue Policy**, labels *Client*, *Product*, terms text changes.
