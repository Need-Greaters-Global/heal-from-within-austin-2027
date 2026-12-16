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

The approved loop: the logo changes from the words to the H, the lectern, the helix and back (9.6 s, 1080 x 1080, no sound).
The ground is part of the video, so pick the file that matches the section color:

- `...-on-navy.mp4` for a navy section (#0B2A4A)
- `...-on-white.mp4` for a white section (#FFFFFF)

Each one has a poster image (the first frame) to show while the video loads.

```html
<video autoplay muted loop playsinline poster="hfw-austin-2027-logo-animation-on-navy-poster.png">
  <source src="hfw-austin-2027-logo-animation-on-navy.mp4" type="video/mp4">
</video>
```

### Transparent versions (any ground, photos too)

Animated WebP with a transparent ground, 1080 x 1080, 9.6 s loop, under 1 MB. It plays in every current browser, Safari included.

- `...-transparent-navy.webp`: navy logo, for white and light grounds
- `...-transparent-white.webp`: white logo, for navy, dark grounds and photos

```html
<img src="hfw-austin-2027-logo-animation-transparent-white.webp" alt="Heal From Within 2027 Conference, Austin" width="540" height="540">
```

It is an image, so it always plays and loops on its own. Use the MP4 when the section is plain navy or plain white; use the WebP on any other ground.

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
