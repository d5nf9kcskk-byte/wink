import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { rideMs, useMotionPref } from '../lib/motion'
import { DRAWN, HELD_NUBS, todaysOutfit, type OutfitId } from '../lib/outfit'
import { localDay } from '../lib/progress'
import { Outfit, type Seg } from './Outfit'
import './Blinky.css'

/** Pixels per art unit. The art is drawn in head units: head center at 0,0, radius 25, surface 27 below. */
const S = 0.5
/** Head center to body center, in px. */
const HALF = 25 * S
const STRIDE_PX = 14
const STRIDE_MS = 340
/** With nothing touched for this long, Blinky dozes off. */
const DOZE_MS = 30_000
const WAKE_MS = 1300
const LINE = '#1f1d24'
const LIGHT = '#a9d29c'
const DARK = '#8fbf86'
const CORAL = '#d9785f'

// Tail first so the head draws on top. w: 0 at the head, 1 at the tail.
const SEGS = [
  { x: 65, y: 21, r: 10, fill: DARK, w: 1 },
  { x: 52, y: 18, r: 12, fill: LIGHT, w: 0.75 },
  { x: 37, y: 15, r: 14, fill: DARK, w: 0.5 },
  { x: 20, y: 12, r: 15, fill: LIGHT, w: 0.25 },
]

const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t)
/** Each segment trails the head by up to this much on a ride, so the body lags, then settles. */
const LAG_MS = 60
/** Turning around: the body curls through itself, pivoting on its middle. */
const TURN_MS = 500
/** Where each part sits (art units) as drawn, by its weight along the body. */
const PART_AT: Record<string, [number, number]> = { 0: [0, 0], 0.25: [20, 12], 0.5: [37, 15], 0.75: [52, 18], 1: [65, 21] }
/** The body's middle in art units: the turn's pivot. */
const MIDDLE = HALF / S
/** The most (art units) the tail may trail on a ride. */
const MAX_TRAIL = 9

/** How far (px) the part at weight w has moved through a stride at progress t. */
function forward(w: number, t: number, stride: number) {
  return t < 0.5 ? stride * w * ease(t * 2) : stride * (w + (1 - w) * ease(t * 2 - 1))
}

/** Blinky's own tiny Wink paperback, held at the chin. Open: a picture inside and a page that turns. Closed: the cover, with a bookmark sliding in. */
function TinyBook({ open }: { open: boolean }) {
  const lines = <path d="M44 120 h22 M44 125 h22 M44 130 h22 M44 135 h15" stroke="#c9ccd1" strokeWidth={1.5} />
  return open ? (
    <g className="blinky__book" transform="rotate(8 -22 27) translate(-70 4.5) scale(0.75) translate(-8 -112)">
      <rect x={8} y={112} width={64} height={30} rx={2} fill="#8fc2e3" stroke={LINE} strokeWidth={2.5} />
      <rect x={11} y={114.5} width={28.5} height={25} fill="#fff" stroke={LINE} strokeWidth={1.5} />
      <rect x={40.5} y={114.5} width={28.5} height={25} fill="#fff" stroke={LINE} strokeWidth={1.5} />
      <circle cx={30} cy={121} r={3.5} fill="#f7e4a4" stroke={LINE} strokeWidth={1} />
      <path d="M12 137 Q19 127 26 133 Q32 128 39 135 L39 139 L12 139 Z" fill="#bfe0cb" stroke={LINE} strokeWidth={1} />
      {lines}
      <g className="blinky__turn">
        <rect x={40.5} y={114.5} width={28.5} height={25} fill="#fbf7ee" stroke={LINE} strokeWidth={1.5} />
        {lines}
      </g>
    </g>
  ) : (
    <g className="blinky__book" transform="translate(-58 3) scale(0.8) translate(-24 -112)">
      <g className="blinky__bookmark">
        <path d="M36.5 100 L43.5 100 L43.5 120 L40 116.5 L36.5 120 Z" fill={CORAL} stroke={LINE} strokeWidth={1.5} strokeLinejoin="round" />
        <path d="M40 100 Q37.5 95 40 92" fill="none" stroke={LINE} strokeWidth={1.5} />
        <circle cx={40} cy={91} r={2.4} fill="#f7cade" stroke={LINE} strokeWidth={1.5} />
      </g>
      <rect x={24} y={112} width={32} height={30} rx={2} fill="#fff" stroke="none" />
      <path d="M24 121 V114 Q24 112 26 112 H54 Q56 112 56 114 V121 Z" fill="#8fc2e3" stroke="none" />
      <path d="M24 133 H56 V140 Q56 142 54 142 H26 Q24 142 24 140 Z" fill="#8fc2e3" stroke="none" />
      <path d="M31 127 h18" stroke={LINE} strokeWidth={1.5} />
      <rect x={24} y={112} width={32} height={30} rx={2} fill="none" stroke={LINE} strokeWidth={2.5} />
    </g>
  )
}

