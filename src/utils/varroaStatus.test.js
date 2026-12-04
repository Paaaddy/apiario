import { describe, it, expect } from 'vitest'
import {
  VARROA_MAIN_SEASON_THRESHOLD,
  VARROA_PRESEASON_THRESHOLD,
  varroaSeason,
  varroaThreshold,
  varroaLevel,
  latestVarroaMeasurement,
} from './varroaStatus'

describe('varroaThreshold', () => {
  it('uses the main-season threshold from May through October', () => {
    expect(varroaThreshold('2026-05-01')).toBe(VARROA_MAIN_SEASON_THRESHOLD)
    expect(varroaThreshold('2026-07-15')).toBe(3)
    expect(varroaThreshold('2026-10-31')).toBe(3)
  })

  it('uses the pre-season threshold from November through April', () => {
    expect(varroaThreshold('2026-11-01')).toBe(VARROA_PRESEASON_THRESHOLD)
    expect(varroaThreshold('2027-02-10')).toBe(1)
    expect(varroaThreshold('2027-04-30')).toBe(1)
  })

  it('returns null when the inspection date cannot be parsed', () => {
    expect(varroaThreshold(undefined)).toBeNull()
    expect(varroaThreshold('2026-02-30')).toBeNull()
    expect(varroaThreshold('not a date')).toBeNull()
  })
})

describe('varroaSeason', () => {
  it('names the season the threshold belongs to', () => {
    expect(varroaSeason('2026-06-01')).toBe('main')
    expect(varroaSeason('2026-01-20')).toBe('preseason')
    expect(varroaSeason('bogus')).toBeNull()
  })
})

describe('varroaLevel', () => {
  it('returns null when the mite count was not measured', () => {
    expect(varroaLevel(null, '2026-06-01')).toBeNull()
    expect(varroaLevel(undefined, '2026-06-01')).toBeNull()
    expect(varroaLevel('', '2026-06-01')).toBeNull()
    expect(varroaLevel(Number.NaN, '2026-06-01')).toBeNull()
  })

  it('returns null when the date is unusable, because no season applies', () => {
    expect(varroaLevel(5, '2026-13-01')).toBeNull()
  })

  it('is high at or above the main-season threshold of 3', () => {
    expect(varroaLevel(3, '2026-06-01')).toBe('high')
    expect(varroaLevel(7.5, '2026-06-01')).toBe('high')
  })

  it('is watch from half the main-season threshold up to just below it', () => {
    expect(varroaLevel(1.5, '2026-06-01')).toBe('watch')
    expect(varroaLevel(2.9, '2026-06-01')).toBe('watch')
  })

  it('is ok below half the main-season threshold', () => {
    expect(varroaLevel(1.4, '2026-06-01')).toBe('ok')
    expect(varroaLevel(0, '2026-06-01')).toBe('ok')
  })

  it('judges the same value against the stricter pre-season threshold of 1', () => {
    expect(varroaLevel(1, '2027-02-10')).toBe('high')
    expect(varroaLevel(0.5, '2027-02-10')).toBe('watch')
    expect(varroaLevel(0.4, '2027-02-10')).toBe('ok')
  })

  it('accepts numeric strings as stored or drafted values', () => {
    expect(varroaLevel('3', '2026-06-01')).toBe('high')
  })

  it('switches threshold on the season boundary, not one day early', () => {
    expect(varroaLevel(2, '2026-04-30')).toBe('high')
    expect(varroaLevel(2, '2026-05-01')).toBe('watch')
    expect(varroaLevel(2, '2026-10-31')).toBe('watch')
    expect(varroaLevel(2, '2026-11-01')).toBe('high')
  })
})

describe('latestVarroaMeasurement', () => {
  it('returns the newest dated inspection that recorded a mite count', () => {
    const history = [
      { id: 'newest-no-count', date: '2026-06-10', varroa: null },
      { id: 'measured', date: '2026-06-01', varroa: 2.5 },
      { id: 'older', date: '2026-05-01', varroa: 0.5 },
    ]
    expect(latestVarroaMeasurement(history)).toBe(history[1])
  })

  it('ignores undated inspections and returns null when nothing was measured', () => {
    expect(latestVarroaMeasurement([{ id: 'x', date: 'bad', varroa: 4 }])).toBeNull()
    expect(latestVarroaMeasurement([{ id: 'y', date: '2026-06-01', varroa: null }])).toBeNull()
    expect(latestVarroaMeasurement([])).toBeNull()
  })
})
