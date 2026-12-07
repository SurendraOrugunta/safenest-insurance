# Module 4 — Create Policy (wizard)

Page: `policy.html` (optional `?customer=CUS-xxxxx` pre-selects a customer)

---

## Version A — Clear requirements

**Epic:** Quote and issue Motor, Health, Home and Life policies through a 4-step wizard.

### US-POL-01 — Wizard navigation
1. Steps: **1 Customer & Product → 2 Coverage Details → 3 Cover & Payment → 4 Review & Submit**. A stepper shows the current step and completed steps.
2. **Next** validates the current step; errors are shown inline plus a banner *"Please fix N error(s) on this step to continue."*
3. **Back** returns to the previous step without validating and keeps entered values. Back is disabled on step 1.
4. Completed steps in the stepper can be clicked to jump back. Changing the policy type on step 1 resets progress for later steps.
5. **Cancel** asks for confirmation, then returns to the dashboard.

### US-POL-02 — Step 1: Customer & product
1. **Customer** * — searchable dropdown (search by name or customer ID; options load asynchronously). Selecting a customer shows a summary (age, city, email).
2. **Policy type** * — Motor / Health / Home / Life (selectable cards).
3. Life cover is available only to customers aged **60 or below** → *"Life cover is available only for customers up to 60 years (customer is N)"*.

### US-POL-03 — Step 2: Coverage details (conditional by type)

**Motor**
- Vehicle type * (Private car / Two-wheeler / Commercial vehicle). *Diesel* fuel is disabled for two-wheelers.
- Registration number * — format like `KA01AB1234` (spaces/hyphens allowed, auto-uppercase). Duplicate active registration → *"An active policy already exists for this vehicle"*.
- Make * (options depend on vehicle type), Model *, Year of manufacture *, Fuel type *.
- If the vehicle is **older than 10 years**: show an inspection notice and a mandatory **Preferred inspection date** between **tomorrow and today + 15 days**.
- If Commercial: **Permit type** *; if permit is Passenger carrier or Taxi: **Seating capacity** * (2–50).
- Toggle **Renewal from previous insurer** → Previous insurer *, Previous policy expiry date * (today −90 to today +60 days), Any claims in previous policy? *, NCB % *. If a previous claim = **Yes**, NCB is forced to 0% and disabled.

**Health**
- Plan type * (Individual / Family floater). Family floater shows Adults * (1–2) and Children * (0–4); total members must be **≥ 2**.
- Age of eldest member * (18–65, whole number, not less than the customer's age). Above **55** → medical check-up notice and a mandatory consent checkbox.
- Pre-existing illness? * Yes → details textarea * (min 10 chars).

**Home**
- Property type *, Ownership * (Owned / Rented). **Owned** shows Built-up area * (300–20,000 sq ft) and Year of construction *. **Rented** shows a notice that only contents are covered.
- Contents value * (₹50,000–₹50,00,000).
- Jewellery cover toggle → Declared value * (₹10,000–₹10,00,000, not more than contents value).

**Life**
- Plan * (Term Protect / Endowment Saver), Policy term * (10–40 years). Customer age + term must be **≤ 75**.
- Tobacco user? * Yes → Cigarettes per day * (1–60).

### US-POL-04 — Step 3: Cover & payment
1. **Sum insured** * — options depend on product (label changes to *Insured declared value (IDV)* for Motor and *Sum assured* for Life). Tobacco users cannot exceed ₹1 crore sum assured.
2. **Policy start date** * — today up to today + 60 days.
3. **Payment frequency** * — Annual / Half-yearly / Quarterly / Monthly. Motor allows **Annual only**.
4. **Monthly or Quarterly** shows the e-mandate block: Bank *, Account holder name *, IFSC * (format `ABCD0123456`).
5. **Add-ons** depend on product. *Zero depreciation* is disabled for vehicles older than 5 years; *Maternity cover* only for Family floater.
6. **Discount code** (optional): `SAFE10` = 10%, `NEST5` = 5%, `NEWYEAR25` → *"This discount code has expired"*, anything else → *"Invalid discount code"*. Case-insensitive.

### US-POL-05 — Step 4: Review & submit
1. Shows summary blocks with **Edit** links back to each step and a premium breakdown: base, add-ons, discount, instalment loading (Half-yearly 2%, Quarterly 3%, Monthly 5%), GST 18%, **Total payable** and instalment amount.
2. The terms & conditions checkbox is mandatory → *"You must accept the terms & conditions to submit"*.
3. **Submit Policy** creates the policy (`POL-2026-4xxxx`, first new number **POL-2026-40061**) and shows a confirmation with the status.
4. **Approval rule:** for an **Agent**, the policy is *Pending Approval* if sum insured ≥ ₹50 lakh, or a Motor vehicle needs inspection, or the Health eldest member is over 55. Otherwise, and always for a **Manager**, it is *Active*. A notice on the review step warns when approval will be needed.

---

## Version B — Vague requirements

> Agents need to create policies for customers. We sell motor, health, home and life. Each product needs different information — e.g. for motor we need the car details, for health we need to know about illnesses. Old cars need an inspection. Customers can pay yearly or monthly; monthly needs a bank mandate. Show the premium before they confirm, and big policies should go to the manager first. Discount codes should work too.
