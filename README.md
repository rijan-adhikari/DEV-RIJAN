# Rijan Adhikari — Portfolio

A responsive, no-build-step portfolio served by a small Node.js HTTP server locally and static assets + serverless API routes on Vercel. Public portfolio content is maintained in `data.js`; there is no admin panel or content-editing login.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run build
npm start
# open http://localhost:10000
```

## Portfolio content

Edit the `SITE_DATA` object in `data.js`, then commit and push changes to `main`.

## Contact form and Neon PostgreSQL

The public contact form stores submissions in the Neon `public.contact_messages` table. Email notifications remain optional through Resend.

Configure these environment variables in Vercel (and in a local `.env` file for development):

- `DATABASE_URL`: Neon pooled PostgreSQL connection string (keep private; never commit it)
- `RESEND_API_KEY`: optional Resend API key
- `RESEND_FROM_EMAIL`: optional sender address verified with Resend

The schema migration is tracked in `db/migrations/001_contact_messages.sql`. The database table is already provisioned in the Neon production branch.

Health check: `/api/health` verifies the app can query Neon. Contact submissions: `POST /api/contact`.

## Deployment

Vercel project settings:

- Framework preset: Other
- Build command: `npm run build`
- Output directory: leave empty / default (static files are served from the repository)
- Node.js runtime: Node 20 or newer
- Production branch: `main`

Set `DATABASE_URL` in Vercel Project Settings → Environment Variables for Production, Preview, and Development as appropriate. Do not put credentials in Git.
