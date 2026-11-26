import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { RIDE_EASE, rideMs } from '../lib/motion'
import { setNavSpot, type Facing, type NavSpot } from '../lib/perch'
import { Blinky } from './Blinky'
import './NavBlinky.css'

type Spot = { left: number; width: number; center: number; mode: 'crawl' | 'ride'; ms: number }

/**
 * The tab bar's active-tab line, and Blinky on the bar's top edge above the active tab. Each tab switch
 * picks a style at random: Blinky inchworms over while the line jumps, or rides the line as it glides.
 * On Home, Blinky lives on the spine strip, so here he steps out of view once he has arrived.
 */
export function NavBlinky({ list, tab, home }: { list: RefObject<HTMLUListElement | null>; tab: string; home: boolean }) {
  const [spot, setSpot] = useState<Spot | null>(null)
  // The tab Blinky last came to rest at.
  const [restedAt, setRestedAt] = useState<string | null>(null)
  const last = useRef<number | null>(null)

  useLayoutEffect(() => {
    const ul = list.current
    if (!ul) return
    let switched = true
    const measure = () => {
      const li = ul.querySelector('[aria-current="page"]')?.parentElement
      const bar = ul.parentElement?.clientWidth
      if (!li || !bar) return
      // Inset at either end so the whole body, antennae included, stays on screen.
      const center = Math.min(bar - 34, Math.max(34, li.offsetLeft + li.offsetWidth / 2))
      const from = last.current
      if (from === center) return
      last.current = center
      const mode = switched && from !== null && Math.random() < 0.5 ? 'ride' : 'crawl'
      setSpot({ left: li.offsetLeft, width: li.offsetWidth, center, mode, ms: from === null ? 0 : rideMs(Math.abs(center - from)) })
      switched = false
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(ul)
    return () => ro.disconnect()
  }, [list, tab])

  useEffect(() => {
    setNavSpot(spot)
    return () => setNavSpot(null)
  }, [spot])

  const ride = spot?.mode === 'ride'
  return (
    <>
      {spot && (
        <span className={`app-nav__track app-nav__track--${spot.mode}`} aria-hidden="true">
        <span
          className="app-nav__line"
          aria-hidden="true"
          style={{
            width: spot.width,
            transform: `translateX(${spot.left}px)`,
            transition: ride ? `transform ${spot.ms}ms ${RIDE_EASE}, width ${spot.ms}ms ${RIDE_EASE}` : 'none',
          }}
        />
        </span>
      )}
      <div className={`app-nav__perch${home && restedAt === tab ? ' app-nav__perch--away' : ''}`} aria-hidden="true">
        <Blinky center={spot?.center ?? null} mode={spot?.mode} onSettle={() => setRestedAt(tab)} />
      </div>
    </>
  )
}

/**
 * Blinky on a sheet's top edge. The sheet picks him up where he stood on the tab bar and carries him up.
 * If he came by the tab line, the line lifts with him and slides to the middle to become the sheet's
 * grab handle, then goes back the way it came as the sheet closes.
 */
export function SheetBlinky({ spot, open }: { spot: NavSpot & { facing: Facing }; open: boolean }) {
  const [center, setCenter] = useState(spot.center)
  const ride = spot.mode === 'ride'
  const perch = useRef<HTMLDivElement>(null)

  // While the sheet slides, Blinky never sinks below the tab bar's top edge: he waits there to be scooped
  // up as the sheet passes, and steps off onto it as the sheet goes back down.
  useEffect(() => {
    const el = perch.current
    const bar = document.querySelector('.app-nav')
    if (!el || !bar) return
    const until = performance.now() + 750
    let f = 0
    const tick = () => {
      const edge = el.parentElement?.getBoundingClientRect().top ?? 0
      const top = bar.getBoundingClientRect().top
      el.style.transform = edge > top ? `translateY(${top - edge}px)` : ''
      if (performance.now() < until) f = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(f)
  }, [open])
  useEffect(() => {
    if (!ride) return
    // A frame after mounting, so Blinky first stands exactly where he was, then rides to the middle.
    const f = requestAnimationFrame(() => setCenter(open ? innerWidth / 2 : spot.center))
    return () => cancelAnimationFrame(f)
  }, [ride, open, spot.center])
  return (
    <div ref={perch} className="sheet__perch" aria-hidden="true">
      {ride && (
        <span
          className={`sheet__handle${center === spot.center ? '' : ' sheet__handle--set'}`}
          style={{ '--from-x': `${spot.left}px`, '--from-w': `${spot.width}px` } as CSSProperties}
        />
      )}
      {/* In time with the sheet's slide (--dur-3), less the lag, so he lands before the sheet is gone. */}
      <Blinky center={center} mode="ride" face={spot.facing} rideFor={440} />
    </div>
  )
}
