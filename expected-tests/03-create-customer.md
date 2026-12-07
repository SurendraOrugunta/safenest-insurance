# Expected test cases — Create Customer

Valid base data used below ("VALID"): First `Rohit`, Last `Kumar`, DOB `15/08/1990`, Gender Male, Email `rohit.kumar@example.com`, Mobile `9876512345`, Contact pref Email, Address `12, MG Road`, City `Bengaluru`, State Karnataka, PIN `560001`, PAN `ABCDE1234F`, Occupation Self-employed, Income ₹6–12 lakh, Consent ticked.

| ID | Type | Scenario | Steps / data | Expected result |
|---|---|---|---|---|
| CUS-P01 | Positive | Create with mandatory fields | VALID → Create Customer | Success panel, ID **CUS-10041**, toast "Customer CUS-10041 created successfully." |
| CUS-P02 | Positive | Create with all optional fields | VALID + title, middle name, marital status, alt mobile, address 2, nominee (adult) | Saved successfully |
| CUS-P03 | Positive | Searchable state dropdown | Open State, type `tam` | Only *Tamil Nadu* listed; selecting it shows it in the field |
| CUS-P04 | Positive | Date via calendar | Open calendar, pick year/month/day | Field shows DD/MM/YYYY |
| CUS-P05 | Positive | Date typed | Type `15081990` | Auto-formats to `15/08/1990` |
| CUS-P06 | Positive | PAN auto-uppercase | Type `abcde1234f` | Shows `ABCDE1234F` |
| CUS-P07 | Positive | Salaried shows employer | Occupation = Salaried | *Employer name* appears and is mandatory |
| CUS-P08 | Positive | Other shows specify | Occupation = Other | *Please specify occupation* appears |
| CUS-P09 | Positive | Minor nominee shows appointee | Nominee DOB = 01/01/2015 | Warning notice + mandatory *Appointee name* |
| CUS-P10 | Positive | Create policy from success | After P01 → Create policy for this customer | Policy wizard opens with Rohit Kumar pre-selected |
| CUS-P11 | Positive | Create another | After P01 → Create another customer | Empty form |
| CUS-P12 | Positive | Reset | Fill some fields → Reset → confirm | All fields empty, conditional fields hidden, errors cleared |
| CUS-N01 | Negative | Submit empty form | Create Customer | Banner "Please correct the 15 highlighted fields before saving."; focus on First name |
| CUS-N02 | Negative | Duplicate email | VALID with `ananya.iyer@example.com` | "A customer with this email already exists" |
| CUS-N03 | Negative | Duplicate mobile | VALID with `9845012345` | "This mobile number is already registered" |
| CUS-N04 | Negative | Duplicate PAN | VALID with `ABCPI1234K` | "A customer with this PAN already exists" |
| CUS-N05 | Negative | Under 18 | DOB = today minus 17 years | "Customer must be at least 18 years old" |
| CUS-N06 | Negative | Over 75 | DOB = 01/01/1940 | "Customer age cannot exceed 75 years" |
| CUS-N07 | Negative | Future DOB | Tomorrow's date | "Date of birth cannot be in the future" |
| CUS-N08 | Negative | Invalid date | `31/02/1990` | "Enter a valid date in DD/MM/YYYY format" |
| CUS-N09 | Negative | Invalid email | `rohit@` | "Enter a valid email address" |
| CUS-N10 | Negative | Mobile starting with 5 | `5876512345` | "Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9" |
| CUS-N11 | Negative | Mobile too short | `98765` | Same mobile error |
| CUS-N12 | Negative | Alt mobile same as primary | Alt = `9876512345` | "Alternate mobile must be different from the primary mobile" |
| CUS-N13 | Negative | Invalid PAN | `ABCD12345F` | "Enter a valid PAN (e.g. ABCDE1234F)" |
| CUS-N14 | Negative | Invalid PIN | `012345` | "Enter a valid 6-digit PIN code" |
| CUS-N15 | Negative | Name with digits | First name `R0hit` | "First name must be 2–40 letters …" |
| CUS-N16 | Negative | No communication preference | Untick all | "Select at least one communication preference" |
| CUS-N17 | Negative | Consent missing | VALID without consent | "Customer consent is required to proceed" |
| CUS-N18 | Negative | Partial nominee | Only nominee relationship | "Nominee name is required when nominee details are entered" |
| CUS-N19 | Negative | Minor nominee without appointee | Nominee DOB 01/01/2015, no appointee | "Appointee name is required for a minor nominee" |
| CUS-N20 | Negative | Self as nominee | Nominee name `Rohit Kumar` | "Customer cannot be their own nominee" |
| CUS-N21 | Negative | Salaried without employer | Occupation Salaried, employer empty | "Employer name is required for salaried customers" |
| CUS-E01 | Edge | Age exactly 18 today | DOB = today minus 18 years | Accepted |
| CUS-E02 | Edge | Single-character name | First name `A` | Name validation error |
| CUS-E03 | Edge | Name with apostrophe/hyphen | `D'Souza-Rao` | Accepted |
| CUS-E04 | Edge | Mobile field strips letters | Type `98ab76` | Field shows `9876` |
| CUS-E05 | Edge | Email uniqueness is case-insensitive | `Ananya.Iyer@Example.com` | Duplicate email error |
| CUS-E06 | Edge | Switching occupation hides field | Salaried (fill employer) → Business | Employer field hidden and not validated |
| CUS-E07 | Edge | Error clears on typing | Trigger first-name error, then type | Error disappears |
| CUS-E08 | Edge | Cancel with unsaved data | Type a name → Cancel | "Discard changes?" confirmation; Discard → dashboard |
| CUS-E09 | Edge | ID sequence | Create two customers | CUS-10041 then CUS-10042 |
| CUS-E10 | Edge (hard) | Lazy nominee section + duplicate "Save" | `level=hard` | Nominee section loads only after scrolling into view (+2 s). Two buttons named **Save**: top one saves a draft (toast "Draft saved."), bottom one submits |

**Version 2 differences:** title **Add New Client**; section order Contact → Personal → KYC → Address; buttons at the top (**Save Client**, **Clear form**, **Back to overview**); some labels renamed (*Email*, *Primary mobile*, *Contact me via*).
