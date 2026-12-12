# CAFE O’BLISS — External Supabase & Google OAuth Setup Guide

To activate **Google Sign-In** and **CAFE O’BLISS Branded Password Reset Emails** in production, complete these two external dashboard configurations (credentials must never be placed in frontend code):

---

## 1. Enable Google Sign-In (Google Cloud Console + Supabase Dashboard)

Current live check (`GET /auth/v1/settings`) shows `external.google: false`.

### A. Google Cloud Console
1. Open [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services → Credentials**.
2. Create (or open) an **OAuth 2.0 Client ID** (Application type: **Web application**).
3. Add **Authorized JavaScript origins**:
   - `http://localhost:4173` (and `http://localhost:5173` if using `vite dev`)
   - Your production website domain (e.g., `https://cafeobliss.in`)
4. Add **Authorized redirect URI**:
   - `https://zxnscdcfbyvbpnljdggy.supabase.co/auth/v1/callback`
5. Copy your **Client ID** and **Client Secret**.

### B. Supabase Dashboard
1. Open **Authentication → Providers → Google** on project `zxnscdcfbyvbpnljdggy`.
2. Toggle **Enable Sign in with Google** to **ON**.
3. Paste your Google **Client ID** and **Client Secret**, then click **Save**.
4. Open **Authentication → URL Configuration**:
   - Set **Site URL** to your primary live domain: `https://cafe-obliss-six.vercel.app` (or `https://cafe-obliss-tulip-69c0.vercel.app`).
   - Add **Redirect URLs** (so Supabase sends users straight to `/reset-password` and `/auth/callback` instead of falling back to `/`):
     - `https://cafe-obliss-six.vercel.app/reset-password`
     - `https://cafe-obliss-six.vercel.app/auth/callback`
     - `https://cafe-obliss-tulip-69c0.vercel.app/reset-password`
     - `https://cafe-obliss-tulip-69c0.vercel.app/auth/callback`
     - `https://cafe-obliss-*.vercel.app/**`
     - `http://localhost:4173/reset-password`
     - `http://localhost:4173/auth/callback`
     - `http://localhost:5173/reset-password`
     - `http://localhost:5173/auth/callback`

---

## 2. Branded Password Reset Emails ("CAFE O’BLISS")

Changing only the HTML template still sends via Supabase's default sender (`Supabase Auth <noreply@mail.app.supabase.io>`). To display **CAFE O’BLISS** as the sender and remove default Supabase rate limits:

### A. Configure Custom SMTP (Verified Sender Identity)
1. In **Supabase Dashboard → Project Settings → Authentication → SMTP Settings**, toggle **Enable Custom SMTP** to **ON**.
2. Enter your verified email provider credentials (e.g., **Resend**, **Postmark**, **SendGrid**, or **Amazon SES**):
   - **Sender email**: a verified address on your domain (e.g., `no-reply@cafeobliss.in`)
   - **Sender name**: `CAFE O’BLISS`
   - **Host / Port / Username / Password**: from your SMTP provider.

### B. Apply the Branded Password Reset Template
1. In **Supabase Dashboard → Authentication → Emails (Templates) → Reset Password**:
   - **Subject**: `Reset Your CAFE O’BLISS Account Password`
   - **Message Body**: Paste the complete HTML from [`supabase/templates/recovery.html`](./supabase/templates/recovery.html), which includes the CAFE O’BLISS header, greeting, **Reset Password** button (`{{ .ConfirmationURL }}`), security ignore note, and New Nandanvan, Nagpur footer.
2. Click **Save** and test via `/login` → **Forgot password?**.
