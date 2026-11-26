import { useLayoutEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { Blinky } from './Blinky'
import { genreVars } from '../lib/genres'
import type { ShelfItem } from '../lib/types'
import './SpineStrip.css'

// A spine letters the whole title; only an extreme one is cut, and only at a word.
const spineTitle = (t: string) => (t.length <= 40 ? t : `${t.slice(0, 41).replace(/\s+\S*$/, '')}…`)

type SpineStripProps = {
  books: ShelfItem[]
  heroId: string | null
  onPick: (id: string) => void
  onAdd: () => void
}

/** Middle of the chosen spine, px from the strip's left edge, kept current as spines resize. */
function useHeroCenter(heroId: string | null) {
  const list = useRef<HTMLUListElement>(null)
  const [center, setCenter] = useState<number | null>(null)
  useLayoutEffect(() => {
    const ul = list.current
    if (!ul) return
    const measure = () => {
      const li = (ul.querySelector('[aria-pressed="true"]') ?? ul.querySelector('.spine-strip__spine'))?.parentElement
      // No closer to the strip's start than his antennae and held outfit props reach, or the strip's edge clips them.
      if (li) setCenter(Math.max(48, li.offsetLeft + li.offsetWidth / 2))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ul.querySelectorAll('li').forEach((li) => ro.observe(li))
    return () => ro.disconnect()
  }, [heroId])
  return [list, center] as const
}

export function SpineStrip({ books, heroId, onPick, onAdd }: SpineStripProps) {
  const [list, center] = useHeroCenter(heroId)
  return (
    <ul ref={list} className="spine-strip" aria-label="Books you're reading">
      <li className="spine-strip__blinky" aria-hidden="true">
        <Blinky center={center} />
      </li>
      {books.map((b, i) => (
        <li key={b.id}>
          <button
            type="button"
            className="spine-strip__spine"
            style={genreVars(b.genre)}
            aria-pressed={b.id === heroId}
            aria-label={b.title}
            title={b.title}
            onClick={() => onPick(b.id)}
          >
            <span className="spine-strip__title">{spineTitle(b.title)}</span>
            <span className="spine-strip__no" aria-hidden="true">
              {i + 1}
            </span>
          </button>
        </li>
      ))}
      <li>
        <button
          type="button"
          className="spine-strip__spine spine-strip__spine--add"
          aria-label="Add a book"
          onClick={onAdd}
        >
          <Plus size={20} strokeWidth={2.25} aria-hidden="true" />
          <span className="spine-strip__title">Add</span>
        </button>
      </li>
    </ul>
  )
}