/** Today's outfit, worked out once per app start. */
const OUTFIT = todaysOutfit()

/**
 * Blinky's drawing. Every Blinky wears today's outfit; `props` (the idle Blinky only) adds its background
 * effect and held prop, with his nubs moved to hold it. `swapFrom` plays the shimmy swap from that outfit
 * (null: from none).
 */
function Art({
  flip,
  book,
  props = false,
  swapFrom,
}: {
  flip: boolean
  book?: 'open' | 'closed'
  props?: boolean
  swapFrom?: OutfitId | null
}) {
  const lenses = useId()
  const swapping = swapFrom !== undefined
  const nubs = (props && HELD_NUBS[OUTFIT]) || [[-11, 25], [9, 26]]
  const layer = (layer: 'back' | 'wear' | 'held' | 'seg', seg?: Seg) => (
    <>
      {swapFrom && <Outfit id={swapFrom} layer={layer} seg={seg} swap="old" />}
      <Outfit id={OUTFIT} layer={layer} seg={seg} swap={swapping ? 'new' : undefined} />
    </>
  )
  return (
    <>
      <defs>
        <clipPath id={lenses}>
          <circle cx={-13} cy={-2} r={9.5} />
          <circle cx={13} cy={-2} r={9.5} />
        </clipPath>
      </defs>
      <g className="blinky__body" transform={flip ? 'scale(-1 1)' : undefined} stroke={LINE} strokeWidth={3}>
        {props && layer('back')}
        {SEGS.map((s, i) => (
          <g key={s.x} data-w={s.w} style={{ '--w': s.w } as CSSProperties}>
            <g className="blinky__wave" style={{ '--i': i + 1 } as CSSProperties}>
              <circle cx={s.x} cy={s.y} r={s.r} fill={s.fill} />
            </g>
          </g>
        ))}
        {/* Worn on the segments, over all of them; same parts, so it rides along with each. */}
        {SEGS.map((s, i) => (
          <g key={s.x} data-w={s.w} style={{ '--w': s.w } as CSSProperties}>
            <g className="blinky__wave" style={{ '--i': i + 1 } as CSSProperties}>
              {layer('seg', { x: s.x, y: s.y, r: s.r, n: i })}
            </g>
          </g>
        ))}
        <g data-w={0}>
          <g className="blinky__wave" style={{ '--i': 0 } as CSSProperties}>
            <g className="blinky__head">
              <g className="blinky__ant" fill="none" strokeWidth={4.5} strokeLinecap="round">
                <path d="M-8 -22 Q-14 -40 -24 -42 Q-31 -42 -29 -35 Q-26 -31 -22 -35" />
                <path d="M8 -22 Q14 -40 24 -42 Q31 -42 29 -35 Q26 -31 22 -35" />
              </g>
              <circle r={25} fill={LIGHT} />
              <ellipse cx={-17} cy={13} rx={4.5} ry={3.2} fill="#f2a7a0" stroke="none" />
              <ellipse cx={17} cy={13} rx={4.5} ry={3.2} fill="#f2a7a0" stroke="none" />
              <circle cx={-13} cy={-2} r={10.5} fill={LIGHT} stroke={CORAL} strokeWidth={2} />
              <circle cx={13} cy={-2} r={10.5} fill={LIGHT} stroke={CORAL} strokeWidth={2} />
              <line x1={-2.5} y1={-3} x2={2.5} y2={-3} stroke={CORAL} strokeWidth={2} strokeLinecap="round" />
              <circle className="blinky__eye blinky__eye--wink" cx={-12} cy={-1} r={2.8} fill={LINE} stroke="none" />
              <circle className="blinky__eye" cx={12} cy={-1} r={2.8} fill={LINE} stroke="none" />
              <path className="blinky__smile" d="M-6 12 Q0 17 6 12" fill="none" strokeWidth={2.5} strokeLinecap="round" />
              <g className="blinky__yawn">
                <path d="M-16 0 Q-12 3 -8 0 M8 0 Q12 3 16 0" fill="none" strokeWidth={2.2} strokeLinecap="round" />
                <ellipse cx={0} cy={13} rx={4} ry={5} fill={LINE} stroke="none" />
              </g>
              {layer('wear')}
              {/* Surprise props: hidden until a surprise plays (see SURPRISES). */}
              <circle className="blinky__fog" cx={-13} cy={-2} r={9.5} fill="#fff" stroke="none" />
              <g clipPath={`url(#${lenses})`}>
                <rect className="blinky__gleam" x={-29} y={-16} width={5} height={30} fill="#fff" stroke="none" />
              </g>
              <g transform="translate(23 -13)">
                <path
                  className="blinky__sparkle"
                  d="M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5 Z"
                  fill="#e9b44c"
                  strokeWidth={1}
                />
              </g>
              <g transform="translate(-37 -37) scale(1.5)">
                <g className="blinky__ladybug" strokeWidth={1.2}>
                  <ellipse className="blinky__wings" cx={0} cy={-3} rx={6} ry={2.5} fill="#fff" fillOpacity={0.8} stroke="none" />
                  <circle cx={0} cy={0} r={4} fill="#e0594a" />
                  <circle cx={-3.5} cy={0} r={2} fill={LINE} stroke="none" />
                  <path d="M0 -4 V4" strokeWidth={1} />
                  <circle cx={1.6} cy={-1.6} r={0.9} fill={LINE} stroke="none" />
                  <circle cx={1.8} cy={1.8} r={0.9} fill={LINE} stroke="none" />
                </g>
              </g>
              <g className="blinky__dust" fill="#c9ccd1" stroke="none">
                <circle cx={-52} cy={-6} r={4} />
                <circle cx={-46} cy={-12} r={3} />
                <circle cx={-58} cy={-13} r={2.5} />
              </g>
              {props && layer('held')}
              <circle className="blinky__nub-l" cx={nubs[0][0]} cy={nubs[0][1]} r={4.5} fill={LIGHT} />
              <circle cx={nubs[1][0]} cy={nubs[1][1]} r={4.5} fill={LIGHT} />
              {swapping && (
                <g className="blinky__swap-sparkles" fill="#e9b44c" strokeWidth={1}>
                  {[
                    [-24, -30],
                    [24, -32],
                    [0, -42],
                  ].map(([x, y], n) => (
                    <path
                      key={x}
                      d={`M${x} ${y - 5} L${x + 1.3} ${y - 1.3} L${x + 5} ${y} L${x + 1.3} ${y + 1.3} L${x} ${y + 5} L${x - 1.3} ${y + 1.3} L${x - 5} ${y} L${x - 1.3} ${y - 1.3} Z`}
                      style={{ '--i': n } as CSSProperties}
                    />
                  ))}
                </g>
              )}
            </g>
          </g>
        </g>
        {book && <TinyBook open={book === 'open'} />}
      </g>
      {/* Outside the flip so the letters never read backwards; they rise over the back of the body. */}
      <g className="blinky__zs" fill={LINE} fontFamily="var(--font)" fontWeight={700} textAnchor="middle">
        {[14, 18, 22].map((size, i) => (
          <text key={size} x={(flip ? -1 : 1) * (38 + i * 7)} y={-12} fontSize={size} style={{ '--i': i } as CSSProperties}>
            z
          </text>
        ))}
      </g>
    </>
  )
}

