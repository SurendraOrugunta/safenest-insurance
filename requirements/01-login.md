# Module 1 — Login

Page: `index.html`

---

## Version A — Clear requirements

**Epic:** Secure access to the SafeNest agent & manager portal.

### US-LOGIN-01 — Sign in with valid credentials
As an **Agent or Manager**, I want to sign in with my username (or work email) and password so that I can reach my dashboard.

Acceptance criteria
1. The login page shows a **Username** field, a **Password** field, a **Remember me** checkbox, a **Forgot password?** link and a **Login** button.
2. Username is case-insensitive and leading/trailing spaces are ignored. Password is case-sensitive.
3. Users can sign in with either their username (e.g. `agent`) or their work email (e.g. `priya.sharma@safenest.example`).
4. On success the user lands on the **Dashboard** and sees a welcome toast: *"Welcome back, {first name}!"*.
5. The user's name and role badge (**Agent** or **Manager**) are shown in the app shell.
6. Pressing **Enter** in either field submits the form.

### US-LOGIN-02 — Field validation
1. Submitting with an empty username shows *"Username is required"* under the field.
2. Submitting with an empty password shows *"Password is required"* under the field.
3. No request is sent while either field is empty.

### US-LOGIN-03 — Wrong credentials and lockout
1. A wrong password shows *"Invalid username or password. N attempts remaining before your account is locked."* (N = 2, then 1).
2. An unknown username shows *"Invalid username or password."* (no attempt counter, so usernames cannot be discovered).
3. On the **3rd consecutive** wrong password the account is locked and the message is *"Your account is locked after 3 failed login attempts. Please contact your administrator."*
4. A locked account cannot sign in even with the correct password.
5. A successful login resets the failed-attempt counter.
6. The password field is cleared after a failed attempt.

### US-LOGIN-04 — Suspended users
1. A suspended user (e.g. `suspended`) sees *"Your account has been suspended. Please contact your branch administrator."* even with the correct password.

### US-LOGIN-05 — Show / hide password
1. A **Show** button inside the password field reveals the password; its label changes to **Hide**.
2. Clicking **Hide** masks the password again.

### US-LOGIN-06 — Remember me
1. When **Remember me** is ticked, the username is pre-filled the next time the login page opens.
2. When it is unticked at login, the stored username is cleared.

### US-LOGIN-07 — Forgot password
1. **Forgot password?** opens a dialog asking for the registered email.
2. Empty email → *"Email is required"*. Invalid format → *"Enter a valid email address"*.
3. A valid email closes the dialog and shows *"If an account exists for {email}, a reset link has been sent."* (same message whether or not the account exists).

### US-LOGIN-08 — Session handling
1. Opening any portal page without a session redirects to the login page; after login the user returns to the page they originally requested.
2. Opening the login page while already signed in goes straight to the dashboard.
3. **Logout** ends the session, returns to the login page and shows *"You have been logged out."*

---

## Version B — Vague requirements

> Hi team, we need a login screen for the new portal. Our agents and managers should be able to log in with their usual details. Please make sure it's secure — people shouldn't be able to keep guessing passwords forever, and the old suspended accounts shouldn't get in. Also the usual stuff like "remember me" and "forgot password" that every site has. After logging in they should go to the main screen. Managers and agents are different so make sure the system knows who is who.
>
> — Operations Head, SafeNest
