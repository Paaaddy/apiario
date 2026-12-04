import { execFileSync } from 'node:child_process'
import { describe, it, expect } from 'vitest'
import { buildYearReview, reviewYears } from './yearReview'

const colonies = [
  { id: 'c1', name: 'Linde', notes: '', createdAt: '2025-04-01' },
  { id: 'c2', name: 'Kirsche', notes: '', createdAt: '2025-04-01' },
]

function inspection(overrides) {
  return {
    schemaVersion: 1,
    id: `i-${Math.random()}`,
    colonyId: 'c1',
    date: '2026-05-01',
    queenStatus: null,
    varroa: null,
    treatment: null,
    harvest: null,
    ...overrides,
  }
}

describe('buildYearReview', () => {
  it('reports an empty year without data', () => {
    const review = buildYearReview({ year: 2026, colonies, inspections: [], log: [] })
    expect(review.hasData).toBe(false)
    expect(review.harvest).toEqual({ totalKg: 0, perColony: [], top: null })
    expect(review.inspections.count).toBe(0)
    expect(review.inspections.byMonth).toEqual(Array(12).fill(0))
    expect(review.inspections.busiestMonth).toBeNull()
    expect(review.inspections.firstDate).toBeNull()
    expect(review.inspections.lastDate).toBeNull()
    expect(review.varroa).toBeNull()
    expect(review.treatments.count).toBe(0)
    expect(review.queenSightings).toBe(0)
    expect(review.tasksCompleted).toBe(0)
    expect(review.customEntries).toBe(0)
  })

  it('summarises harvest, inspections, varroa and log entries across colonies', () => {
    const inspections = [
      inspection({ id: 'a', colonyId: 'c1', date: '2026-04-10', harvest: 0, varroa: 2, queenStatus: 'seen' }),
      inspection({ id: 'b', colonyId: 'c1', date: '2026-06-02', harvest: 12.5, varroa: 6, treatment: 'varroa' }),
      inspection({ id: 'c', colonyId: 'c2', date: '2026-06-20', harvest: 7, varroa: 4, treatment: 'none', queenStatus: 'eggs' }),
      inspection({ id: 'd', colonyId: 'c2', date: '2026-06-28', treatment: 'feeding', queenStatus: 'seen' }),
      inspection({ id: 'e', colonyId: 'c2', date: '2026-08-15', harvest: 3 }),
    ]
    const log = [
      { id: 't1', type: 'task', taskId: 'x', taskName: { de: 'x', en: 'x' }, completedAt: new Date(2026, 3, 3, 10).toISOString() },
      { id: 't2', type: 'task', taskId: 'y', taskName: { de: 'y', en: 'y' }, completedAt: new Date(2025, 11, 30, 10).toISOString() },
      { id: 'k1', type: 'custom', text: 'Schwarm', date: '2026-05-20' },
      { id: 'k2', type: 'custom', text: 'alt', date: '2025-05-20' },
    ]
    const review = buildYearReview({ year: 2026, colonies, inspections, log })

    expect(review.hasData).toBe(true)
    expect(review.harvest.totalKg).toBeCloseTo(22.5)
    expect(review.harvest.perColony).toEqual([
      { colonyId: 'c1', name: 'Linde', removed: false, kg: 12.5 },
      { colonyId: 'c2', name: 'Kirsche', removed: false, kg: 10 },
    ])
    expect(review.harvest.top).toEqual({ colonyId: 'c1', name: 'Linde', removed: false, kg: 12.5 })

    expect(review.inspections.count).toBe(5)
    expect(review.inspections.coloniesInspected).toBe(2)
    expect(review.inspections.byMonth[3]).toBe(1)
    expect(review.inspections.byMonth[5]).toBe(3)
    expect(review.inspections.byMonth[7]).toBe(1)
    expect(review.inspections.busiestMonth).toBe(6)
    expect(review.inspections.firstDate).toBe('2026-04-10')
    expect(review.inspections.lastDate).toBe('2026-08-15')

    expect(review.treatments.count).toBe(2)
    expect(review.varroa).toEqual({ average: 4, peak: 6 })
    expect(review.queenSightings).toBe(2)
    expect(review.tasksCompleted).toBe(1)
    expect(review.customEntries).toBe(1)
  })

  it('breaks a busiest-month tie with the earlier month', () => {
    const inspections = [
      inspection({ date: '2026-03-01' }),
      inspection({ date: '2026-09-01' }),
    ]
    const review = buildYearReview({ year: 2026, colonies, inspections, log: [] })
    expect(review.inspections.busiestMonth).toBe(3)
  })

  it('keeps inspections of a deleted colony in the totals and marks them as removed', () => {
    const inspections = [
      inspection({ colonyId: 'c1', date: '2026-05-01', harvest: 4 }),
      inspection({ colonyId: 'gone', date: '2026-07-01', harvest: 9, varroa: 8 }),
    ]
    const review = buildYearReview({ year: 2026, colonies, inspections, log: [] })
    expect(review.harvest.totalKg).toBe(13)
    expect(review.harvest.top).toEqual({ colonyId: 'gone', name: null, removed: true, kg: 9 })
    expect(review.harvest.perColony).toContainEqual({ colonyId: 'gone', name: null, removed: true, kg: 9 })
    expect(review.inspections.coloniesInspected).toBe(2)
    expect(review.varroa).toEqual({ average: 8, peak: 8 })
  })

  it('leaves out other years, invalid dates and timestamps it cannot read', () => {
    const inspections = [
      inspection({ date: '2025-12-31', harvest: 50 }),
      inspection({ date: '2026-02-30', harvest: 50 }),
      inspection({ date: '2026-05-01', harvest: 1 }),
    ]
    const log = [
      { id: 'bad', type: 'task', taskId: 'z', completedAt: 'not a date' },
      { id: 'legacy', type: 'custom', text: 'x', date: '2026-13-01' },
    ]
    const review = buildYearReview({ year: 2026, colonies, inspections, log })
    expect(review.inspections.count).toBe(1)
    expect(review.harvest.totalKg).toBe(1)
    expect(review.tasksCompleted).toBe(0)
    expect(review.customEntries).toBe(0)
  })
})

