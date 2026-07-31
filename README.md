# AAPM Congress 2026

**First Annual Congress of the American Academy of Peptide Medicine**
September 17–18, 2026 · Washington, DC

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: JavaScript
- **Styling**: Vanilla CSS
- **Fonts**: Inter, Playfair Display, JetBrains Mono

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page — hero, about, speakers, program, venue, sponsors, registration |
| `/sponsors` | Sponsorship packages (Platinum / Gold / Silver) |
| `/register` | Registration form |
| `/contact` | Contact form |
| `/terms` | Terms of Service |
| `/privacy` | Privacy Policy |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── page.js              # Landing page
│   ├── layout.js            # Root layout
│   ├── globals.css           # Global styles & CSS variables
│   ├── contact/             # Contact page
│   ├── register/            # Registration page
│   ├── sponsors/            # Sponsors page
│   ├── terms/               # Terms of Service
│   └── privacy/             # Privacy Policy
├── components/
│   ├── Navbar/              # Responsive navbar (dark/light)
│   ├── Hero/                # Video hero section
│   ├── About/               # Why attend section
│   ├── ImageBreak/          # Full-width image divider
│   ├── Speakers/            # Speaker grid
│   ├── Program/             # Interactive schedule with modal
│   ├── Venue/               # Venue info + image
│   ├── Sponsors/            # Sponsors teaser (landing)
│   ├── Registration/        # Registration teaser (landing)
│   ├── Footer/              # Site footer
│   └── CookieConsent/       # Cookie consent banner
public/
├── favicon.ico
├── home/
│   ├── hero_bg_compressed.mp4
│   ├── DC_panorama.png
│   └── venue.png
└── images/
    └── Logo/
```

## Upcoming

- [ ] Stripe payment integration
- [ ] Prisma + PostgreSQL backend
- [ ] Resend email integration
- [ ] Real speaker data and photos
- [ ] Venue confirmation
- [ ] SEO / Open Graph meta tags
- [ ] Scroll animations
- [ ] Vercel deployment
