import MANIFEST from './photo-manifest.json'

// Content and layout for the two scroll sections.
//
// The pictures are the 35 frames chosen from Blake Belcher's gallery and
// delivered full size and without his proof watermark. The originals live
// outside the web root in project_files/dc-2026-photos; these are resized
// copies.
//
// There is one photographer and one take, whatever the two delivery routes
// suggest: the copies Devon shared from DH Events carry the identical file
// names and frame numbers, and DH Events is the production company, not a
// second camera.
//
// Five frames were added on 2026-12-17: 6529 and 6659 (Sara with the
// microphone), 6958 (the lectern), 7947 and 9485. They are the first pictures
// here chosen for who is in them rather than for how the field looks.
//
// Nine frames pulled from the b-roll video were in this field until
// 2026-12-16 and are gone. They were stills from three clips, so three
// near-identical pictures of one pair and four of another, flat and soft next
// to the photographs, and because they sorted first they were what the field
// opened on. That is what "the photos are badly chosen" meant.
//
// `clean` records whether a frame carries the first conference's branding.
// Nothing reads it; the order on screen is the order of the manifest. It is
// kept because it is a true fact about each frame and the question comes up.
//
// Sara approved using these on the Heal From Within site on 2026-12-16. That
// settles permission, not judgement: a frame with the old name legible across
// the backdrop still shows this conference standing on the last one, which is
// the separation the naming decision was made to draw. See PROJECT.md.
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

// The one frame the cover flies into. /offsite/cover.jpg IS this picture at a
// larger size, so the big image and the one it lands on are the same
// photograph: the flight is truthful rather than a swap.
//
// Two frames stood here before and both were wrong in the same way. 6611 was
// a handshake at the welcome wall; 1233 was a moderator and two speakers in
// their chairs. Each is a few people talking, and at the size this picture is
// drawn that reads as a gathering of some kind rather than as this one.
//
// 7868 is the ballroom from the back: the lit stage, the chandelier, and
// several hundred people between the camera and it. The cover is the largest
// photograph on the site and the first one anybody sees, so its job is the
// question none of the others answer, which is how big this is.
//
// It is placed by hand rather than left to the generator, because the
// generator cannot know where the viewport will be. The field drifts while the
// section is pinned, so "nearest the centre of the field" is not "in front of
// the reader": with 44 pictures over a field twice the viewport's size, the
// nearest one sat 636 design px above centre and the cover flew clean off the
// top of the screen every time.
const COVER_FRAME = '7868'

// Up and left of the statement, clear of the words but inside the frame at
// every width. In design px from the centre of the field.
const COVER_SLOT = { x: -300, y: -150, w: 440 }

function build() {
  const r = rng(SEED)
  const placed = []
  let guard = 0
  let i = 0

  // The cover's landing spot goes down first, so everything else arranges
  // itself around it and it is the one picture guaranteed to be where the
  // reader is looking.
  const coverIndex = MANIFEST.findIndex((m) => m.frame === COVER_FRAME)
  if (coverIndex >= 0) {
    const photo = MANIFEST[coverIndex]
    placed.push({
      id: coverIndex + 1,
      src: photo.src,
      w: COVER_SLOT.w,
      h: Math.round((COVER_SLOT.w * photo.h) / photo.w),
      x: COVER_SLOT.x,
      y: COVER_SLOT.y,
    })
  }

  while (i < MANIFEST.length && guard < MANIFEST.length * 400) {
    guard += 1
    if (i === coverIndex) {
      i += 1
      continue
    }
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

// The photo the cover flies into, placed above in COVER_SLOT. Falling back to
// the one nearest the centre keeps the section working if the frame is ever
// dropped from the manifest.
export const COVER_TARGET =
  PHOTOS.find((p) => p.x === COVER_SLOT.x && p.y === COVER_SLOT.y) ||
  PHOTOS.reduce((best, p) => (Math.hypot(p.x, p.y) < Math.hypot(best.x, best.y) ? p : best))

// Where that photo sits in PHOTOS, so the animation loop can hand the picture
// over to it the moment the cover finishes landing.
export const COVER_INDEX = PHOTOS.findIndex((p) => p.id === COVER_TARGET.id)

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
// The attendance figure is Sara's, given on 2026-12-16: "Around 400 people
// attended". It is the only number here that is not countable from the first
// conference's own site, so it is written as she gave it, with the "around"
// kept. The site's other two numbers for the room are not usable and are not
// used: the register page's "limited to 300 attendees" cap was dropped before
// the event, and "300+ physicians" was a sponsor-facing reach claim.
//
// It replaces "Bench to bedside.", which was the one caption in the stack that
// stated nothing. Five prints, five facts.
//
// The five pictures were re-chosen on 2026-12-16. They had been five wide
// shots of a panel, taken from the same seat at the same distance, so the
// stack changed its words five times and its picture barely at all.
//
// These five are different scenes at different distances, in that order:
// frame 6659, Sara on her feet with the microphone as the days open; 6958, a
// speaker at the lectern mid-sentence; 4851, a lecture in progress with the
// slide still on the screen behind it; 7899, the ballroom with several hundred
// people in it; and then Austin from the air, the only one of the five that is
// not the last conference.
//
// The stack could not say any of this a day ago. The thirty-five frames first
// pulled off Blake Belcher's gallery contain nobody presenting and no shot of
// the room full: every one of them is a seated panel, a reception or an empty
// lounge. 4851 and 7899 came from DH Events' separate delivery on 2026-12-16;
// 6659 and 6958 were pulled from Blake's gallery the next day, once it was
// clear what the first selection was missing.
//
// Sources: 6659 and 6958 from project_files/dc-2026-photos; 4851 and 7899
// from project_files/dc-2026-dh-events, retouched versions; the Austin move
// generated from the Four Seasons aerial, AUS_1696.
//
// 6567, the group in the hallway, held the last slot until 2026-12-17. It is
// a good photograph and it was in the wrong place: the line over it reads
// "Austin, April 2027" and it is a corridor in Washington.
export const PRINTS = {
  bleed: '/offsite/bleed.jpg',
  steps: [
    { src: '/offsite/p1.jpg', caption: 'Two days.' },
    { src: '/offsite/p2.jpg', caption: '55 speakers.' },
    { src: '/offsite/p3.jpg', caption: '23 sessions.' },
    { src: '/offsite/p4.jpg', caption: 'Around 400 in the room.' },
    // The one step that is not Washington. A still here would have to be a
    // photograph of the hotel, which is the hotel's copyright; this is the
    // drone move generated from their aerial, cleared by Sara on 2026-12-17.
    // `video` is optional on a step: give a step one and the paper plays it,
    // with `src` as the frame that holds until it has loaded.
    { src: '/offsite/p5.jpg', video: '/offsite/p5.mp4', caption: 'Austin, April 2027.' },
  ],
}
