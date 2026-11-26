import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { animate, AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { Band } from './Band'
import { Sheet } from './Sheet'
import { useWink } from '../data/store'
import { GENRES, genreVars } from '../lib/genres'
import { localDay, weekRecap } from '../lib/progress'
import { dur, EASE_OUT, useMotionPref } from '../lib/motion'
import type { Profile } from '../lib/types'
import './Recap.css'

const plural = (n: number, word: string) => `${n.toLocaleString()} ${word}${n === 1 ? '' : 's'}`
const dayName = (day: string) => new Date(`${day}T12:00`).toLocaleDateString(undefined, { weekday: 'long' })
const shortDate = (day: string) => new Date(`${day}T12:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

type RecapProps = { profile: Profile; open: boolean; onClose: () => void }

/** One profile's Monday-to-Sunday recap, full screen. Reads that profile's data directly, so a parent never has to switch into a child profile. */
export function Recap(props: RecapProps) {
  return <AnimatePresence>{props.open && <RecapScreen {...props} />}</AnimatePresence>
}

/** Counts up from 0 once the screen has risen. Shows the final number at once with Motion Reduced or Off. */
function CountUp({ to, delay }: { to: number; delay: number }) {
  const pref = useMotionPref()
  const [n, setN] = useState(pref === 'full' ? 0 : to)
  useEffect(() => {
    if (pref !== 'full') return setN(to)
    const c = animate(0, to, { duration: 1.1, delay, ease: EASE_OUT, onUpdate: (v) => setN(Math.round(v)) })
    return () => c.stop()
  }, [to, delay, pref])
  return (
    <>
      <span aria-hidden="true">{n.toLocaleString()}</span>
      <span className="visually-hidden">{to.toLocaleString()}</span>
    </>
  )
}

function RecapScreen({ profile, onClose }: RecapProps) {
  const { allBooks, allSessions, activeProfile } = useWink()
  const pref = useMotionPref()
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  // Captured at first render, before showModal moves focus inside.
  const [back] = useState(() => document.activeElement as HTMLElement | null)
  const own = activeProfile?.id === profile.id
  const r = weekRecap(
    allSessions.filter((s) => s.profileId === profile.id),
    allBooks.filter((b) => b.profileId === profile.id),
    new Date(),
  )
  const quiet = r.minutes === 0 && r.pages === 0 && r.finished.length === 0
  const genre = r.topGenre ?? 'unclassified'

  // Native <dialog> gives focus trapping and Esc; it stays open through the exit animation and leaves with the element.
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
    // Removed rather than closed, so hand focus back to whatever opened it.
    return () => back?.focus()
  }, [back])

  const rise = { duration: dur(pref, 0.7), ease: EASE_OUT }
  const item = (i: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0, transition: { duration: dur(pref, 0.5), delay: pref === 'full' ? 0.45 + i * 0.07 : 0, ease: EASE_OUT } },
  })
  const big: [string, number][] = [
    ['Minutes read', r.minutes],
    ['Pages read', r.pages],
    ['Books finished', r.finished.length],
  ]
  const facts = [
    `Read on ${plural(r.daysRead, 'day')} out of 7`,
    plural(r.sessions, 'reading session'),
    r.longestSession > 0 && `Longest session: ${plural(r.longestSession, 'minute')}`,
    r.bestDay && `Best day: ${dayName(r.bestDay.day)}, ${plural(r.bestDay.minutes, 'minute')}`,
    r.topBook && `Most read: ${r.topBook.book.title}`,
    r.topGenre && r.topGenre !== 'unclassified' && `Favorite genre: ${GENRES[r.topGenre].label}`,
    r.streak > 0 && `Current streak: ${plural(r.streak, 'day')}`,
  ].filter((f): f is string => Boolean(f))

  return (
    <motion.dialog
      ref={ref}
      className="recap"
      style={genreVars(genre) as CSSProperties}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      initial={{ y: '100%', borderRadius: 48 }}
      animate={{ y: 0, borderRadius: 0, transition: rise }}
      exit={{ y: '100%', borderRadius: 48, transition: { duration: dur(pref, 0.45), ease: [0.7, 0, 0.84, 0] } }}
    >
      <header className="recap__head">
        <motion.div {...item(0)}>
          <p className="recap__range caps">
            {shortDate(r.from)} – {shortDate(r.to)}
          </p>
          <h2 id={titleId} className="recap__heading">
            {own ? 'Your week in books' : `${profile.displayName}'s week in books`}
          </h2>
        </motion.div>
        <button type="button" className="recap__close" onClick={onClose} aria-label="Close recap">
          <X size={26} strokeWidth={2.25} aria-hidden="true" />
        </button>
      </header>

      <div className="recap__body on-paper">
        {quiet ? (
          <motion.p className="recap__quiet" {...item(1)}>
            No reading logged this week yet.
          </motion.p>
        ) : (
          <>
            <dl className="recap__big">
              {big.map(([label, n], i) => (
                <motion.div key={label} {...item(1 + i)}>
                  <dt>{label}</dt>
                  <dd>
                    <CountUp to={n} delay={0.6 + i * 0.12} />
                  </dd>
                </motion.div>
              ))}
            </dl>
            {r.finished.length > 0 && (
              <ul className="recap__finished">
                {r.finished.map((b, i) => (
                  <motion.li key={b.id} {...item(4 + i)}>
                    <span className="recap__title">{b.title}</span>
                    {b.authors[0] && <span className="recap__by"> by {b.authors[0]}</span>}
                  </motion.li>
                ))}
              </ul>
            )}
            <ul className="recap__facts">
              {facts.map((f, i) => (
                <motion.li key={f} {...item(4 + r.finished.length + i)}>
                  {f}
                </motion.li>
              ))}
            </ul>
          </>
        )}
        <Band className="recap__done" genre={genre} onClick={onClose}>
          Done
        </Band>
      </div>
    </motion.dialog>
  )
}

const seenKey = (pid: string) => `wink.recap-seen.${pid}`

function readSeen(pid: string) {
  try {
    return localStorage.getItem(seenKey(pid))
  } catch {
    return null
  }
}

/** On Sundays, the first time the app opens, ask once whether to see the week's recap. */
export function SundayRecapPrompt({ profile }: { profile: Profile }) {
  const today = localDay(new Date())
  const sunday = new Date().getDay() === 0
  const [stage, setStage] = useState<'ask' | 'show' | 'done'>(() => (sunday && readSeen(profile.id) !== today ? 'ask' : 'done'))
  // ponytail: "seen" lives on this device only, so a second device asks again; sync it if that annoys anyone.
  const markSeen = () => {
    try {
      localStorage.setItem(seenKey(profile.id), today)
    } catch {
      /* private mode: it just asks again next open */
    }
  }

  return (
    <>
      <Sheet
        open={stage === 'ask'}
        onClose={() => {
          markSeen()
          setStage('done')
        }}
        title="Your weekly recap is ready"
      >
        <p className="recap__ask">It's Sunday! Want to see how your reading went this week?</p>
        <div className="recap__choices">
          <Band
            onClick={() => {
              markSeen()
              setStage('show')
            }}
          >
            Show my recap
          </Band>
          <button
            type="button"
            className="recap__later"
            onClick={() => {
              markSeen()
              setStage('done')
            }}
          >
            Not now
          </button>
        </div>
      </Sheet>
      <Recap profile={profile} open={stage === 'show'} onClose={() => setStage('done')} />
    </>
  )
}
