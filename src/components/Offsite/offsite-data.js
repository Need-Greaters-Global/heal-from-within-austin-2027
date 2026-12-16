import MANIFEST from './photo-manifest.json'

// Content and layout for the two scroll sections.
//
// The pictures are the 35 frames chosen from Blake Belcher's set and delivered
// full size and without his proof watermark. The originals live outside the web
// root in project_files/dc-2026-photos; these are resized copies.
//
// The first 16 are the reception and the hallways and carry no old branding.
// The rest are the stage, where the PEPMED 2026 backdrop fills the frame.
// `clean` in the manifest says which is which. Ali's call to use the branded
// ones while the design is judged; Sara has still not approved any of them for
// a Heal From Within page. See PROJECT.md on the naming rule.
//
// photo-manifest.json carries each file's real pixel size, so the scatter uses
// the shapes the camera actually produced rather than invented ones.
//
// The scatter positions are generated, not hand-placed, from a seeded
// generator: the same layout comes out on the server and in the browser, which
// hydration needs, and a different SEED gives a different arrangement to try.

const SEED = 20270419

// Mulberry32. Small, deterministic, good enough for placing pictures.
function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// The design width the sizes below are measured against, as the reference does.
export const DESIGN_WIDTH = 1728

// The virtual field the photos are spread across, in design px. Bigger than the
// viewport on purpose: that is what there is to pan around after the reveal.
export const FIELD = { w: DESIGN_WIDTH * 1.75, h: 1080 * 1.75 }

// Only a small dead zone at the exact centre, so pictures do not pile up on
// the full stop. They are meant to cross the statement: that overlap is what
// the knockout copies exist for, and keeping the text clear would remove the
// one effect the section is built around.
const CLEAR = { w: 150, h: 110 }

// Event photography is almost all landscape, so the variety in this field has
// to come from size rather than from shape. Thirty-five delivered frames fill
// a smaller field than ninety-six did, so each one is drawn bigger.
const WIDTHS = [230, 280, 330, 380, 440]

function build() {
  const r = rng(SEED)
  const placed = []
  let guard = 0
  let i = 0

  while (i < MANIFEST.length && guard < MANIFEST.length * 400) {
    guard += 1
    const photo = MANIFEST[i]
    const w = WIDTHS[Math.floor(r() * WIDTHS.length)]
    const h = Math.round((w * photo.h) / photo.w)

    // Centre of the field is 0,0; x and y are offsets from it.
    const x = (r() - 0.5) * (FIELD.w - w)
    const y = (r() - 0.5) * (FIELD.h - h)

    const clearsCentre =
      Math.abs(x) > (CLEAR.w + w) / 2 || Math.abs(y) > (CLEAR.h + h) / 2
    if (!clearsCentre) continue

    const gap = 18
    const overlaps = placed.some(
      (p) =>
        Math.abs(x - p.x) < (w + p.w) / 2 + gap &&
        Math.abs(y - p.y) < (h + p.h) / 2 + gap,
    )
    if (overlaps) continue

    placed.push({ id: i + 1, src: photo.src, w, h, x: Math.round(x), y: Math.round(y) })
    i += 1
  }

  return placed
}

export const PHOTOS = build()

// The photo the cover flies into when the scene pins. Picking one near the
// middle keeps the flight short and readable.
export const COVER_TARGET = PHOTOS.reduce((best, p) =>
  Math.hypot(p.x, p.y) < Math.hypot(best.x, best.y) ? p : best,
)

export const SCATTER = {
  cover: '/offsite/cover.jpg',
  statement:
    'Two days in Washington: the people, the rooms and the conversations that started the work Austin picks up.',
}

// Section two. Each step is one print landing on the stack, with the line that
// goes over it.
//
// These figures are counted from the first conference's own site, not invented:
// 55 entries in its speakers-data.js, 23 items typed 'session' in its
// program-data.js (plus 2 keynotes and 3 remarks), across two days. Its own
// copy said "20+ sessions", which agrees.
//
// Attendance is deliberately absent. The register page records that the
// "limited to 300 attendees" cap was dropped, and the "300+ physicians" line
// elsewhere is a sponsor-facing reach claim, not a headcount. Nobody should
// put a number on the room until Sara gives the real one.
export const PRINTS = {
  bleed: '/offsite/bleed.jpg',
  steps: [
    { src: '/offsite/p1.jpg', caption: 'Two days.' },
    { src: '/offsite/p2.jpg', caption: '55 speakers.' },
    { src: '/offsite/p3.jpg', caption: '23 sessions.' },
    { src: '/offsite/p4.jpg', caption: 'Bench to bedside.' },
    { src: '/offsite/p5.jpg', caption: 'Austin, April 2027.' },
  ],
}
