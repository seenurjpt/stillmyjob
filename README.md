# StillMyJob

"Will AI take my job?" A Next.js site that interviews a person about their real work, then shows which tasks AI could take on.

## Run it

1. `npm install`
2. Copy `.env.example` to `.env.local` and add your `OPENAI_API_KEY`.
3. `npm run dev`, then open http://localhost:3000

Restart the site after changing `.env.local`.

## Where things are

| Path | Purpose |
|---|---|
| `app/assessment.tsx` | The screens and flow |
| `app/result.tsx` | The result page |
| `app/api/` | `start` (bot check), `profile`, `question` and `result` endpoints |
| `lib/roles.ts` | The ready-made job roles and their typical weeks |
| `lib/brand.ts` | Site name and tagline, in one place |
| `app/logo.tsx`, `design/logo/` | The logo on the site, and the full logo kit with `guide.html` |
| `app/jobs/`, `lib/guides.ts` | The jobs list and the 30 job pages, with their ratings and advice |
| `app/how-it-works/` | How the score is worked out |
| `app/sitemap.ts`, `app/robots.ts`, `lib/site.ts`, `app/json-ld.tsx` | What search engines read |
| `lib/share-image.ts`, `lib/report-pdf.ts` | The share picture and the PDF report, both made in the browser |
| `lib/prompts.ts` | Everything the AI is told |
| `lib/scoring.ts` | The score, in plain code |
| `lib/guard.ts` | Usage limits and safe error messages |

## Checks

`npm run typecheck`, `npm test` and `npm run build`.

## Before going public

- Usage limits are kept in memory, so they reset on restart and are not shared between servers. Move them to Redis or similar.
- The visitor limit trusts the `x-forwarded-for` header. Host behind a proxy that sets it, such as Vercel.
- Turn on the bot check: create a free Cloudflare Turnstile widget and set both keys in `.env.local`.
- Set `NEXT_PUBLIC_CONTACT_EMAIL`, and have the privacy page checked by a lawyer.
- Set `SITE_URL` to the live address, then build again. Without it, the sitemap, page addresses and link previews point to localhost.
- Add the site to Google Search Console and submit `/sitemap.xml`.
- Review the job ratings in `lib/guides.ts`. They are our own judgement, not official statistics.
- Set a spending limit in the OpenAI dashboard.
- Ratings come from the AI's judgement and a fixed scale. O*NET and Indian job data are not connected yet.
