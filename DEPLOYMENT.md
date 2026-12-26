# StudentOne deployment guide

StudentOne is a static GitHub Pages website. The AI service and student authentication use separate managed services. No secret API key is stored in the public website.

## A. Activate the AI tutor (Cloudflare Worker + OpenAI API)

1. Open Cloudflare in your Android browser and sign in.
2. Go to **Workers & Pages** and create a Worker named `studentone-ai`.
3. Open the Worker editor and replace its code with the complete contents of `worker/index.js`.
4. In Worker **Settings → Variables and Secrets**, add an encrypted secret named `OPENAI_API_KEY`. Paste your OpenAI Platform API key there. Do not place it in GitHub or the website source.
5. Add these plain-text variables:
   - `ALLOWED_ORIGIN` = `https://danishmehr.github.io`
   - `OPENAI_MODEL` = `gpt-4.1-mini` (change only to a model enabled in your API project)
6. Deploy the Worker. Copy its public URL, which resembles `https://studentone-ai.<your-subdomain>.workers.dev`.
7. In `index.html`, replace `AI_API_BASE` with the exact Worker URL. Commit the change to the active website branch.
8. Test `https://<your-worker-url>/health`. It should return JSON containing `"ok":true`. Then open StudentOne → AI Tutor and ask a basic educational question.

**Important:** ChatGPT subscriptions and OpenAI API billing are separate. Set an API usage budget and monitor usage. CORS is not authentication; before a public launch, configure Cloudflare rate limiting, abuse controls and usage monitoring.

## B. Activate student accounts (Supabase Auth + database)

### 1. Create the project

