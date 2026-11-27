import type { CSSProperties, JSX } from 'react'
import type { OutfitId } from '../lib/outfit'
import './Outfit.css'

/**
 * Blinky's outfit pieces, drawn in his head-local art units (head center 0,0, radius 25, surface at y 27;
 * he faces left, so "in front of the chin" is negative x). Three layers:
 * - back: effects behind him (sun, falling leaves), only on the idle Blinky
 * - wear: what he wears (scarf, flower, leaf, bib), on every Blinky
 * - held: props in his nubs or on the shelf, only on the idle Blinky (elsewhere his nubs are busy)
 * - seg: worn on each body segment (holiday lights), on every Blinky
 * Props stay within x ≥ -56: the spine strip and tab bar keep his middle 48px from their ends.
 */

const LINE = '#1f1d24'
const BLUE = '#8fc2e3'
const CREAM = '#f4ead8'
const CORAL = '#d9785f'
const GOLD = '#e9b44c'
const YELLOW = '#f2c94c'
const PALE = '#f7e4a4'
const PINK = '#f4a7c0'
const MINT = '#bfe0cb'
const ORANGE = '#e0894a'
const PURPLE = '#6a4c93'
/** A small heart with its point at the path's start. */
const HEART = 'l-2.2 -2.2 a1.3 1.3 0 0 1 2.2 -1.4 a1.3 1.3 0 0 1 2.2 1.4 Z'
const star = (x: number, y: number, r: number) =>
  `M${x} ${y - r} L${x + r / 4} ${y - r / 4} L${x + r} ${y} L${x + r / 4} ${y + r / 4} L${x} ${y + r} L${x - r / 4} ${y + r / 4} L${x - r} ${y} L${x - r / 4} ${y - r / 4} Z`

type Part = { id: OutfitId; seg?: Seg }

/** Pieces falling behind him (leaves, snow, confetti), fading at the shelf. */
function Falling({ xs, piece }: { xs: number[]; piece: (x: number, n: number) => JSX.Element }) {
  return (
    <g strokeWidth={1}>
      {xs.map((x, n) => (
        <g key={x} className="outfit__falling" style={i(n * (4 / xs.length))}>
          {piece(x, n)}
        </g>
      ))}
    </g>
  )
}

const i = (n: number) => ({ '--i': n }) as CSSProperties

function Back({ id }: Part) {
  switch (id) {
    case 'summer':
      return (
        <g className="outfit__sun" strokeWidth={1.5}>
          <g stroke={LINE} strokeLinecap="round">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <path key={a} d="M62 -46 v-3" transform={`rotate(${a} 62 -36)`} />
            ))}
          </g>
          <circle cx={62} cy={-36} r={6} fill="#f7e4a4" stroke={LINE} />
        </g>
      )
    case 'fall':
      return (
        <Falling
          xs={[32, 46, 60, 72]}
          piece={(x, n) => (
            <path d={`M${x} -48 q4 -4 8 0 q-4 4 -8 0 Z`} fill={[ORANGE, CORAL, GOLD, '#a8552f'][n]} stroke={LINE} />
          )}
        />
      )
    case 'newyear':
      return (
        <Falling
          xs={[-42, -12, 30, 52, 76]}
          piece={(x, n) => <rect x={x} y={-48} width={3} height={1.8} fill={[CORAL, YELLOW, BLUE, MINT, PINK][n]} stroke="none" />}
        />
      )
    case 'winterholidays':
      return <Falling xs={[-46, -16, 32, 56, 78]} piece={(x) => <circle cx={x} cy={-48} r={1.8} fill="#cfe3f2" stroke="none" />} />
    case 'halloween':
      return (
        <g transform="translate(70 -44)">
          <g className="outfit__bat" fill={PURPLE} stroke={LINE} strokeWidth={0.8} strokeLinejoin="round">
            <path
              className="outfit__wings"
              d="M0 0 Q-4 -5 -9 -3 Q-7 -1 -8 1 Q-5 0 -4 2 Q-2 0 0 0 Q2 0 4 2 Q5 0 8 1 Q7 -1 9 -3 Q4 -5 0 0 Z"
            />
            <ellipse cx={0} cy={0.5} rx={2} ry={2.6} />
          </g>
        </g>
      )
    default:
      return null
  }
}

