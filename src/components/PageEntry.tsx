import { useEffect, useId, useRef, useState, type FocusEvent, type ReactNode, type Ref } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Band } from './Band'
import { Blinky, BlinkyHug } from './Blinky'
import { Sheet } from './Sheet'
import { useMotionPref } from '../lib/motion'
import type { ShelfItem } from '../lib/types'
import './PageEntry.css'

export type Hm = { h: string; m: string }

const toInt = (s: string) => (/^\d+$/.test(s.trim()) ? Number(s) : null)
const toMinutes = ({ h, m }: Hm) =>
  (h.trim() || m.trim()) && /^\d*$/.test(h.trim()) && /^\d*$/.test(m.trim()) ? Number(h || 0) * 60 + Number(m || 0) : null
const toHm = (min: number): Hm => ({ h: String(Math.floor(min / 60)), m: String(min % 60) })
const hmText = (min: number) => `${Math.floor(min / 60)} h ${min % 60} min`
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
const selectAll = (e: FocusEvent<HTMLInputElement>) => e.currentTarget.select()

/** Hours + minutes fields under one legend. Values stay raw strings so partly typed input survives. */
export function DurationInput({
  legend,
  value,
  onChange,
  ref,
  describedBy,
  invalid,
  big,
}: {
  legend: ReactNode
  value: Hm
  onChange: (v: Hm) => void
  ref?: Ref<HTMLInputElement>
  describedBy?: string
  invalid?: boolean
  big?: boolean
}) {
  const field = {
    type: 'text',
    inputMode: 'numeric',
    autoComplete: 'off',
    className: 'durationinput__input',
    onFocus: selectAll,
    'aria-describedby': describedBy,
    'aria-invalid': invalid || undefined,
  } as const
  return (
    <fieldset className={`durationinput ${big ? 'durationinput--big' : ''}`}>
      <legend className="durationinput__legend">{legend}</legend>
      <div className="durationinput__row">
        <label className="durationinput__part">
          <input ref={ref} {...field} value={value.h} onChange={(e) => onChange({ ...value, h: e.target.value })} />
          hours
        </label>
        <label className="durationinput__part">
          <input {...field} value={value.m} onChange={(e) => onChange({ ...value, m: e.target.value })} />
          minutes
        </label>
      </div>
    </fieldset>
  )
}

type PageEntryProps = {
  open: boolean
  onClose: () => void
  book: ShelfItem
  start: number
  /** Saves the session at this position. A rejection is shown as an inline error. */
  onSave: (endPosition: number) => Promise<void>
  onFinished: () => void
}