/** awake, then dozing once nothing has been touched for DOZE_MS; any touch or key wakes Blinky with a big wink. */
function useDoze() {
  const [state, setState] = useState<'awake' | 'dozing' | 'waking'>('awake')
  useEffect(() => {
    let doze = setTimeout(() => setState('dozing'), DOZE_MS)
    let wake = 0
    const stir = () => {
      clearTimeout(doze)
      doze = setTimeout(() => setState('dozing'), DOZE_MS)
      setState((s) => {
        if (s !== 'dozing') return s
        clearTimeout(wake)
        wake = setTimeout(() => setState('awake'), WAKE_MS)
        return 'waking'
      })
    }
    const events = ['pointerdown', 'keydown', 'scroll', 'wheel'] as const
    events.forEach((e) => addEventListener(e, stir, { passive: true, capture: true }))
    return () => {
      clearTimeout(doze)
      clearTimeout(wake)
      events.forEach((e) => removeEventListener(e, stir, { capture: true }))
    }
  }, [])
  return state
}

/** Blinky standing still, with the surface along the bottom edge. Faces left as drawn, or right with flip. */
export function BlinkyStill({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      className="blinky-still"
      viewBox={`${flip ? -80 : -35} -48 115 75`}
      width={115 * S}
      height={75 * S}
      aria-hidden="true"
      focusable="false"
    >
      <Art flip={flip} />
    </svg>
  )
}

