# Module 3 — Create Customer

Page: `customer.html`

---

## Version A — Clear requirements

**Epic:** Onboard a new customer with complete KYC before a policy is issued.

### US-CUS-01 — Capture customer details
The form has five sections. Fields marked * are mandatory.

| Section | Field | Control | Rules |
|---|---|---|---|
| Personal | Title | Custom dropdown | Mr / Ms / Mrs / Dr (optional) |
| | First name * | Text | 2–40 chars; letters, spaces, apostrophe, hyphen |
| | Middle name | Text | Letters only (optional) |
| | Last name * | Text | Same as first name |
| | Date of birth * | Date picker (DD/MM/YYYY, typeable) | Valid date, not in the future, age **18–75** |
| | Gender * | Radio | Male / Female / Other |
| | Marital status | Custom dropdown | Single / Married / Divorced / Widowed |
| Contact | Email address * | Email | Valid format, **unique** across customers (case-insensitive) |
| | Mobile number * | +91 prefix | 10 digits, starts with 6–9, **unique**; non-digits are stripped |
| | Alternate mobile | +91 prefix | Same format, must differ from primary mobile |
| | Preferred communication * | Checkboxes | At least one of Email / SMS / WhatsApp |
| Address | Address line 1 * | Text | max 100 |
| | Address line 2 | Text | optional |
| | City * | Text | letters, spaces, dot, hyphen |
| | State * | **Searchable** custom dropdown (options load asynchronously) | Indian states |
| | PIN code * | Text | 6 digits, cannot start with 0 |
| KYC & occupation | PAN * | Text (auto-uppercase) | Format `ABCDE1234F`, **unique** |
| | Occupation * | Custom dropdown | Salaried / Self-employed / Business / Student / Retired / Homemaker / Other |
| | Employer name * | Text | **Shown only when Occupation = Salaried** |
| | Please specify occupation * | Text | **Shown only when Occupation = Other** |
| | Annual income * | Custom dropdown | Income ranges |
| Nominee (optional) | Nominee full name | Text | Required if any nominee field is filled; cannot equal the customer's own name |
| | Relationship | Custom dropdown | Required if any nominee field is filled |
| | Nominee date of birth | Date picker | Not in the future |
| | Appointee name * | Text | **Shown only when the nominee is under 18**, with a warning notice |
| Consent | Consent checkbox * | Checkbox | Must be ticked |

### US-CUS-02 — Validation behaviour
1. Errors appear under each invalid field, the field is highlighted, and a summary at the top says *"Please correct the N highlighted field(s) before saving."*
2. Focus moves to the first invalid field.
3. Typing in a field clears its error.
4. Key messages: *"A customer with this email already exists"*, *"This mobile number is already registered"*, *"A customer with this PAN already exists"*, *"Customer must be at least 18 years old"*, *"Enter a valid PAN (e.g. ABCDE1234F)"*, *"Enter a valid 6-digit PIN code"*, *"Select at least one communication preference"*, *"Appointee name is required for a minor nominee"*, *"Customer consent is required to proceed"*.

### US-CUS-03 — Save
1. **Create Customer** saves the record and shows a success panel with the new ID (format `CUS-1004x`, first new ID is **CUS-10041**) and a toast.
2. The success panel offers **Create policy for this customer** (opens the policy wizard with the customer pre-selected) and **Create another customer**.
3. The new customer is assigned to the logged-in user.

### US-CUS-04 — Reset and cancel
1. **Reset** asks for confirmation, then clears every field, hides conditional fields and removes errors.
2. **Cancel** returns to the dashboard; if names/email/mobile have been typed it asks *"Discard changes?"* first.

---

## Version B — Vague requirements

> We need a form to add new customers. Capture the usual — name, date of birth, contact details, address, PAN, job and income. A nominee is optional. We've had problems with duplicates and with people entering junk phone numbers, so please validate properly. Customers must be adults. If someone is salaried we need their company name. The form is long so make it easy to use.
