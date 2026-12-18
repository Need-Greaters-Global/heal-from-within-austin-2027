# Heal From Within 2027 Conference: web kit

Logo files, favicon set and logo animation for the conference website.
The rules for using them are in the brand guide (`ENVIAR-HFW-Austin-2027-brand-guidelines-draft.pdf`).
The guide is still a draft: wait for the team's OK before the site goes live.

## Logos (`logo/`)

Five logos, each in three versions.

| Logo | What it is | Where to use it |
|---|---|---|
| `event` | HEAL FROM WITHIN + "2027 CONFERENCE · AUSTIN" | Main logo: header, hero, footer |
| `words` | HEAL FROM WITHIN only | When the conference line is already near it |
| `h` | The H with the star | Small spaces, avatars |
| `lectern` | The lectern with the helix | Graphic accent |
| `helix` | The helix with three stars | Graphic accent |

| Version | Colors | Ground |
|---|---|---|
| `color` | Navy, red star | White and light grounds |
| `reversed` | White, lighter red star (#E2535D) | Navy and dark grounds |
| `one-ink` | One color | SVG: `fill="currentColor"`, set the color with CSS `color`. PNG: in navy and in white |

- Use the SVG files on the site. The PNG files (2000 px on the long side, transparent ground) are for places that do not take SVG.
- The SVG files have a `viewBox` but no width or height: set the size with CSS.

## Favicon (`favicon/`)

The white H with its red star on a navy square, as on the guide's favicon page.

```html
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
```

`icon-192.png` and `icon-512.png` are for the web app manifest.

## Logo animation (`animation/`)

The loop the brand team settled on, re-cut on 16 December 2026: the conference
mark changes from the words to the H, the lectern, the helix and back. 7.5 s, no
sound, no cut at the join. Two cuts of the same movement:

| Cut | Files start with | Size | What it is |
|---|---|---|---|
| The conference alone | `hfw-austin-2027-logo-loop-fast-` | 1080 x 1080 | The mark and the conference line |
| With the academy | `hfw-austin-2027-logo-loop-with-aapm-` | 1600 x 480 | The same, a hairline, then AAPM. Co-branded pages |

The ground is transparent in both, so they sit on any colour or photograph.
Pick the colour by what is behind them: `-transparent-white` on dark grounds and
dark photographs, `-transparent-navy` on white and light ones.

Each one has a `-still.png`, its first frame, also transparent, for anyone who
has asked for less motion. They are animated images, not video: they start and
loop on their own.

```html
<picture>
  <source media="(prefers-reduced-motion: reduce)"
          srcset="hfw-austin-2027-logo-loop-with-aapm-transparent-white-still.png">
  <img src="hfw-austin-2027-logo-loop-with-aapm-transparent-white.webp"
       width="1600" height="480" style="width:100%;max-width:800px;height:auto"
       alt="Heal From Within, 2027 Conference, Austin, with the American Academy of Peptide Medicine">
</picture>
```

Do not recolour the academy's mark and do not change the space between the two.
The band is 10:3, so it needs width to read: the site swaps it for the square cut
below 641px and sets the academy's own mark underneath.

The earlier cut (9.6 s, with the ground baked into an MP4) was replaced by these
files and is no longer in the kit.

## Colors

| Name | HEX |
|---|---|
| Navy | #0B2A4A |
| Red | #B22234 |
| Slate | #526274 |
| Mist | #E6EBF1 |
| White | #FFFFFF |

The lighter red #E2535D is only for the star of the reversed logo. It is not a palette color.

## Typeface

Messina Sans (Luzi Type). It is a licensed typeface: the site needs the web font license and the licensed web font files.
They are not in this kit. Fallback: `'Segoe UI', system-ui, sans-serif`.