/**
 * Blinky reading along with the timer, from the corner on top of the Stop band. Driven by the session's
 * seconds: a look up and slow wink every 3 minutes, a yawn and stretch every 15 minutes after the first 30.
 * Once stopped, the book closes and a bookmark slides in to keep the place.
 */
export function BlinkyReader({ secs, stopped }: { secs: number; stopped: boolean }) {
  const mood = stopped
    ? 'stopped'
    : secs >= 1800 && secs % 900 < 4
      ? 'yawn'
      : secs >= 180 && secs % 180 < 2
        ? 'look'
        : 'reading'
  return (
    <svg
      className={`blinky-still blinky--reader blinky--${mood}`}
      viewBox="-76 -48 156 75"
      width={156 * S}
      height={75 * S}
      aria-hidden="true"
      focusable="false"
    >
      <Art flip={false} book={stopped ? 'closed' : 'open'} />
    </svg>
  )
}

/**
 * Blinky hugging the top edge of the Save session button, the back of the body draped down its front.
 * A new `nods` count nods once toward the page field; `press` is the squeeze that presses the button,
 * `saved` the happy ripple and wink.
 */
export function BlinkyHug({ nods, phase }: { nods: number; phase: 'idle' | 'press' | 'saved' }) {
  const nod = nods > 0 && phase === 'idle' ? ` blinky--nod-${nods % 2}` : ''
  return (
    <svg
      className={`blinky-still blinky--hug blinky--${phase}${nod}`}
      viewBox="-35 -48 115 75"
      width={115 * S}
      height={75 * S}
      aria-hidden="true"
      focusable="false"
    >
      <Art flip={false} />
      <g className="blinky__sparks" fill="none" strokeWidth={3} strokeLinecap="round">
        <path d="M-38 -6 l-12 -6 M-36 22 l-13 6 M-12 -44 l-4 -11 M28 -36 l7 -9" />
      </g>
    </svg>
  )
}

/**
 * Blinky on the finished book's title card: he rides in on its top edge, rears up and presses the
 * FINISHED stamp down (the card's own CSS times the stamp to his press), then winks. A new `nods` count
 * nods once at a star tap; `cheer` runs a happy ripple and a wink when the rating is saved.
 */