describe('reviewYears', () => {
  it('lists every year with data, newest first, without duplicates', () => {
    const years = reviewYears({
      inspections: [
        inspection({ date: '2024-06-01' }),
        inspection({ date: '2026-03-01' }),
        inspection({ date: '2026-07-01' }),
        inspection({ date: 'garbage' }),
      ],
      log: [
        { id: 't', type: 'task', taskId: 'a', completedAt: new Date(2025, 4, 4).toISOString() },
        { id: 'k', type: 'custom', text: 'x', date: '2023-01-01' },
      ],
    })
    expect(years).toEqual([2026, 2025, 2024, 2023])
  })

  it('returns an empty list when nothing has been recorded', () => {
    expect(reviewYears({ inspections: [], log: [] })).toEqual([])
  })
})

describe('year boundaries', () => {
  it('counts a local new-year timestamp in the year it falls in on this host', () => {
    const lastMoment = new Date(2026, 11, 31, 23, 30).toISOString()
    const firstMoment = new Date(2027, 0, 1, 0, 30).toISOString()
    const log = [
      { id: 'a', type: 'task', taskId: 'a', completedAt: lastMoment },
      { id: 'b', type: 'task', taskId: 'b', completedAt: firstMoment },
    ]
    expect(buildYearReview({ year: 2026, colonies, inspections: [], log }).tasksCompleted).toBe(1)
    expect(buildYearReview({ year: 2027, colonies, inspections: [], log }).tasksCompleted).toBe(1)
    expect(reviewYears({ inspections: [], log })).toEqual([2027, 2026])
  })

  it.each([
    ['Europe/Berlin', [2027, 2025]],
    ['America/Los_Angeles', [2026, 2025]],
  ])('assigns the instant 2026-12-31T23:30Z to its local calendar year in %s', (timezone, expected) => {
    // 23:30 UTC is already 2027 in Berlin but still 2026 in Los Angeles.
    const script = `
      import { reviewYears } from './src/utils/yearReview.js';
      const log = [
        { id: 'a', type: 'task', taskId: 'a', completedAt: '2026-12-31T23:30:00Z' },
        { id: 'b', type: 'custom', text: 'x', date: '2025-06-01' },
      ];
      console.log(JSON.stringify(reviewYears({ inspections: [], log })));
    `
    const output = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
      env: { ...process.env, TZ: timezone }, encoding: 'utf8',
    })
    expect(JSON.parse(output)).toEqual(expected)
  })

  it('treats date-only strings as the calendar day written, whatever the host timezone', () => {
    const inspections = [inspection({ date: '2026-12-31' }), inspection({ date: '2027-01-01' })]
    expect(buildYearReview({ year: 2026, colonies, inspections, log: [] }).inspections.lastDate).toBe('2026-12-31')
    expect(buildYearReview({ year: 2027, colonies, inspections, log: [] }).inspections.firstDate).toBe('2027-01-01')
  })
})
