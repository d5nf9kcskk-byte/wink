/** Blinky's seasonal and holiday outfits: which one he wears on a given day (docs/blinky-mascot-design.md). */

export type Season = 'winter' | 'spring' | 'summer' | 'fall'
export type Holiday = 'newyear' | 'valentines' | 'stpatricks' | 'bookday' | 'halloween' | 'thanksgiving' | 'winterholidays'
export type OutfitId = Season | Holiday

/** The outfits drawn so far. A holiday not drawn yet falls back to the season's outfit. */
export const DRAWN: ReadonlySet<OutfitId> = new Set<OutfitId>([
  'winter',
  'spring',
  'summer',
  'fall',
  'newyear',
  'valentines',
  'stpatricks',
  'bookday',
  'halloween',
  'thanksgiving',
  'winterholidays',
])

const NORTH: Season[] = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'fall', 'fall', 'fall', 'winter']
const FLIP: Record<Season, Season> = { winter: 'summer', spring: 'fall', summer: 'winter', fall: 'spring' }

/** Seasons change on the 1st of Dec, Mar, Jun and Sep; flipped south of the equator. */
export function seasonFor(date: Date, south: boolean): Season {
  const s = NORTH[date.getMonth()]
  return south ? FLIP[s] : s
}

/** Monday to Sunday of US Thanksgiving week (the fourth Thursday of November). */
function thanksgivingWeek(date: Date): boolean {
  if (date.getMonth() !== 10) return false
  const first = new Date(date.getFullYear(), 10, 1).getDay()
  const thursday = 1 + ((4 - first + 7) % 7) + 21
  return date.getDate() >= thursday - 3 && date.getDate() <= thursday + 3
}

export function holidayFor(date: Date): Holiday | null {
  const m = date.getMonth() + 1
  const d = date.getDate()
  const between = (mo: number, from: number, to: number) => m === mo && d >= from && d <= to
  if ((m === 12 && d === 31) || between(1, 1, 2)) return 'newyear'
  if (between(2, 12, 14)) return 'valentines'
  if (between(3, 15, 17)) return 'stpatricks'
  if (between(4, 23, 23)) return 'bookday'
  if (between(10, 24, 31)) return 'halloween'
  if (thanksgivingWeek(date)) return 'thanksgiving'
  if (between(12, 18, 26)) return 'winterholidays'
  return null
}

/** What Blinky wears today: the holiday if there is one and it's drawn, else the season. */
export function outfitFor(date: Date, south: boolean): OutfitId {
  const holiday = holidayFor(date)
  return holiday && DRAWN.has(holiday) ? holiday : seasonFor(date, south)
}

// ponytail: guessed from the time zone, no location permission; covers most southern-hemisphere zones.
const SOUTH = /^(Australia|Antarctica|Pacific\/(Auckland|Chatham|Fiji|Tongatapu|Apia|Noumea)|America\/(Argentina|Santiago|Sao_Paulo|Montevideo|Asuncion|La_Paz|Lima)|Africa\/(Johannesburg|Maputo|Harare|Lusaka|Windhoek|Gaborone|Maseru|Mbabane|Blantyre)|Indian\/(Mauritius|Reunion|Antananarivo))/

export function inSouth(): boolean {
  try {
    return SOUTH.test(Intl.DateTimeFormat().resolvedOptions().timeZone)
  } catch {
    return false
  }
}

const PREVIEW = 'wink.outfitPreview'

/** Today's outfit. In development, localStorage `wink.outfitPreview` picks one to preview. */
export function todaysOutfit(): OutfitId {
  if (import.meta.env.DEV) {
    try {
      const v = localStorage.getItem(PREVIEW) as OutfitId | null
      if (v && DRAWN.has(v)) return v
    } catch {
      /* no storage: use the calendar */
    }
  }
  return outfitFor(new Date(), inSouth())
}

/** Where the nubs go when the idle Blinky holds an outfit's prop (left nub, right nub). */
export const HELD_NUBS: Partial<Record<OutfitId, [[number, number], [number, number]]>> = {
  winter: [[-33, 21], [-17, 21]],
  spring: [[-28, 13], [-20, 22]],
  summer: [[-22, 17], [9, 26]],
  thanksgiving: [[-27, 22], [9, 26]],
  newyear: [[-27, 16], [9, 26]],
  valentines: [[-44, 20], [-20, 21]],
  stpatricks: [[-28, 14], [9, 26]],
  bookday: [[-30, 8], [9, 26]],
  halloween: [[-28, 13], [9, 26]],
  winterholidays: [[-43, 21], [-23, 21]],
}