export function BlinkyStamp({ nods, cheer }: { nods: number; cheer: boolean }) {
  const nod = nods > 0 && !cheer ? ` blinky--nod-${nods % 2}` : ''
  return (
    <svg
      className={`blinky-still blinky--stamp${cheer ? ' blinky--saved' : ''}${nod}`}
      viewBox="-35 -48 115 75"
      width={115 * S}
      height={75 * S}
      aria-hidden="true"
      focusable="false"
    >
      <Art flip={false} />
    </svg>
  )
}

/**
 * Blinky on the reading-level bar for a level-up: he fades in, crouches, boops the number above him with
 * his head (ReaderNumber rolls the number at that moment), settles and winks, then fades out with `out`.
 */
export function BlinkyBoop({ out }: { out: boolean }) {
  return (
    <svg
      className={`blinky-still blinky--boop${out ? ' blinky--boop-out' : ''}`}
      viewBox="-35 -48 115 75"
      width={115 * S}
      height={75 * S}
      aria-hidden="true"
      focusable="false"
    >
      <Art flip={false} />
      <g className="blinky__boop-sparks" fill="none" stroke="#e9b44c" strokeWidth={3} strokeLinecap="round">
        <path d="M-20 -50 l-9 -5 M20 -50 l9 -5 M-26 -38 l-10 0 M26 -38 l10 0" />
      </g>
    </svg>
  )
}

type Surprise = 'ladybug' | 'polish' | 'sneeze' | 'glint'
/** Each surprise's length; a slow wink follows. The golden glint is the rare one. */
const SURPRISES: { name: Surprise; ms: number; weight: number }[] = [
  { name: 'ladybug', ms: 4000, weight: 3 },
  { name: 'polish', ms: 3500, weight: 3 },
  { name: 'sneeze', ms: 3000, weight: 3 },
  { name: 'glint', ms: 1600, weight: 1 },
]
const SURPRISED = 'wink.blinky.surprised'

function surprisedToday() {
  try {
    return localStorage.getItem(SURPRISED) === localDay(new Date())
  } catch {
    return false
  }
}

function pickSurprise(): (typeof SURPRISES)[number] {
  let r = Math.random() * SURPRISES.reduce((t, s) => t + s.weight, 0)
  return SURPRISES.find((s) => (r -= s.weight) < 0) ?? SURPRISES[0]
}

/**
 * About once a day, while Blinky sits idle and in view, a little surprise: a ladybug visits, he polishes
 * his glasses, he sneezes, or (rarely) his glasses glint. Full motion only.
 */
function useSurprise(svg: RefObject<SVGSVGElement | null>, idle: boolean) {
  const pref = useMotionPref()
  const [now, setNow] = useState<Surprise | 'wink' | null>(null)
  const still = useRef(idle)
  useEffect(() => {
    still.current = idle
  }, [idle])
  useEffect(() => {
    if (pref !== 'full' || surprisedToday()) return
    let t = 0
    const attempt = () => {
      const el = svg.current
      const r = el?.getBoundingClientRect()
      const seen =
        !!el && !!r && r.bottom > 0 && r.top < innerHeight && (el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true)
      if (!still.current || !seen) {
        t = window.setTimeout(attempt, 15_000)
        return
      }
      if (surprisedToday()) return
      try {
        localStorage.setItem(SURPRISED, localDay(new Date()))
      } catch {
        /* storage blocked: he may surprise more than once today */
      }
      const pick = pickSurprise()
      setNow(pick.name)
      t = window.setTimeout(() => {
        setNow('wink')
        t = window.setTimeout(() => setNow(null), 800)
      }, pick.ms)
    }
    t = window.setTimeout(attempt, 8_000 + Math.random() * 12_000)
    return () => clearTimeout(t)
  }, [pref, svg])
  return now
}

const WORN = 'wink.blinky.outfit'
let swapClaimed = false

/**
 * The shimmy swap: once, on the first open on or after an outfit change, the visible idle Blinky wiggles
 * out of the old outfit and into today's. Returns the outfit he's swapping from while it plays.
 */
