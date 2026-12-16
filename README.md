# Heal From Within, Austin 2027

April 19 and 20, 2027 · Four Seasons Hotel, Austin, Texas

A work in progress. The site is not announced, nothing in it is approved, and
the pages that are finished are marked `noindex` until it is.

## Nothing here is approved

Read this before using anything in the repository as if it were settled.

- **The wordmark lockup.** `public/brand-proposed/` holds two horizontal
  arrangements re-set from the delivered artwork in `public/brand/`. No letter
  was redrawn, but the kit has no horizontal form and these are a proposal.
  They need the designer's sign-off.
- **One typeface.** The poster and the contact page are set in the brand sans
  throughout. Cinzel stood in for Forvm Roman here until 2026-12-16, when Sara
  said she did not like it; the second face was dropped rather than swapped,
  which is also what the brand guidelines ask for. There is no open question
  about a display serif any more.
- **Messina Sans is not licensed for the web.** `--hfw-font` falls through to
  the system stack, so the pages are drawn at the right weights and sizes but
  not yet in the right letterforms.
- **The photographs.** Every picture under `public/offsite/` is from the first
  conference in Washington, September 2026. The client approved their use on
  this site on 2026-12-16. They still carry the first event's name on lanyards,
  on the backdrop and on the stage screen, so each one is a decision about what
  the new conference is seen standing on, not a free slot.
- **The figures.** 55 speakers, 23 sessions, two days: counted from the first
  conference's own site. The attendance figure, around 400, is Sara's, given
  on 2026-12-16; it is the only one nobody can check against a page.

Two rules carry over from the first event and hold everywhere in this
repository: **no CE or CME accreditation claims**, and no long dashes in
outward-facing copy. The conference is "Heal From Within", every word
capitalised, and it is never written with another organisation's name
appended.

## What is built

| Route | What it is |
|---|---|
| `/` | 307 to `/coming-soon`. The poster becomes the root when it is approved. |
| `/coming-soon` | The poster, a scattering field of photographs, a stack of prints, and the announcement sign-up. |
| `/contact` | Write to the organizers. |

Everything else in `src/app` is the first conference's site, inherited with
the codebase and still running: `/admin`, `/register`, `/sponsors`, `/store`,
`/lounge`, `/app` and the API routes behind them. The routes that sold
something redirect to the poster's sign-up. They come out when Austin's own
pages replace them.

## Neither form stores anything yet

The poster's waitlist and the contact form both post to endpoints that work
(`/api/notify`, `/api/contact`), but the site has no database of its own, so
every submission fails. Austin needs a **new** Postgres database: the
`DATABASE_URL` inherited in `prisma/schema.prisma`'s warning belongs to the
first conference and holds its registrations.

## Running it

```bash
npm install
cp .env.example .env     # DATABASE_URL at minimum; the rest as you need it
npx prisma generate
npm run dev
```

The site builds and serves its pages with nothing configured: the Stripe and
Resend clients are built on first use, so a missing key fails inside the
request that needs it rather than at import.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · JavaScript, not TypeScript ·
plain co-located CSS files · Prisma 7 over Postgres · Stripe · Resend · Lenis
