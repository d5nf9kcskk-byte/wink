import { describe, expect, it } from 'vitest'
import { holidayFor, outfitFor, seasonFor } from './outfit'

const day = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12)

describe('Blinky outfit calendar', () => {
  it('changes season on the 1st, flipped in the south', () => {
    expect(seasonFor(day(2026, 11, 30), false)).toBe('fall')
    expect(seasonFor(day(2026, 12, 1), false)).toBe('winter')
    expect(seasonFor(day(2027, 3, 1), false)).toBe('spring')
    expect(seasonFor(day(2027, 6, 1), false)).toBe('summer')
    expect(seasonFor(day(2026, 12, 1), true)).toBe('summer')
  })

  it('finds each holiday window', () => {
    expect(holidayFor(day(2026, 12, 31))).toBe('newyear')
    expect(holidayFor(day(2027, 1, 2))).toBe('newyear')
    expect(holidayFor(day(2027, 1, 3))).toBe(null)
    expect(holidayFor(day(2027, 2, 12))).toBe('valentines')
    expect(holidayFor(day(2027, 3, 17))).toBe('stpatricks')
    expect(holidayFor(day(2027, 4, 23))).toBe('bookday')
    expect(holidayFor(day(2026, 10, 24))).toBe('halloween')
    expect(holidayFor(day(2026, 12, 18))).toBe('winterholidays')
    expect(holidayFor(day(2026, 12, 27))).toBe(null)
  })

  it('wears Thanksgiving Monday to Sunday of its week', () => {
    // Thanksgiving 2026 is Thursday 26 November.
    expect(holidayFor(day(2026, 11, 22))).toBe(null)
    expect(holidayFor(day(2026, 11, 23))).toBe('thanksgiving')
    expect(holidayFor(day(2026, 11, 29))).toBe('thanksgiving')
    expect(holidayFor(day(2026, 11, 30))).toBe(null)
    // 2027: Thursday 25 November.
    expect(holidayFor(day(2027, 11, 22))).toBe('thanksgiving')
    expect(holidayFor(day(2027, 11, 21))).toBe(null)
  })

  it('wears the holiday, else the season', () => {
    expect(outfitFor(day(2026, 11, 26), false)).toBe('thanksgiving')
    expect(outfitFor(day(2026, 10, 31), false)).toBe('halloween')
    expect(outfitFor(day(2026, 10, 20), false)).toBe('fall')
  })
})
