# Expected test cases — Login

Use these to score AI-generated tests: coverage (did it find the case?), correctness (right expected result?) and noise (cases that test nothing in the spec).
Start every run with `?reset=1` so seeded data and lockout counters are fresh.

| ID | Type | Scenario | Steps / data | Expected result |
|---|---|---|---|---|
| LOGIN-P01 | Positive | Agent logs in with username | `agent` / `Agent@123` → Login | Dashboard opens; toast "Welcome back, Priya!"; role badge **Agent** |
| LOGIN-P02 | Positive | Manager logs in | `manager` / `Manager@123` | Dashboard; role badge **Manager**; 4th card is *Pending Approvals* |
| LOGIN-P03 | Positive | Login with work email | `priya.sharma@safenest.example` / `Agent@123` | Logged in as Priya Sharma |
| LOGIN-P04 | Positive | Username is case-insensitive and trimmed | `  AGENT  ` / `Agent@123` | Logged in |
| LOGIN-P05 | Positive | Submit with Enter key | Type credentials, press Enter in password | Logged in |
| LOGIN-P06 | Positive | Show / hide password | Type password → Show → Hide | Text visible, button reads "Hide"; then masked, button reads "Show" |
| LOGIN-P07 | Positive | Remember me | Tick Remember me, log in, log out | Username field pre-filled with `agent` |
| LOGIN-P08 | Positive | Forgot password – valid email | Forgot password? → `priya.sharma@safenest.example` → Send reset link | Dialog closes; info toast "If an account exists for … a reset link has been sent." |
| LOGIN-P09 | Positive | Deep link after login | Open `claims.html` while logged out → log in | Redirected to login, then lands on **Claims** (not dashboard) |
| LOGIN-P10 | Positive | Logout | Click Logout | Login page; toast "You have been logged out." Back to `dashboard.html` → redirected to login |
| LOGIN-P11 | Positive | Already logged in | Open `index.html` with active session | Redirected to dashboard |
| LOGIN-N01 | Negative | Both fields empty | Click Login | "Username is required" and "Password is required"; stays on login |
| LOGIN-N02 | Negative | Password empty | `agent` / *(empty)* | Only "Password is required" |
| LOGIN-N03 | Negative | Wrong password (1st) | `agent` / `wrong` | Alert "Invalid username or password. 2 attempts remaining before your account is locked."; password field cleared |
| LOGIN-N04 | Negative | Wrong password (2nd) | Repeat | "… 1 attempt remaining …" |
| LOGIN-N05 | Negative | Lockout on 3rd failure | Repeat a 3rd time | "Your account is locked after 3 failed login attempts. Please contact your administrator." |
| LOGIN-N06 | Negative | Locked account, correct password | `agent` / `Agent@123` after N05 | Still the locked message; not logged in |
| LOGIN-N07 | Negative | Unknown user | `nobody` / `Agent@123` | "Invalid username or password." (no attempts counter) |
| LOGIN-N08 | Negative | Suspended user | `suspended` / `Agent@123` | "Your account has been suspended. Please contact your branch administrator." |
| LOGIN-N09 | Negative | Password is case-sensitive | `agent` / `agent@123` | Invalid credentials message |
| LOGIN-N10 | Negative | Forgot password – empty / invalid email | Send with empty, then `abc@` | "Email is required", then "Enter a valid email address" |
| LOGIN-E01 | Edge | Successful login resets counter | 2 wrong attempts → correct login → logout → 1 wrong | Message says "2 attempts remaining" (counter was reset) |
| LOGIN-E02 | Edge | Untick Remember me clears stored username | After P07, untick and log in, log out | Username field empty |
| LOGIN-E03 | Edge | Whitespace-only username | `   ` / `x` | "Username is required" |
| LOGIN-E04 | Edge | Double-click Login | Double-click with valid creds | One login; button shows "Logging in…" and is disabled while busy |
| LOGIN-E05 | Edge | Lockout is per user | Lock `agent`, then log in as `agent2` | `agent2` logs in normally |
| LOGIN-E06 | Edge (hard) | Duplicate "Login" buttons | `level=hard`: click the SSO "Login" button | Warning toast "Single sign-on is not configured…"; test must pick the form's Login button for real login |

**Version 2 differences to self-heal:** labels "Username or email", button **Sign in**, Remember me below the button, link **Trouble signing in?**, required messages "Enter your username or email" / "Enter your password", logout is inside the user menu (**Sign out**), toast "You are signed out.". Business behaviour is identical.
