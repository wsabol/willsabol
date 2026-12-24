# Will Sabol

React, Bulma, and Vite with a Cloudflare Worker for the contact form. Edit the résumé in `src/App.jsx` and project stories in `src/projects.json`. Vite generates an HTML page for the homepage and each project so direct links work without JavaScript. Vite serves `public/assets/` at `/assets/`.

## Local development

Use Node 24 and run `npm ci`. Copy `.env.example` to `.dev.vars` for local email simulation, then run `npm run dev`. The Worker returns 503 if either address is missing. No SMTP credentials are needed.

## Checks

Playwright is only used for automated tests. Run `npx playwright install chromium` once, then `npm run build` and `npm test`. Playwright starts a local preview of the build. The tests use example addresses with the simulated email binding.

## Cloudflare after merge

1. Set up [Email Sending](https://developers.cloudflare.com/email-service/) on the sender domain. Configure the Worker secrets `EMAIL_FROM` (an address on that domain) and `EMAIL_CONTACT` (the private recipient). Never commit live addresses or credentials.
2. Connect the repository to Workers Builds with production branch `main`, Worker name `willsabol`, and Node 24. Use `npm run build` and `npx cf deploy --prebuilt`. For a local preflight, `npx cf deploy --dry-run` builds and validates without publishing. The Vite plugin packages both the assets and Worker.
3. Verify the preview, attach the production domain, and confirm a test submission arrives and replies go to the visitor.

GitHub Actions only runs checks. The old PHP, Composer, and SSH deployment jobs are retired.
