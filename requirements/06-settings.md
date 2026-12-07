# Module 6 — Settings

Page: `settings.html` (tabs can be deep-linked: `settings.html#security`)

---

## Version A — Clear requirements

**Epic:** Let users manage their profile, notifications, security, documents and preferences.

### US-SET-01 — Tabs
1. Tabs: **Profile, Notifications, Security, Documents, Preferences** and, for Managers only, **Team**.
2. Only one panel is visible at a time; the URL hash updates (e.g. `#documents`) and opening a URL with a hash opens that tab.
3. Arrow keys move between tabs.
4. An Agent opening `#team` lands on Profile and sees *"You do not have access to Team management."*

### US-SET-02 — Profile
1. Full name * (letters, spaces, dots, hyphens), Work email (read-only), Mobile number * (10 digits, starts 6–9), Branch * (searchable dropdown), Role (read-only).
2. **Profile photo** upload: JPG or PNG only, max **2 MB**, single file; preview shown immediately; **Remove photo** clears it.
3. **Save Profile** stores the changes, reloads the page and shows *"Profile updated successfully."*; the new name and photo appear in the app shell.

### US-SET-03 — Notifications
1. Toggles: Email notifications (master), Daily summary email, SMS alerts, Claim status updates, Policy renewal reminders, Quiet hours.
2. Turning **Email notifications** off switches off and disables **Daily summary email**.
3. **Quiet hours** on shows *Quiet from* and *Quiet until* dropdowns.
4. Saving with both email and SMS off while claim or renewal alerts are on shows an error.
5. **Save Notification Settings** persists the choices (they survive a reload).

### US-SET-04 — Security
1. Change password: Current *, New *, Confirm *. Rules: ≥ 8 chars, upper, lower, number, special character; shown as a live checklist plus a Weak/Medium/Strong meter.
2. Errors: *"Current password is incorrect"*, *"Password does not meet all the requirements below"*, *"New password must be different from the current password"*, *"Passwords do not match"*.
3. **Update Password** saves the new password; the user must use it at next login.
4. **Two-factor authentication** toggle: turning on opens a verification dialog (6-digit code; demo code `123456`). Wrong code → *"Invalid verification code. Please try again."*; cancelling leaves 2FA off. Turning off asks for confirmation.
5. **Auto logout after inactivity** dropdown saves immediately.

### US-SET-05 — Documents
1. Select **Document type** * before uploading; otherwise *"Select a document type before uploading"*.
2. Upload by drag & drop or browse; multiple files allowed. Allowed: PDF, JPG, JPEG, PNG; max **5 MB** each; empty files rejected; duplicate file names rejected; max **5** documents in total.
3. Valid files are uploaded even if others in the same selection fail; errors are listed per file.
4. Uploaded files are listed (name, type, size, date) with **Remove** (asks for confirmation).

### US-SET-06 — Preferences
1. Language, Default rows per page (Claims: 10/25/50), Date format, Compact tables toggle.
2. **Save Preferences** persists them; rows-per-page is used by the Claims page; compact mode applies immediately.

### US-SET-07 — Team (Manager only)
1. Lists agents with an **Active** toggle. Deactivating an agent suspends their login.
2. **Invite agent**: Full name *, Work email * (must be `@safenest.example`, not already on the team), Branch *.

---

## Version B — Vague requirements

> Users should be able to update their own details and photo, choose which notifications they get, change their password and turn on two-step login. Agents also need to upload their KYC documents. Managers should be able to manage their team. The usual settings page really.
