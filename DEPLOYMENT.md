# StudentOne AI backend deployment

The public website is hosted on GitHub Pages. This Cloudflare Worker is the private server-side gateway to the OpenAI Responses API.

## 1. Create the Worker

1. Sign in to Cloudflare on your Android browser.
2. Open Workers & Pages and create a Worker named `studentone-ai`.
3. Deploy the Worker, then use its Edit Code interface to paste the complete contents of `worker/index.js`.
4. In Worker Settings > Variables and Secrets, add the encrypted secret `OPENAI_API_KEY`. Do not add it as a plain variable and never paste it into GitHub.
5. Add plain-text variables:
   - `ALLOWED_ORIGIN` = `https://danishmehr.github.io`
   - `OPENAI_MODEL` = a model enabled for your OpenAI API project.
6. Deploy the Worker. Its address will resemble `https://studentone-ai.<your-subdomain>.workers.dev`.

## 2. Connect the website

In `index.html`, replace the value of `AI_API_BASE` with your exact Worker URL, without a trailing slash. Commit the change to the feature branch and publish it after testing.

## 3. Configure OpenAI

Create an API key in the OpenAI Platform project intended for StudentOne. API usage is billed separately from a ChatGPT subscription. Set a usage budget and monitor usage. The model name is configurable as `OPENAI_MODEL`; use a model actually enabled for your API project.

## 4. Test

- Open `https://<your-worker>/health`; expect JSON with `ok: true`.
- Open StudentOne and select AI Tutor.
- Ask a simple educational question.
- Confirm that an answer appears and that browser developer tools / page source do not contain the API key.

## Security and operational notes

- The Worker accepts requests only from the configured website origin, validates input size and does not store Responses API state (`store: false`).
- CORS is not authentication and does not prevent non-browser clients from calling a public Worker. Before a public launch, add Cloudflare rate limiting / abuse controls, quotas, monitoring and a suitable privacy notice.
- Never place the OpenAI key in GitHub Pages, HTML, JavaScript, local storage, or a public repository.
- StudentOne currently does not upload PDFs to the AI backend. PDF analysis, accounts, saved AI history and push notifications require separate implementation.
- Advertising is intentionally not enabled.