function Wear({ id }: Part) {
  switch (id) {
    case 'winter':
      return (
        <g className="outfit__scarf" fill="none" strokeLinecap="round">
          <path className="outfit__scarf-tail" d="M14 18 L24 27" stroke={LINE} strokeWidth={10} />
          <path className="outfit__scarf-tail" d="M14 18 L24 27" stroke={BLUE} strokeWidth={7} />
          <path d="M-14 20 Q0 30 18 14" stroke={LINE} strokeWidth={12} />
          <path d="M-14 20 Q0 30 18 14" stroke={BLUE} strokeWidth={9} />
          <path d="M-14 20 Q0 30 18 14" stroke={CREAM} strokeWidth={9} strokeDasharray="2.5 5" strokeLinecap="butt" />
        </g>
      )
    case 'spring':
      return (
        <g className="outfit__daisy" strokeWidth={1}>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx={16.5} cy={-23} rx={3} ry={1.7} fill="#fff" stroke={LINE} transform={`rotate(${a} 13 -23)`} />
          ))}
          <circle cx={13} cy={-23} r={2.2} fill="#f2c94c" stroke={LINE} />
        </g>
      )
    case 'fall':
      return (
        <g className="outfit__leaf" strokeWidth={1.5} strokeLinejoin="round">
          <path d="M-11 -24 Q-2 -36 11 -27 Q2 -17 -11 -24 Z" fill="#e0894a" stroke={LINE} />
          <path d="M-11 -24 L9 -27 M-3 -25 l3 -5 M-3 -25 l3 4 M3 -26 l3 -4 M3 -26 l2 4" fill="none" stroke={LINE} strokeWidth={1} />
        </g>
      )
    case 'thanksgiving':
      return (
        <g className="outfit__bib" strokeWidth={1.5} strokeLinejoin="round">
          <path d="M-11 18 L11 18 L6 26 Q0 28 -6 26 Z" fill="#fff" stroke={LINE} />
          <g fill={CORAL} stroke="none">
            <circle cx={-5} cy={21} r={1.2} />
            <circle cx={0} cy={23.5} r={1.2} />
            <circle cx={5} cy={21} r={1.2} />
          </g>
        </g>
      )
    case 'newyear':
      return (
        <g className="outfit__party" strokeWidth={1.5} strokeLinejoin="round">
          <path d="M-7 -23 L1 -41 L7 -23 Q0 -21 -7 -23 Z" fill={CORAL} stroke={LINE} />
          <g fill={YELLOW} stroke="none">
            <circle cx={-2} cy={-26} r={1.2} />
            <circle cx={3} cy={-29} r={1.2} />
            <circle cx={0} cy={-34} r={1.1} />
            <circle cx={-3} cy={-30.5} r={0.9} />
          </g>
          <circle cx={1} cy={-42} r={3} fill={PALE} stroke={LINE} />
        </g>
      )
    case 'valentines':
      return (
        <g className="outfit__bow" fill={PINK} stroke={LINE} strokeWidth={1.2} strokeLinejoin="round">
          <path d="M15 -36 l-2 5 M15 -36 l3 4.5" fill="none" />
          <path d="M15 -36 L9 -40 L9.5 -32 Z M15 -36 L21 -40 L20.5 -32 Z" />
          <circle cx={15} cy={-36} r={1.8} />
        </g>
      )
    case 'stpatricks':
      return (
        <g className="outfit__bowler" strokeWidth={1.5} strokeLinejoin="round">
          <ellipse cx={0} cy={-22.5} rx={17} ry={3.5} fill="#3f6b45" stroke={LINE} />
          <path d="M-11 -23 Q-12 -40 0 -40 Q12 -40 11 -23 Z" fill="#3f6b45" stroke={LINE} />
          <path d="M-11.3 -28 L11.3 -28 L11 -23.5 L-11 -23.5 Z" fill={YELLOW} stroke={LINE} strokeWidth={1} />
          <g fill="#8fbf86" stroke={LINE} strokeWidth={0.6}>
            <circle cx={-6} cy={-26.9} r={1.1} />
            <circle cx={-7.1} cy={-25.4} r={1.1} />
            <circle cx={-4.9} cy={-25.4} r={1.1} />
          </g>
        </g>
      )
    case 'halloween':
      return (
        <g strokeWidth={1.5} strokeLinejoin="round" stroke={LINE}>
          <ellipse cx={0} cy={-23} rx={18} ry={3.5} fill={PURPLE} />
          <path className="outfit__tip" d="M-1.5 -41.5 Q4 -51 12 -46 Q7 -45 4.5 -40.5 Z" fill={PURPLE} />
          <path d="M-10 -24 Q-4 -34 -1.5 -41.5 L4.5 -40.5 Q6 -33 10 -24 Z" fill={PURPLE} />
          <path d="M-9.2 -28 L8.4 -28 L10 -24 L-10 -24 Z" fill={ORANGE} strokeWidth={1} />
        </g>
      )
    default:
      return null
  }
}

