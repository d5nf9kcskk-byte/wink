/** Where the tab bar's Blinky is standing, so a sheet that slides up can pick him up from the same spot. */
export type NavSpot = { left: number; width: number; center: number; mode: 'crawl' | 'ride' }
/** Which way he faces: -1 left (as drawn), 1 right. */
export type Facing = 1 | -1

let spot: NavSpot | null = null

export function setNavSpot(next: NavSpot | null) {
  spot = next
}

/** The tab bar Blinky's spot, if he is out on a phone's tab bar right now (not on Home's spines, not on the rail). */
export function navSpot(): (NavSpot & { facing: Facing }) | null {
  if (!spot || typeof matchMedia !== 'function' || !matchMedia('(max-width: 719px)').matches) return null
  const svg = document.querySelector('.app-nav__perch:not(.app-nav__perch--away) svg')
  if (!svg) return null
  // The art is mirrored when he faces right.
  return { ...spot, facing: svg.querySelector(':scope > g[transform]') ? 1 : -1 }
}