/** Asks where the reader stopped. Pure UI: the caller does the saving. */
export function PageEntry({ open, onClose, book, start, onSave, onFinished }: PageEntryProps) {
  const audio = book.format === 'audiobook'
  const [page, setPage] = useState(String(start))
  const [time, setTime] = useState(() => toHm(start))
  const [error, setError] = useState<string | null>(null)
  const [stepped, setStepped] = useState('')
  const [wasOpen, setWasOpen] = useState(open)
  const busy = useRef(false)
  const pref = useMotionPref()
  // At Full, Blinky's squeeze presses Save, then a happy ripple while the pages read count up; only then does it save.
  const [phase, setPhase] = useState<'idle' | 'press' | 'saved'>('idle')
  const [gained, setGained] = useState(0)
  const [nods, setNods] = useState(0)
  // At Full, Blinky inchworms in from the sheet's right edge along the Save button, then drapes over it.
  const saveRef = useRef<HTMLDivElement>(null)
  const [walk, setWalk] = useState<{ from: number; to: number; at: number } | null>(null)
  const [arrived, setArrived] = useState(false)
  // An effect, not a layout effect: the button only has a width once <Sheet> has opened the dialog.
  useEffect(() => {
    const w = saveRef.current?.offsetWidth
    if (!open || !w || pref !== 'full') return
    // BlinkyHug's body middle sits 59.5px in from the button's right end (right: 32px, a 57.5px drawing).
    const to = w - 59.5
    setWalk({ from: w + 30, to, at: w + 30 })
    const f = requestAnimationFrame(() => setWalk((s) => s && { ...s, at: to }))
    return () => cancelAnimationFrame(f)
  }, [open, pref])
  const live = useRef(open)
  useEffect(() => {
    live.current = open
  }, [open])
  const inputRef = useRef<HTMLInputElement>(null)
  const id = useId()

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setPage(String(start))
      setTime(toHm(start))
      setError(null)
      setStepped('')
      setPhase('idle')
      setNods(0)
      setArrived(false)
      setWalk(null)
    }
  }

  // Runs after <Sheet> has called showModal, so the field is focusable.
  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  function step(delta: number) {
    const next = Math.min(book.length, Math.max(0, (toInt(page) ?? start) + delta))
    setPage(String(next))
    setNods((n) => n + 1)
    setStepped(`Page ${next}`)
    setError(null)
  }

  async function save() {
    if (busy.current) return
    const v = audio ? toMinutes(time) : toInt(page)
    const problem =
      v === null
        ? audio
          ? 'Enter the hours and minutes using numbers only.'
          : 'Enter the page you’re on using numbers only.'
        : v > book.length
          ? audio
            ? `This audiobook is ${hmText(book.length)} long. Enter a time up to that.`
            : `This book has ${book.length} pages. Enter a page from 0 to ${book.length}.`
          : null
    if (problem || v === null) {
      setError(problem)
      inputRef.current?.focus()
      return
    }
    busy.current = true
    if (pref === 'full') {
      setPhase('press')
      await wait(380)
      setPhase('saved')
      const to = audio ? 0 : Math.max(0, v - start)
      const t0 = performance.now()
      const count = () => {
        const k = Math.min(1, (performance.now() - t0) / 900)
        setGained(Math.round(to * (1 - (1 - k) ** 3)))
        if (k < 1) requestAnimationFrame(count)
      }
      count()
      await wait(1500)
      // Closed mid-celebration: nothing is saved.
      if (!live.current) {
        busy.current = false
        setPhase('idle')
        return
      }
    }
    try {
      await onSave(v)
    } catch {
      busy.current = false
      setPhase('idle')
      setError('We couldn’t save this session. Please try again.')
    }
  }

  const describedBy = `${id}-hint${error ? ` ${id}-error` : ''}`

  return (
    <Sheet open={open} onClose={onClose} title="Save this session" genre={book.genre}>
      <form
        className="pageentry"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void save()
        }}
      >
        {audio ? (
          <div>
            <DurationInput
              big
              ref={inputRef}
              legend="Where are you in the audiobook?"
              value={time}
              onChange={(v) => {
                setTime(v)
                setError(null)
              }}
              describedBy={describedBy}
              invalid={!!error}
            />
            <p id={`${id}-hint`} className="pageentry__hint">
              of {hmText(book.length)}
            </p>
          </div>
        ) : (
          <div>
            <label htmlFor={id} className="pageentry__label">
              What page are you on?
            </label>
            <div className="pageentry__row">
              <input
                ref={inputRef}
                id={id}
                className="pageentry__input"
                type="number"
                inputMode="numeric"
                min={0}
                max={book.length}
                value={page}
                onChange={(e) => {
                  setPage(e.target.value)
                  setNods((n) => n + 1)
                  setError(null)
                }}
                onFocus={selectAll}
                aria-describedby={describedBy}
                aria-invalid={!!error || undefined}
              />
              <span id={`${id}-hint`} className="pageentry__hint">
                of {book.length}
              </span>
              <span className="pageentry__steps">
                <button type="button" className="pageentry__step" aria-label="One page back" onClick={() => step(-1)}>
                  <Minus size={22} strokeWidth={2.25} aria-hidden="true" />
                </button>
                <button type="button" className="pageentry__step" aria-label="One page forward" onClick={() => step(1)}>
                  <Plus size={22} strokeWidth={2.25} aria-hidden="true" />
                </button>
              </span>
            </div>
            {/* Focus stays on the stepper, so the new page is spoken from here. */}
            <p className="visually-hidden" aria-live="polite">
              {stepped}
            </p>
          </div>
        )}
        {error && (
          <p id={`${id}-error`} className="pageentry__error" role="alert">
            {error}
          </p>
        )}
        <div className="pageentry__actions">
          <div ref={saveRef} className="pageentry__save">
            <Band type="submit" genre={book.genre} className={`pageentry__save-band pageentry__save-band--${phase}`}>
              {phase === 'saved'
                ? gained > 0
                  ? `Saved · ${gained} ${gained === 1 ? 'page' : 'pages'}`
                  : 'Saved'
                : 'Save session'}
            </Band>
            {pref === 'full' && !arrived && phase === 'idle' ? (
              walk && (
                <div className="pageentry__perch" aria-hidden="true">
                  <Blinky center={walk.at} onSettle={() => walk.at === walk.to && setArrived(true)} />
                </div>
              )
            ) : (
              <BlinkyHug nods={nods} phase={phase} />
            )}
          </div>
          <button type="button" className="pageentry__alt" onClick={onFinished}>
            I finished the book
          </button>
        </div>
      </form>
    </Sheet>
  )
}
