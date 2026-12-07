# Expected test cases — Settings

| ID | Type | Scenario | Steps / data | Expected result |
|---|---|---|---|---|
| SET-P01 | Positive | Default tab | Open Settings | Profile tab selected; URL hash `#profile` |
| SET-P02 | Positive | Switch tabs | Click Security | Security panel shown, others hidden; hash `#security` |
| SET-P03 | Positive | Deep link to tab | Open `settings.html#documents` | Documents tab active |
| SET-P04 | Positive | Keyboard tabs | Focus Profile tab, press → | Notifications tab active |
| SET-P05 | Positive | Update profile | Name `Priya S Sharma`, branch Bengaluru - Whitefield → Save Profile | Page reloads, toast "Profile updated successfully."; sidebar shows new name |
| SET-P06 | Positive | Upload profile photo | Upload a 200 KB PNG → Save Profile | Preview appears; after save the avatar in the shell shows the photo |
| SET-P07 | Positive | Remove photo | Remove photo → Save | Initials shown again |
| SET-P08 | Positive | Save notifications | Toggle SMS on → Save | Toast "Notification settings saved."; persists after reload |
| SET-P09 | Positive | Quiet hours | Toggle on | *Quiet from* / *Quiet until* dropdowns appear |
| SET-P10 | Positive | Change password | Current `Agent@123`, new `Secure@456` twice → Update Password | Toast "Password updated…"; logout → login with `Secure@456` works and `Agent@123` fails |
| SET-P11 | Positive | Strength meter | Type `abc`, `Abcdef12`, `Abcdef1!` | Weak → Medium → Strong; rules tick off live |
| SET-P12 | Positive | Enable 2FA | Toggle on → code `123456` → Verify & enable | Toast "Two-factor authentication enabled."; toggle stays on after reload |
| SET-P13 | Positive | Disable 2FA | Toggle off → confirm | Toggle off; warning toast |
| SET-P14 | Positive | Upload documents | Type PAN card → upload `pan.pdf` (small) | Row with name, type, size, today's date; toast "1 document uploaded." |
| SET-P15 | Positive | Multiple upload | Upload 2 valid files at once | Both listed |
| SET-P16 | Positive | Remove document | Remove → confirm | Row removed |
| SET-P17 | Positive | Rows-per-page preference | Preferences → 25 → Save → open Claims | Claims shows 25 rows per page |
| SET-P18 | Positive | Compact mode | Toggle on → Save | Tables and inputs become denser immediately |
| SET-P19 | Positive | Manager team tab | Log in as manager | Team tab visible with agents list |
| SET-P20 | Positive | Invite agent | Name, `neha.new@safenest.example`, branch → Send invite | Toast; new row in list |
| SET-P21 | Positive | Deactivate agent | Manager turns off `agent2` → log in as agent2 | "Your account has been suspended…" |
| SET-N01 | Negative | Empty profile name | Clear name → Save | "Full name is required" |
| SET-N02 | Negative | Invalid phone | `12345` | "Enter a valid 10-digit mobile number" |
| SET-N03 | Negative | Wrong photo type | Upload `photo.gif` | "Only JPG or PNG images are allowed" |
| SET-N04 | Negative | Photo too large | 3 MB JPG | "Image must be 2 MB or smaller (selected file is 3.0 MB)" |
| SET-N05 | Negative | Wrong current password | Current `wrong` | "Current password is incorrect" |
| SET-N06 | Negative | Weak new password | `password` | "Password does not meet all the requirements below" |
| SET-N07 | Negative | Same as current | New = `Agent@123` | "New password must be different from the current password" |
| SET-N08 | Negative | Confirm mismatch | Confirm differs | "Passwords do not match" |
| SET-N09 | Negative | Wrong OTP | `000000` | "Invalid verification code. Please try again." |
| SET-N10 | Negative | OTP too short | `123` | "Code must be exactly 6 digits" |
| SET-N11 | Negative | Upload without type | Upload before choosing type | "Select a document type before uploading" |
| SET-N12 | Negative | Unsupported file | `virus.exe` | "virus.exe: unsupported file type" |
| SET-N13 | Negative | File > 5 MB | 6 MB PDF | "…: exceeds 5 MB" |
| SET-N14 | Negative | Duplicate file name | Upload `pan.pdf` twice | "pan.pdf: a file with this name is already uploaded" |
| SET-N15 | Negative | Agent opens Team | Agent → `settings.html#team` | Error toast "You do not have access to Team management."; Profile shown; no Team tab |
| SET-N16 | Negative | Invite with non-company email | `x@gmail.com` | "Use a @safenest.example email address" |
| SET-N17 | Negative | All channels off with alerts on | Email off, SMS off, claim updates on → Save | Error toast "Turn on email or SMS to receive claim and renewal alerts." |
| SET-E01 | Edge | Email master disables digest | Turn Email notifications off | Daily summary switched off and disabled; turning email on re-enables it (still off) |
| SET-E02 | Edge | Cancel 2FA dialog | Toggle on → Cancel | Toggle returns to off |
| SET-E03 | Edge | Max 5 documents | Upload 6 valid files | 5 uploaded; error "You can upload a maximum of 5 documents (… remaining)" |
| SET-E04 | Edge | Mixed valid/invalid upload | `a.pdf` + `b.exe` | a.pdf uploaded; error for b.exe |
| SET-E05 | Edge | Empty (0-byte) file | `empty.pdf` | "empty.pdf: file is empty" |
| SET-E06 | Edge | Uppercase extension | `SCAN.PDF` | Accepted |
| SET-E07 | Edge | Drag and drop | Drop a PDF on the drop zone | Same as browse upload |
| SET-E08 | Edge | Email field read-only | Try to type in Work email | Cannot edit |
| SET-E09 | Edge (hard) | Lazy tab panels | `level=hard`, open each tab | Each panel shows "Loading …" for ~2 s the first time only |
| SET-E10 | Edge (hard) | Duplicate "Save" buttons | `level=hard`, visit several tabs | Every tab's save button reads **Save**; tests must scope to the visible panel |

**Version 2 differences:** vertical tabs, tab names *My Profile / Alerts / Password & Security / KYC Documents / Preferences / Team Members*, buttons *Update profile / Update alerts / Change password / Apply preferences*, toggle labels renamed (e.g. *Email alerts*, *Morning digest*), **Delete** instead of Remove.