function useOutfitSwap(svg: RefObject<SVGSVGElement | null>, idle: boolean) {
  const pref = useMotionPref()
  const [from, setFrom] = useState<OutfitId | null | undefined>(undefined)
  const still = useRef(idle)
  useEffect(() => {
    still.current = idle
  }, [idle])
  useEffect(() => {
    let last: string | null = null
    try {
      last = localStorage.getItem(WORN)
    } catch {
      return // no storage: no way to know it changed, so no swap
    }
    if (last === OUTFIT || swapClaimed) return
    const wear = () => {
      try {
        localStorage.setItem(WORN, OUTFIT)
      } catch {
        /* storage blocked */
      }
    }
    if (pref !== 'full') return wear()
    let t = 0
    const attempt = () => {
      if (swapClaimed) return
      const el = svg.current
      const r = el?.getBoundingClientRect()
      const seen = !!el && !!r && r.bottom > 0 && r.top < innerHeight && (el.checkVisibility?.({ opacityProperty: true }) ?? true)
      if (!still.current || !seen) {
        t = window.setTimeout(attempt, 1500)
        return
      }
      swapClaimed = true
      wear()
      setFrom(last && DRAWN.has(last as OutfitId) ? (last as OutfitId) : null)
      t = window.setTimeout(() => setFrom(undefined), 3500)
    }
    t = window.setTimeout(attempt, 700)
    return () => clearTimeout(t)
  }, [pref, svg])
  return from
}

/**
 * Blinky resting on a surface: the parent is the positioned surface's container, `center` is where
 * the middle of the body should sit (px from the parent's left). A new center makes Blinky inchworm there,
 * or with mode 'ride', glide there (riding something that moves, timed by rideMs). A move that cuts into an
 * unfinished one always rides, to catch up. onSettle fires whenever Blinky comes to rest.
 */
