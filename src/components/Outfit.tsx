import type { CSSProperties } from 'react'
import type { OutfitId } from '../lib/outfit'
import './Outfit.css'

/**
 * Blinky's outfit pieces, drawn in his head-local art units (head center 0,0, radius 25, surface at y 27;
 * he faces left, so "in front of the chin" is negative x). Three layers:
 * - back: effects behind him (sun, falling leaves), only on the idle Blinky
 * - wear: what he wears (scarf, flower, leaf, bib), on every Blinky
 * - held: props in his nubs or on the shelf, only on the idle Blinky (elsewhere his nubs are busy)
 * Props stay within x ≥ -56: the spine strip and tab bar keep his middle 48px from their ends.
 */

const LINE = '#1f1d24'
const BLUE = '#8fc2e3'
const CREAM = '#f4ead8'
const CORAL = '#d9785f'

const i = (n: number) => ({ '--i': n }) as CSSProperties

function Back({ id }: { id: OutfitId }) {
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
        <g strokeWidth={1}>
          {[
            [32, '#e0894a'],
            [46, CORAL],
            [60, '#e9b44c'],
            [72, '#a8552f'],
          ].map(([x, c], n) => (
            <g key={x} className="outfit__falling" style={i(n)}>
              <path d={`M${x} -48 q4 -4 8 0 q-4 4 -8 0 Z`} fill={c as string} stroke={LINE} />
            </g>
          ))}
        </g>
      )
    default:
      return null
  }
}

function Wear({ id }: { id: OutfitId }) {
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
    default:
      return null
  }
}

function Held({ id }: { id: OutfitId }) {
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
    default:
      return null
  }
}

/** One outfit, in a layer. `swap` is 'old' while it tumbles off, 'new' while it settles on. */
export function Outfit({ id, layer, swap }: { id: OutfitId; layer: 'back' | 'wear' | 'held'; swap?: 'old' | 'new' }) {
  const Part = layer === 'back' ? Back : layer === 'wear' ? Wear : Held
  return (
    <g className={`outfit outfit--${layer}${swap ? ` outfit--${swap}` : ''}`}>
      <Part id={id} />
    </g>
  )
}