1. Open [Supabase](https://supabase.com/) in Chrome on your Android device and create an account.
2. Create a new project named `StudentOne`.
3. Choose a strong database password and save it privately. Do not put it in GitHub or share it in chat.
4. Wait until the project is provisioned.

### 2. Configure email authentication

1. Open **Authentication → URL Configuration**.
2. Set the Site URL to `https://danishmehr.github.io/studentone/`.
3. Add `https://danishmehr.github.io/studentone/**` to the Redirect URLs if the dashboard accepts a wildcard; otherwise add the exact site URL.
4. Open **Authentication → Sign In / Providers** and enable Email.
5. Decide whether email confirmation is required. For a public student service, email confirmation is recommended. Configure the email provider and SMTP before a large public launch; default email sending may be rate-limited.

### 3. Create the student database

1. In this repository, open `supabase/student_profiles.sql`.
2. Copy the entire SQL file.
3. In Supabase, open **SQL Editor → New query**, paste the SQL and select **Run**.
4. This creates a `student_profiles` table, automatically creates a profile after registration, and enables Row Level Security (RLS).
5. Students can read and update only their own profile. An administrator role stored in protected `app_metadata` can read all profiles.

### 4. Connect the website

1. In Supabase, open **Project Settings → API** (or **Connect**, depending on the dashboard layout).
2. Copy the Project URL and the public anon/publishable key.
3. In GitHub, open `DanishMehr/studentone` → `index.html` → Edit.
4. Find `SUPABASE_URL` and replace `https://YOUR-PROJECT.supabase.co` with your Project URL.
5. Find `SUPABASE_ANON_KEY` and replace `YOUR_SUPABASE_PUBLIC_ANON_KEY` with the public anon/publishable key.
6. Commit the change to `main`.

The anon/publishable key is designed for browser use when RLS is correctly configured. **Never put the service-role/secret key or database password in `index.html`, GitHub, or a public message.**

### 5. Install the optional community and coaching databases

1. Run `supabase/forum.sql` in **SQL Editor** to create the moderated student question board and voting tables.
2. Run `supabase/coaching.sql` to create the coaching directory and institute-suggestion moderation tables.
3. New forum posts and answers remain pending until an administrator changes their status to `approved` in **Table Editor → forum_posts** or **forum_replies**.
4. Coaching suggestions remain pending until an administrator verifies the information and publishes a row in **coaching_institutes** with `verified=true`.
5. The website also includes a built-in public-directory starter list covering Jammu, Srinagar, Anantnag, Pulwama, Kathua, Udhampur, Budgam, Baramulla, Ganderbal and Kupwara. These are directory leads, not StudentOne endorsements. Contact numbers and branch details can change; students should confirm current batches, fees and location directly. Edit the `PUBLIC_CENTRES` array in `studentone-upgrade.js` to maintain these records. Where a centre has an official website, the directory links to it.
6. Do not publish unverified institute fees, ratings, faculty claims or contact information.

### 6. Create your developer administrator account

1. Open StudentOne → Account and register using your own email address.
2. Confirm your email if confirmation is enabled, then sign in.
3. In Supabase, open **SQL Editor → New query**.
4. Copy the administrator promotion statement at the bottom of `supabase/student_profiles.sql`.
5. Replace `YOUR-ADMIN-EMAIL@example.com` with the exact email address of your own StudentOne account. Run only that statement.
6. Sign out of StudentOne and sign in again. The administrator role is stored in protected Auth app metadata, not in editable student profile data.

Do not promote ordinary student accounts. Keep your Supabase dashboard login private and enable multi-factor authentication on the Supabase account.

### 7. Where to inspect registrations

- **Authentication → Users:** account email, account ID, creation time and confirmation status.
- **Table Editor → student_profiles:** profile fields such as name, education level, district and study interests.
- **SQL Editor:** run controlled queries for aggregate counts or administration.
- **Project Settings → Logs:** investigate authentication and database errors.

The current StudentOne front end authenticates email/password accounts and stores the registration name in Auth metadata. The SQL file adds the secure profile table and automatic profile creation. Additional profile fields and an in-site administrator interface must be connected in a subsequent frontend update; the Supabase dashboard is the initial developer control centre.

### 8. Test before inviting students

1. Register a test account using a second email address.
2. Confirm the account appears in **Authentication → Users**.
3. Confirm a corresponding row appears in **Table Editor → student_profiles**.
4. Sign in and sign out.
5. Check that a normal student cannot read another student's profile.
6. Check that your administrator account can read all profiles.
7. Test account deletion and support procedures before public launch.

## C. GK and current affairs content

The GK module includes revision capsules and a practice quiz. The Current Affairs Desk is a dated starter digest with source links, not a continuously updated newswire. Review the linked PIB, DIPR, JKSSB, NTA and other primary sources before adding or revising summaries. Do not publish a date, vacancy, scheme amount or eligibility rule without checking the original notice.

## D. Install StudentOne on Android (PWA)

1. Confirm that GitHub Pages serves the latest `index.html`, `manifest.webmanifest`, `icon.svg` and `sw.js` over HTTPS.
2. Open StudentOne in Chrome on Android.
3. Open Chrome menu → **Install app** or **Add to Home screen** (wording varies by device).
4. Launch StudentOne from the new home-screen icon.
5. The service worker caches the application shell for basic offline loading. Dynamic feeds, Supabase, AI and other network-backed functions still require connectivity.

This PWA route does not require a Play Store developer account.

## E. Privacy and security

- Publish a clear privacy notice before collecting student data at scale. State what is collected, why, how long it is retained, who can access it, and how students can request correction or deletion.
- Collect only necessary information. District, education level and interests should be optional unless a feature genuinely requires them.
- Never collect Aadhaar numbers, passwords outside Supabase Auth, or sensitive documents for ordinary registration.
- Restrict administrator access and use multi-factor authentication.
- Keep Row Level Security enabled. Do not use a service-role key in browser code.
- Establish a process for responding to student data access, correction and deletion requests.
- AI output is educational assistance, not an official notice or eligibility determination.

## F. Publish

1. Commit final changes to the `main` branch after testing.
2. GitHub Pages should publish from the repository's configured Pages source.
3. Open [StudentOne](https://danishmehr.github.io/studentone/) in a private/incognito tab to test the public version.
4. Confirm the official updates feed, navigation, AI service and account sign-in independently.