function Held({ id }: Part) {
  switch (id) {
    case 'winter':
      return (
        <g strokeWidth={1.8}>
          <g className="outfit__steam" fill="none" stroke="#b9bcc2" strokeWidth={1.4} strokeLinecap="round">
            <path d="M-27 12 q-2 -3 0 -6 q2 -3 0 -6" style={i(0)} />
            <path d="M-23 12 q-2 -3 0 -6 q2 -3 0 -6" style={i(1)} />
          </g>
          <path d="M-31 18 q-4 0 -4 3.5 q0 3.5 4 3.5" fill="none" stroke={LINE} />
          <rect x={-31} y={15} width={12} height={12} rx={2} fill={CREAM} stroke={LINE} />
          <ellipse cx={-25} cy={16} rx={4.6} ry={1.3} fill="#7a4a35" stroke="none" />
          <path d="M-25 24 l-2.2 -2.2 a1.3 1.3 0 0 1 2.2 -1.4 a1.3 1.3 0 0 1 2.2 1.4 Z" fill={CORAL} stroke="none" />
        </g>
      )
    case 'spring':
      return (
        <g strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <g className="outfit__sprout" stroke="#4f8a43" strokeWidth={1.5}>
            <path d="M-37 27 v-5" fill="none" />
            <ellipse cx={-38.6} cy={22.6} rx={1.8} ry={1} fill="#8fbf86" transform="rotate(30 -38.6 22.6)" />
            <ellipse cx={-35.4} cy={22.2} rx={1.8} ry={1} fill="#8fbf86" transform="rotate(-30 -35.4 22.2)" />
          </g>
          <g fill={BLUE} stroke="none">
            {[0, 1, 2].map((n) => (
              <circle key={n} className="outfit__drop" cx={-38} cy={15} r={1} style={i(n)} />
            ))}
          </g>
          <path d="M-33 20 L-38 13" stroke={LINE} strokeWidth={4} />
          <path d="M-33 20 L-38 13" stroke={BLUE} strokeWidth={2} />
          <path d="M-31 16 q3 -6 6 0" fill="none" stroke={LINE} />
          <rect x={-34} y={16} width={12} height={11} rx={2} fill={BLUE} stroke={LINE} />
        </g>
      )
    case 'summer':
      return (
        <g className="outfit__cone" strokeWidth={1.5} strokeLinejoin="round">
          <path d="M-28 4 L-16 4 L-22 16 Z" fill="#e0b070" stroke={LINE} />
          <path d="M-26 6 l6 6 M-22 5 l4 4 M-18 6 l-6 6 M-22 5 l-4 4" stroke="#b98543" strokeWidth={0.8} fill="none" />
          <circle cx={-22} cy={0} r={6.5} fill="#f4a7c0" stroke={LINE} />
          <circle className="outfit__drip" cx={-27.5} cy={5} r={1.3} fill="#f4a7c0" stroke="none" />
        </g>
      )
    case 'thanksgiving':
      return (
        <g strokeWidth={1.5} strokeLinejoin="round">
          <g className="outfit__steam" fill="none" stroke="#b9bcc2" strokeWidth={1.3} strokeLinecap="round">
            <path d="M-42 13 q-2 -3 0 -6 q2 -3 0 -6" style={i(0)} />
            <path d="M-37 13 q-2 -3 0 -6 q2 -3 0 -6" style={i(1)} />
          </g>
          <path d="M-47 20 L-32 20 L-34 27 L-45 27 Z" fill="#c9ccd1" stroke={LINE} />
          <path d="M-47 20 Q-39.5 13 -32 20 Z" fill="#e0b070" stroke={LINE} />
          <path d="M-44 19 l3.5 -3.5 M-40 19 l3.5 -3.5 M-44 16 l3.5 3.5 M-40 16 l3.5 3.5" stroke="#b98543" strokeWidth={1} fill="none" />
          <g className="outfit__fork" stroke="#7d828a" strokeLinecap="round" fill="none">
            <path d="M-27 25 V8" strokeWidth={2.2} />
            <path d="M-29.5 8 h5 M-29.5 8 v-6 M-27 8 v-6 M-24.5 8 v-6" strokeWidth={1.3} />
          </g>
        </g>
      )
    case 'newyear':
      return (
        <g>
          <path d="M-24 22 L-34 0" stroke="#7d828a" strokeWidth={1.6} strokeLinecap="round" />
          <path d="M-31 -4 L-36 4" stroke="#5b5f66" strokeWidth={2.4} strokeLinecap="round" transform="translate(1.6 2)" />
          <g className="outfit__sparks" stroke={GOLD} strokeWidth={1.2} strokeLinecap="round">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a, n) => (
              <path key={a} d={`M-34 ${-3 - (n % 2 ? 2 : 3)} v-${n % 2 ? 2 : 3}`} transform={`rotate(${a} -34 -1)`} />
            ))}
          </g>
          <circle cx={-34} cy={-1} r={1.8} fill={PALE} stroke="none" />
        </g>
      )
    case 'valentines':
      return (
        <g strokeWidth={1.5} strokeLinejoin="round">
          <g className="outfit__steam" stroke="none">
            <path d={`M-37 9 ${HEART}`} fill={PINK} style={i(0)} />
            <path d={`M-28 8 ${HEART}`} fill={CORAL} style={i(0.66)} />
            <path d={`M-33 6 ${HEART}`} fill={PINK} style={i(1.33)} />
          </g>
          <rect x={-44} y={11} width={24} height={16} rx={1.5} fill="#fff" stroke={LINE} />
          <path d="M-44 12 L-32 21 L-20 12" fill="none" stroke={LINE} />
          <path d={`M-32 23.5 ${HEART}`} fill={CORAL} stroke="none" transform="translate(-32 23.5) scale(1.2) translate(32 -23.5)" />
        </g>
      )
    case 'stpatricks':
      return (
        <g className="outfit__clover" strokeWidth={1} strokeLinecap="round">
          <path d="M-27 18 L-33 -1" stroke="#4f8a43" strokeWidth={1.6} fill="none" />
          <g fill="#5fa052" stroke={LINE}>
            <circle cx={-35.2} cy={-5.2} r={2.6} />
            <circle cx={-30.8} cy={-5.2} r={2.6} />
            <circle cx={-35.2} cy={-0.8} r={2.6} />
            <circle cx={-30.8} cy={-0.8} r={2.6} />
          </g>
          <path className="outfit__glint" d={star(-39, -9, 3.5)} fill={GOLD} stroke={LINE} strokeWidth={0.8} />
        </g>
      )
    case 'bookday':
      return (
        <g strokeWidth={1.5} strokeLinejoin="round" stroke={LINE}>
          <rect x={-48} y={21} width={22} height={6} rx={1} fill={CORAL} />
          <rect x={-46} y={15} width={19} height={6} rx={1} fill="#4f8a43" />
          <rect x={-47} y={9} width={18} height={6} rx={1} fill="#fff" />
          <path d="M-46 11 h16 M-46 13 h16" stroke={BLUE} strokeWidth={1} />
          <path className="outfit__glint" d={star(-46, 3, 3.5)} fill={GOLD} strokeWidth={0.8} />
        </g>
      )
    case 'halloween':
      return (
        <g strokeWidth={1.5} strokeLinejoin="round" stroke={LINE}>
          <path d="M-35 14.5 q0.5 -3 3 -4" fill="none" stroke="#4f8a43" strokeWidth={2.2} strokeLinecap="round" />
          <ellipse cx={-35} cy={20.5} rx={10} ry={6.5} fill={ORANGE} />
          <ellipse cx={-35} cy={20.5} rx={4} ry={6.5} fill="none" strokeWidth={1} />
          <g className="outfit__glow" fill={PALE} strokeWidth={0.8}>
            <path d="M-41 19.5 l2 -3 l2 3 Z M-33 19.5 l2 -3 l2 3 Z" />
            <path d="M-40 22 Q-35 26.5 -30 22 Q-35 24 -40 22 Z" />
          </g>
        </g>
      )
    case 'winterholidays':
      return (
        <g strokeWidth={1.5} strokeLinejoin="round" stroke={LINE}>
          <rect x={-42} y={15} width={18} height={12} rx={1} fill={CORAL} />
          <rect x={-43} y={12} width={20} height={4} rx={1} fill={CORAL} />
          <path d="M-33 12.5 V26.5" stroke={CREAM} strokeWidth={3} />
          <g className="outfit__giftbow" fill={CREAM} strokeWidth={1}>
            <ellipse cx={-36} cy={10} rx={3.4} ry={2} transform="rotate(20 -36 10)" />
            <ellipse cx={-30} cy={10} rx={3.4} ry={2} transform="rotate(-20 -30 10)" />
            <circle cx={-33} cy={11.2} r={1.5} />
          </g>
        </g>
      )
    default:
      return null
  }
}