export function Blinky({
  center,
  mode = 'crawl',
  face = -1,
  rideFor,
  onSettle,
}: {
  center: number | null
  mode?: 'crawl' | 'ride'
  /** Which way he faces when first placed: -1 left (as drawn), 1 right. */
  face?: 1 | -1
  /** A ride's length in ms, when it has to keep time with something else (default: rideMs of the distance). */
  rideFor?: number
  onSettle?: () => void
}) {
  const pref = useMotionPref()
  const svg = useRef<SVGSVGElement>(null)
  // Head x in px, and which way the head points: -1 left (as drawn), 1 right.
  const pos = useRef<{ head: number; facing: 1 | -1 } | null>(null)
  const [flip, setFlip] = useState(face === 1)
  const [moving, setMoving] = useState(false)
  const doze = useDoze()
  const swapFrom = useOutfitSwap(svg, !moving && doze === 'awake')
  const surprise = useSurprise(svg, !moving && doze === 'awake' && swapFrom === undefined)
  const cutShort = useRef(false)
  const settled = useRef(onSettle)
  useLayoutEffect(() => {
    settled.current = onSettle
  })

  useLayoutEffect(() => {
    const el = svg.current
    if (center === null || !el) return
    const place = (head: number) => {
      el.style.left = `${head - 35 * S}px`
    }
    const parts = [...el.querySelectorAll<SVGGElement>('[data-w]')]
    const cur = pos.current
    const from = cur ? cur.head - cur.facing * HALF : center
    if (!cur || pref !== 'full' || Math.abs(center - from) < 1) {
      const facing = cur?.facing ?? face
      pos.current = { head: center + facing * HALF, facing }
      place(pos.current.head)
      settled.current?.()
      return
    }

    // Facing the other way first? Curl through to turn around on the spot (rides that keep time with
    // something else just flip), then go head first.
    const facing: 1 | -1 = center > from ? 1 : -1
    const turning = facing !== cur.facing && rideFor === undefined
    const start = turning ? from + facing * HALF : cur.head
    if (!turning) setFlip(facing === 1)
    const dist = Math.abs(center + facing * HALF - start)
    const n = Math.max(1, Math.round(dist / STRIDE_PX))
    const stride = dist / n
    const t0 = performance.now() + (turning ? TURN_MS : 0)
    let raf = 0
    let done = false
    setMoving(true)

    const reset = () => parts.forEach((p) => p.removeAttribute('transform'))
    const finish = (head: number) => {
      done = true
      pos.current = { head, facing }
      place(head)
      reset()
      setMoving(false)
      settled.current?.()
    }

    // Ride: the body center eases from where it was to the new spot; each segment trails by its share of LAG_MS.
    const span = center - from
    const ms = rideFor ?? rideMs(Math.abs(span))
    const at = (t: number) => from + span * ease(Math.min(1, Math.max(0, t / ms)))
    const ride = (now: number) => {
      const t = now - t0
      if (t >= ms + LAG_MS) return finish(center + facing * HALF)
      const here = at(t)
      const head = here + facing * HALF
      pos.current = { head, facing }
      place(head)
      for (const p of parts) {
        const w = Number(p.dataset.w)
        // Capped, so the body only softens behind the head and never visibly stretches.
        const lag = Math.min(MAX_TRAIL * w, (Math.abs(at(t - w * LAG_MS) - here) / S))
        p.setAttribute('transform', `translate(${lag} 0)`)
      }
      raf = requestAnimationFrame(ride)
    }

    const frame = (now: number) => {
      const elapsed = now - t0
      const k = Math.floor(elapsed / STRIDE_MS)
      if (k >= n) return finish(start + facing * dist)
      const t = (elapsed % STRIDE_MS) / STRIDE_MS
      const head = start + facing * (stride * k + forward(0, t, stride))
      pos.current = { head, facing }
      place(head)
      for (const p of parts) {
        const w = Number(p.dataset.w)
        // The back closes in on the head (local -x is always forward) and the middle arches up.
        const dx = -(forward(w, t, stride) - forward(0, t, stride)) / S
        const dy = (-0.8 * stride * Math.sin(Math.PI * t) * Math.sin(Math.PI * w)) / S
        p.setAttribute('transform', `translate(${dx} ${dy})`)
      }
      raf = requestAnimationFrame(frame)
    }
    const move = mode === 'ride' || cutShort.current ? ride : frame
    // The turn: each part swings around the middle (x by cos), the tail passing behind and the head in
    // front (drawn that way already; depth only scales them a touch), ending as the mirror image.
    const turn = (now: number) => {
      const k = 1 - (t0 - now) / TURN_MS
      if (k >= 1) {
        const body = el.querySelector('.blinky__body')
        if (facing === 1) body?.setAttribute('transform', 'scale(-1 1)')
        else body?.removeAttribute('transform')
        setFlip(facing === 1)
        reset()
        pos.current = { head: start, facing }
        place(start)
        return move(now)
      }
      const e = ease(Math.max(0, k))
      for (const p of parts) {
        const [x0, y0] = PART_AT[p.dataset.w ?? '0']
        const x = MIDDLE + (x0 - MIDDLE) * Math.cos(Math.PI * e)
        const depth = (-(x0 - MIDDLE) * Math.sin(Math.PI * e)) / 50
        p.setAttribute('transform', `translate(${x} ${y0}) scale(${1 + 0.12 * depth}) translate(${-x0} ${-y0})`)
      }
      raf = requestAnimationFrame(turn)
    }
    raf = requestAnimationFrame(turning ? turn : move)
    cutShort.current = false
    return () => {
      cancelAnimationFrame(raf)
      if (!done) cutShort.current = true
      reset()
      setMoving(false)
    }
  }, [center, pref, mode, face, rideFor])

  return (
    <svg
      ref={svg}
      className={`blinky${moving ? ' blinky--moving' : ''}${doze === 'awake' ? '' : ` blinky--${doze}`}${surprise ? ` blinky--s-${surprise}` : ''}${swapFrom !== undefined ? ' blinky--swap' : ''}`}
      viewBox="-35 -48 115 75"
      width={115 * S}
      height={75 * S}
      aria-hidden="true"
      focusable="false"
    >
      <Art flip={flip} props swapFrom={swapFrom} />
    </svg>
  )
}
