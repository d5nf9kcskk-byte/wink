import { useSyncExternalStore } from 'react'
import type { MotionPref } from './types'

const KEY = 'wink.motion'
const reduceQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null
const listeners = new Set<() => void>()

function stored(): MotionPref | null {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'full' || v === 'reduced' || v === 'off' ? v : null
  } catch {
    return null
  }
}

/** The effective setting: the reader's choice, else Reduced when the OS asks for less motion, else Full. */
export function getMotionPref(): MotionPref {
  return stored() ?? (reduceQuery?.matches ? 'reduced' : 'full')
}

function apply() {
  document.documentElement.dataset.motion = getMotionPref()
  listeners.forEach((l) => l())
}

export function setMotionPref(pref: MotionPref) {
  try {
    localStorage.setItem(KEY, pref)
  } catch {
    /* private mode: the choice lasts this visit only */
  }
  apply()
}

export function initMotion() {
  apply()
  reduceQuery?.addEventListener('change', apply)
}

export function useMotionPref(): MotionPref {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    getMotionPref,
    () => 'full' as const,
  )
}

export const EASE_OUT = [0.16, 1, 0.3, 1] as const

/** Seconds for a Motion transition at the current setting. Reduced keeps a short fade; Off is instant. */
export function dur(pref: MotionPref, fullSeconds: number): number {
  if (pref === 'off') return 0
  if (pref === 'reduced') return Math.min(fullSeconds, 0.2)
  return fullSeconds
}

/** Blinky's rides ease in and out on a sine; this is the same curve for CSS that moves in step with one. */
export const RIDE_EASE = 'cubic-bezier(0.37, 0, 0.63, 1)'

/** How long a Blinky ride over `px` takes: 0.55s across a tab, up to 0.85s across the bar. */
export const rideMs = (px: number) => Math.round(Math.min(850, 550 + px))