/** A segment of his body, in art units, and its index (0 is the tail). */
export type Seg = { x: number; y: number; r: number; n: number }

/** Things worn on the body segments, so they ride along with each one. */
function SegPart({ id, seg }: Part) {
  if (id !== 'winterholidays' || !seg) return null
  const { x, y, r, n } = seg
  // A wire sagging across the top of the segment, with two bulbs hanging from it.
  const p0 = [x - 0.75 * r, y - 0.8 * r]
  const c = [x, y - 0.15 * r]
  const p2 = [x + 0.75 * r, y - 0.8 * r]
  const at = (t: number) => p0.map((v, k) => (1 - t) ** 2 * v + 2 * t * (1 - t) * c[k] + t * t * p2[k])
  return (
    <g strokeWidth={1}>
      <path d={`M${p0} Q${c} ${p2}`} fill="none" stroke={LINE} />
      {[0.3, 0.75].map((t, k) => {
        const [bx, by] = at(t)
        return (
          <g key={t}>
            <rect x={bx - 1} y={by - 0.5} width={2} height={1.6} fill={LINE} stroke="none" />
            <ellipse
              className="outfit__bulb"
              cx={bx}
              cy={by + 2.8}
              rx={2}
              ry={2.8}
              fill={[CORAL, YELLOW, BLUE, MINT, PINK][(n * 2 + k) % 5]}
              stroke={LINE}
              style={i(n * 2 + k)}
            />
          </g>
        )
      })}
    </g>
  )
}

/** One outfit, in a layer. `swap` is 'old' while it tumbles off, 'new' while it settles on. */
export function Outfit({
  id,
  layer,
  seg,
  swap,
}: {
  id: OutfitId
  layer: 'back' | 'wear' | 'held' | 'seg'
  seg?: Seg
  swap?: 'old' | 'new'
}) {
  const Part = layer === 'back' ? Back : layer === 'wear' ? Wear : layer === 'held' ? Held : SegPart
  return (
    <g className={`outfit outfit--${layer}${swap ? ` outfit--${swap}` : ''}`}>
      <Part id={id} seg={seg} />
    </g>
  )
}
