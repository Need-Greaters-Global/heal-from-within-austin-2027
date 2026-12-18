'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import './ScatterGallery.css'
import { PHOTOS, COVER_TARGET, COVER_INDEX, SCATTER, DESIGN_WIDTH, FIELD } from './offsite-data'
import { useTrackProgress, span, easeOut, lerp } from './use-track-progress'
import { useScrolledPast } from './use-deferred-load'
import Lightbox from './Lightbox'

// A field of photographs that assembles itself while the section is pinned,
// then becomes something you can drag around.
//
// The whole animation is written straight to style.transform in one rAF loop.
// Nothing here reads layout per frame: every position is computed from the
// photo's own stored coordinates and one scale factor, so there is no
// measure/write thrash with 72 elements on screen.

const REVEAL_END = 0.38
const PARALLAX = 0.36 // how much of the field drifts past during the pin

// Matches the width rule in the stylesheet, so JS and CSS agree on how big a
// photo actually is at this viewport.
const scaleFor = (vw) => Math.min(1.3, Math.max(0.62, vw / DESIGN_WIDTH))

export default function ScatterGallery() {
  const stageRef = useRef(null)
  const fieldRef = useRef(null)
  const coverRef = useRef(null)
  const copyRef = useRef(null)
  const photoRefs = useRef([])
  const drag = useRef({ x: 0, y: 0, active: false, moved: false, startX: 0, startY: 0, vx: 0, vy: 0 })
  const [revealed, setRevealed] = useState(false)
  const [open, setOpen] = useState(null)

  const frame = useCallback((p) => {
    const stage = stageRef.current
    const field = fieldRef.current
    const cover = coverRef.current
    if (!stage || !field || !cover) return

    const sw = stage.clientWidth
    const sh = stage.clientHeight
    const s = scaleFor(sw)

    // The field drifts as you scroll, and carries any drag on top of that.
    const driftX = -FIELD.w * s * PARALLAX * 0.5 * (p - 0.5)
    const driftY = -FIELD.h * s * PARALLAX * 0.5 * (p - 0.5)
    const fx = driftX + drag.current.x
    const fy = driftY + drag.current.y

    // Where the copy sits, for the knockout alignment below. Measured from the
    // paragraph itself rather than from the knockout, whose box is padded out
    // to carry the halo and so is taller than the words in it.
    const copyW = copyRef.current ? copyRef.current.offsetWidth : 0
    const copyH = copyRef.current ? copyRef.current.offsetHeight : 0

    for (let i = 0; i < PHOTOS.length; i += 1) {
      const el = photoRefs.current[i]
      if (!el) continue
      const ph = PHOTOS[i]
      const w = ph.w * s
      const h = ph.h * s
      const x = sw / 2 + fx + ph.x * s - w / 2
      const y = sh / 2 + fy + ph.y * s - h / 2
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`

      // Staggered entrance: the ones nearest the middle arrive first.
      //
      // It used to start at 0.14 and the outermost pictures did not finish
      // until 0.46, past REVEAL_END. Scrolling off the poster you met a white
      // screen with a paragraph on it for several hundred pixels and the
      // field looked like it had failed to load. It now opens almost at once
      // and the last one lands at 0.28, before the scene is called revealed.
      const d = Math.hypot(ph.x, ph.y) / Math.hypot(FIELD.w / 2, FIELD.h / 2)
      const t = easeOut(span(p, 0.03 + d * 0.13, 0.15 + d * 0.13))
      el.style.opacity = String(t)

      // The white copy inside each photo is pushed to sit exactly over the
      // real paragraph, so a photo crossing the text knocks it out.
      const ko = el.firstElementChild?.nextElementSibling
      if (ko) {
        ko.style.transform = `translate3d(${(sw / 2 - copyW / 2 - x).toFixed(1)}px, ${(sh / 2 - copyH / 2 - y).toFixed(1)}px, 0)`
      }
    }

    // The cover starts in the middle and flies into its slot in the field.
    const cw0 = Math.min(sw * 0.8, sh * 1.35)
    const ch0 = (cw0 * 2) / 3
    const tw = COVER_TARGET.w * s
    const th = COVER_TARGET.h * s
    const tx = sw / 2 + fx + COVER_TARGET.x * s
    const ty = sh / 2 + fy + COVER_TARGET.y * s

    const t = easeOut(span(p, 0, 0.22))
    const scale = lerp(1, tw / cw0, t)
    const cx = lerp(sw / 2, tx, t)
    const cy = lerp(sh / 2, ty, t)
    // transform-origin is 0 0, so the scale grows the box down and to the
    // right from wherever the translate puts its top left corner. Centring it
    // therefore means subtracting half the SCALED size, not half the original:
    // with the original the cover came to rest 393px left and 262px above the
    // photo it is supposed to turn into, and only the opacity cut hid it.
    const left = cx - (cw0 * scale) / 2
    const top = cy - (ch0 * scale) / 2
    cover.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`

    // Crop the 3:2 cover down to the target's shape as it lands.
    //
    // The crop is the FINAL fraction, eased in. It used to be recomputed each
    // frame as "how much to cut so the shown height is exactly th pixels",
    // which asks for a far bigger cut while the picture is still large: the
    // crop climbed to 21% halfway through and fell back to 8%, so the cover
    // pinched into a letterbox band and then opened out again. Against the
    // frame it lands on now, both being 3:2, this is zero throughout.
    const coverAspect = 3 / 2
    const targetAspect = th > 0 ? tw / th : coverAspect
    const crop = targetAspect > coverAspect ? (1 - coverAspect / targetAspect) / 2 : 0
    cover.style.clipPath = `inset(${(crop * 100 * t).toFixed(2)}% 0%)`
    cover.style.opacity = t >= 1 ? '0' : '1'

    // Hand the picture over at the instant the cover disappears.
    //
    // The photo under the cover is hidden by data-covered so the same picture
    // is never drawn twice, and that attribute only cleared at REVEAL_END.
    // The cover fades out at 0.22, so for the whole stretch between the two
    // there was a blank grey rectangle sitting in the middle of the field
    // where the picture should be, which read as an image that had failed to
    // load. Now the two swap on the same frame.
    const landedOn = photoRefs.current[COVER_INDEX]?.firstElementChild
    if (landedOn) landedOn.style.opacity = t >= 1 ? '1' : '0'

    const done = p >= REVEAL_END
    if (done !== revealed) setRevealed(done)
  }, [revealed])

  const trackRef = useTrackProgress(frame)

  // Forty-one photographs, five megabytes, and a visitor who may only ever
  // look at the poster. They are asked for once there is a reason to think
  // the page is being read downwards.
  const near = useScrolledPast()

  // Sets the one scale factor the stylesheet needs, and keeps it current.
  useEffect(() => {
    const apply = () => {
      const stage = stageRef.current
      if (!stage) return
      stage.style.setProperty('--s', String(scaleFor(stage.clientWidth)))
      // The knockouts wrap on the paragraph's measure, not on their own.
      if (copyRef.current) {
        stage.style.setProperty('--copyw', `${copyRef.current.offsetWidth}px`)
      }
    }
    apply()
    window.addEventListener('resize', apply)
    return () => window.removeEventListener('resize', apply)
  }, [])

  // Dragging the field, once it has finished assembling.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || !revealed) return undefined

    const limitX = (FIELD.w * scaleFor(stage.clientWidth)) / 2
    const limitY = (FIELD.h * scaleFor(stage.clientWidth)) / 2
    const clamp = (v, l) => Math.min(l, Math.max(-l, v))

    const down = (e) => {
      drag.current = {
        ...drag.current,
        active: true,
        moved: false,
        startX: e.clientX,
        startY: e.clientY,
        vx: 0,
        vy: 0,
      }
      // Capture is deliberately NOT taken here. Capturing on pointerdown
      // retargets the whole gesture to the stage, and the click on the photo
      // underneath never fires, so nothing can be opened.
    }
    const move = (e) => {
      const d = drag.current
      if (!d.active) return
      const dx = e.clientX - d.startX
      const dy = e.clientY - d.startY
      // A few pixels of slop, so a slightly shaky click is still a click.
      if (!d.moved && Math.hypot(dx, dy) < 5) return
      if (!d.moved) stage.setPointerCapture(e.pointerId)
      drag.current = {
        ...d,
        moved: true,
        x: clamp(d.x + dx, limitX),
        y: clamp(d.y + dy, limitY),
        startX: e.clientX,
        startY: e.clientY,
        vx: dx,
        vy: dy,
      }
    }
    const up = (e) => {
      const wasMoving = drag.current.moved
      drag.current = { ...drag.current, active: false }
      if (wasMoving && stage.hasPointerCapture?.(e.pointerId)) {
        stage.releasePointerCapture(e.pointerId)
      }
      if (!wasMoving) return
      // A little momentum so releasing does not stop dead.
      let { vx, vy } = drag.current
      const glide = () => {
        vx *= 0.92
        vy *= 0.92
        if (Math.abs(vx) < 0.3 && Math.abs(vy) < 0.3) return
        drag.current = {
          ...drag.current,
          x: clamp(drag.current.x + vx, limitX),
          y: clamp(drag.current.y + vy, limitY),
        }
        requestAnimationFrame(glide)
      }
      glide()
    }

    stage.addEventListener('pointerdown', down)
    stage.addEventListener('pointermove', move)
    stage.addEventListener('pointerup', up)
    stage.addEventListener('pointercancel', up)
    return () => {
      stage.removeEventListener('pointerdown', down)
      stage.removeEventListener('pointermove', move)
      stage.removeEventListener('pointerup', up)
      stage.removeEventListener('pointercancel', up)
    }
  }, [revealed])

  return (
    <section className="sg" ref={trackRef} aria-label="The 2026 conference in pictures">
      <div
        className="sg__stage"
        ref={stageRef}
        data-revealed={revealed ? '' : undefined}
        data-focused={open ? '' : undefined}
      >
        <div className="sg__field" ref={fieldRef}>
          {PHOTOS.map((ph, i) => (
            <button
              type="button"
              key={ph.id}
              className="sg__photo"
              style={{ '--w': ph.w, '--h': ph.h }}
              data-covered={ph.id === COVER_TARGET.id && !revealed ? '' : undefined}
              ref={(el) => {
                photoRefs.current[i] = el
              }}
              onClick={() => {
                // A drag that ends on a photo must not also open it.
                if (revealed && !drag.current.moved) setOpen(ph)
              }}
              aria-label={`Picture ${ph.id}. Open it larger.`}
            >
              {/* Lazy, and it costs the scatter nothing: a photograph's
                  box comes from --w and --h above, not from the file, so the
                  layout is the same whether or not it has arrived. */}
              <img
                src={near ? ph.src : undefined}
                alt=""
                draggable="false"
                decoding="async"
              />
              <span className="sg__knockout" aria-hidden="true">
                {SCATTER.statement}
              </span>
            </button>
          ))}
        </div>

        <div className="sg__copy" ref={copyRef}>
          <p>{SCATTER.statement}</p>
        </div>

        <img
          className="sg__cover"
          ref={coverRef}
          src={near ? SCATTER.cover : undefined}
          alt=""
          draggable="false"
          decoding="async"
        />
      </div>

      {open ? <Lightbox photo={open} photos={PHOTOS} onChange={setOpen} onClose={() => setOpen(null)} /> : null}
    </section>
  )
}
