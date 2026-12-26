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
7. In `index.html`, replace `AI_API_BASE` with the exact Worker URL, without a trailing slash. Commit the change to the active website branch.
8. Test `https://<your-worker-url>/health`. It should return JSON containing `"ok":true`. Then open StudentOne → AI Tutor and ask a basic educational question.

**Important:** ChatGPT subscriptions and OpenAI API billing are separate. Set an API usage budget and monitor usage. CORS is not authentication; before a public launch, configure Cloudflare rate limiting, abuse controls and usage monitoring.

## B. Activate student accounts (Supabase Auth)

1. Create a Supabase project at https://supabase.com/.
2. In **Authentication → URL Configuration**, set the site URL to `https://danishmehr.github.io/studentone/` and add that URL to the allowed redirect URLs.
3. In **Authentication → Providers**, enable Email. Decide whether email confirmation is required.
4. Open **Project Settings → API** and copy the Project URL and the public anon/publishable key.
5. In `index.html`, replace:
   - `SUPABASE_URL` with your Project URL.
   - `SUPABASE_ANON_KEY` with the public anon/publishable key.
6. Never use the service-role key in the browser. Keep Row Level Security enabled for any future student data tables.
7. Deploy and test account creation, email confirmation, sign-in and sign-out.

The account interface currently provides email/password authentication. Personal study data remains in the student's browser; cross-device cloud synchronisation, profiles with database records and password recovery require additional database policies and implementation.

## C. Publish

1. Commit the final changes to the `main` branch after testing.
2. GitHub Pages should publish from the repository's configured Pages source.
3. Open https://danishmehr.github.io/studentone/ in a private/incognito tab to test the public version.
4. Confirm the official updates feed, navigation, AI service and account sign-in independently.

## Privacy and security

- Never publish OpenAI API keys, Supabase service-role keys or database passwords.
- Add a privacy notice before collecting student profile information at scale.
- Avoid collecting unnecessary personal information, and establish deletion and support procedures.
- AI output is educational assistance, not an official notice or eligibility determination.
