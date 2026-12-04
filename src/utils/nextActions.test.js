// Internal seam of the Season guidance module: these cases feed synthetic seasons and tasks
// that `seasonGuidance` cannot take. Callers use `seasonGuidance`, not this module.
import { buildNextActions } from './nextActions'

const springTask = {
  id: 'sp-01',
  name: { de: 'Frühjahrskontrolle', en: 'Spring inspection' },
  why: { de: 'Nach dem Winter prüfen.', en: 'Check colony health after winter.' },
  urgency: 'important',
}

const routineTask = {
  id: 'sp-02',
  name: { de: 'Werkzeug reinigen', en: 'Clean tools' },
  why: { de: 'Sauberes Werkzeug schützt die Bienen.', en: 'Clean tools protect the bees.' },
  urgency: 'routine',
}

describe('buildNextActions', () => {
  it('preserves source order among equally urgent incomplete seasonal tasks', () => {
    const actions = buildNextActions({
      profile: { colonies: [{ id: 'c1', name: 'Blue Hive' }] },
      inspections: [{ id: 'i1', colonyId: 'c1', date: '2026-04-14', queenStatus: 'seen' }],
      season: 'spring', today: new Date(2026, 3, 15),
      tasks: [{ ...springTask, id: 'done' }, { ...springTask, id: 'first' }, { ...springTask, id: 'second' }],
      completedTaskIds: new Set(['done']),
    })
    expect(actions[0].id).toBe('seasonal-first')
  })

  it('keeps unknown urgency below routine urgency', () => {
    const actions = buildNextActions({
      profile: { colonies: [{ id: 'c1', name: 'Blue Hive' }] },
      inspections: [{ id: 'i1', colonyId: 'c1', date: '2026-04-14', queenStatus: 'seen' }],
      season: 'spring', today: new Date(2026, 3, 15),
      tasks: [{ ...springTask, id: 'unknown', urgency: 'unknown' }, routineTask],
    })
    expect(actions[0].id).toBe('seasonal-sp-02')
  })

  it('guides a new user through setup before seasonal work', () => {
    const actions = buildNextActions({
      profile: { colonies: [], experience: 0 },
      inspections: [],
      season: 'spring',
      tasks: [springTask],
      completedTaskIds: new Set(),
      today: new Date('2026-04-15T12:00:00Z'),
    })

    expect(actions[0]).toMatchObject({
      id: 'setup-add-colony',
      kind: 'setup',
      urgency: 'important',
      target: { tab: 'myhive' },
      title: { en: 'Add your first colony' },
      reason: { en: 'Next actions get smarter once Apiario knows what you keep.' },
    })
  })

  it('starts from first inspection when colonies exist without inspection history', () => {
    const actions = buildNextActions({
      profile: { colonies: [{ id: 'c1', name: 'Blue Hive' }], experience: 0 },
      inspections: [],
      season: 'spring',
      tasks: [springTask],
      completedTaskIds: new Set(),
      today: new Date('2026-04-15T12:00:00Z'),
    })

    expect(actions[0]).toMatchObject({
      id: 'setup-first-inspection',
      kind: 'setup',
      target: { tab: 'inspect' },
      title: { en: 'Record your first inspection' },
    })
  })

  it('groups several never-inspected colonies into one first-inspection action', () => {
    const actions = buildNextActions({
      profile: {
        colonies: [
          { id: 'c1', name: 'Hive 1' },
          { id: 'c2', name: 'Hive 2' },
          { id: 'c3', name: 'Hive 3' },
        ],
        experience: 0,
      },
      inspections: [],
      season: 'winter',
      tasks: [springTask],
      completedTaskIds: new Set(),
      today: new Date(2026, 11, 2),
    })

    const setup = actions.filter((action) => action.kind === 'setup')
    expect(setup).toHaveLength(1)
    expect(setup[0]).toMatchObject({
      id: 'setup-first-inspections',
      target: { tab: 'inspect', colonyId: 'c1' },
      title: { en: 'Record first inspections', de: 'Erste Kontrollen erfassen' },
      reason: { en: '3 colonies have no inspection yet. Start with Hive 1.' },
    })
    expect(actions.some((action) => action.id.startsWith('setup-dated-inspection'))).toBe(false)
  })

  it('names the one never-inspected colony when others already have inspections', () => {
    const actions = buildNextActions({
      profile: {
        colonies: [
          { id: 'c1', name: 'Blue Hive' },
          { id: 'c2', name: 'Garden Hive' },
        ],
        experience: 1,
      },
      inspections: [{ id: 'i1', colonyId: 'c1', date: '2026-04-14', queenStatus: 'seen' }],
      season: 'spring',
      tasks: [],
      completedTaskIds: new Set(),
      today: new Date(2026, 3, 15),
    })

    expect(actions[0]).toMatchObject({
      id: 'setup-first-inspection-c2',
      target: { tab: 'inspect', colonyId: 'c2' },
      title: { en: 'Record the first inspection for Garden Hive' },
      reason: { en: 'One inspection makes colony guidance more precise.' },
    })
  })

  it('keeps the dated-inspection prompt for colonies whose inspections lack a valid date', () => {
    const actions = buildNextActions({
      profile: {
        colonies: [
          { id: 'c1', name: 'Blue Hive' },
          { id: 'c2', name: 'Garden Hive' },
        ],
        experience: 1,
      },
      inspections: [
        { id: 'i1', colonyId: 'c1', date: '2026-04-14', queenStatus: 'seen' },
        { id: 'i2', colonyId: 'c2', date: 'not-a-date', queenStatus: 'seen' },
      ],
      season: 'spring',
      tasks: [],
      completedTaskIds: new Set(),
      today: new Date(2026, 3, 15),
    })

    expect(actions[0]).toMatchObject({
      id: 'setup-dated-inspection-c2',
      title: { en: 'Record a dated inspection for Garden Hive' },
    })
  })

  it('surfaces diagnosis warnings before overdue inspections and seasonal work', () => {
    const actions = buildNextActions({
      profile: { colonies: [{ id: 'c1', name: 'Blue Hive' }], experience: 1 },
      inspections: [
        { id: 'i1', colonyId: 'c1', date: '2026-04-01', queenStatus: 'not_seen', varroa: 4 },
      ],
      season: 'spring',
      tasks: [springTask],
      completedTaskIds: new Set(),
      today: new Date('2026-04-15T12:00:00Z'),
    })

    expect(actions.map((action) => action.kind)).toEqual([
      'diagnosis-warning',
      'overdue-inspection',
      'seasonal-task',
    ])
    expect(actions[0]).toMatchObject({
      id: 'diagnosis-c1-queenless',
      target: { tab: 'diagnose' },
      title: { en: 'Possible issue in Blue Hive' },
      reason: { en: 'The latest inspection did not confirm the queen. Run diagnosis.' },
    })
  })

  it('groups several overdue colonies into one compact inspection action', () => {
    const actions = buildNextActions({
      profile: {
        colonies: [
          { id: 'c1', name: 'Blue Hive' },
          { id: 'c2', name: 'Garden Hive' },
        ],
        experience: 1,
      },
      inspections: [
        { id: 'i1', colonyId: 'c1', date: '2026-06-01', queenStatus: 'seen' },
        { id: 'i2', colonyId: 'c2', date: '2026-06-05', queenStatus: 'seen' },
      ],
      season: 'summer',
      tasks: [],
      completedTaskIds: new Set(),
      today: new Date('2026-06-18T12:00:00Z'),
    })

    expect(actions[0]).toMatchObject({
      id: 'overdue-inspections',
      kind: 'overdue-inspection',
      target: { tab: 'inspect' },
      title: { en: 'Inspect 2 colonies' },
      reason: { en: 'Oldest inspection was 17 days ago.' },
    })
  })

  it('uses season-aware overdue thresholds', () => {
    const colony = { id: 'c1', name: 'Blue Hive' }

    expect(buildNextActions({
      profile: { colonies: [colony], experience: 1 },
      inspections: [{ id: 'i1', colonyId: 'c1', date: '2026-01-01', queenStatus: 'seen' }],
      season: 'winter',
      tasks: [],
      completedTaskIds: new Set(),
      today: new Date('2026-01-20T12:00:00Z'),
    })[0].kind).toBe('all-clear')

    expect(buildNextActions({
      profile: { colonies: [colony], experience: 1 },
      inspections: [{ id: 'i1', colonyId: 'c1', date: '2026-04-01', queenStatus: 'seen' }],
      season: 'spring',
      tasks: [],
      completedTaskIds: new Set(),
      today: new Date('2026-04-12T12:00:00Z'),
    })[0]).toMatchObject({
      kind: 'overdue-inspection',
      title: { en: 'Inspect Blue Hive' },
      reason: { en: 'Last inspection was 11 days ago.' },
    })
  })

  it('selects the highest-priority incomplete seasonal task', () => {
    const actions = buildNextActions({
      profile: { colonies: [{ id: 'c1', name: 'Blue Hive' }], experience: 1 },
      inspections: [{ id: 'i1', colonyId: 'c1', date: '2026-04-14', queenStatus: 'seen' }],
      season: 'spring',
      tasks: [routineTask, springTask],
      completedTaskIds: new Set(['sp-02']),
      today: new Date('2026-04-15T12:00:00Z'),
    })

    expect(actions[0]).toMatchObject({
      id: 'seasonal-sp-01',
      kind: 'seasonal-task',
      urgency: 'important',
      target: { tab: 'season', taskId: 'sp-01' },
      title: { en: 'Spring inspection' },
      reason: { en: 'Check colony health after winter.' },
    })
  })

  it('returns a calm all-clear state when records are current and tasks are complete', () => {
    const actions = buildNextActions({
      profile: { colonies: [{ id: 'c1', name: 'Blue Hive' }], experience: 1 },
      inspections: [{ id: 'i1', colonyId: 'c1', date: '2026-04-14', queenStatus: 'seen' }],
      season: 'spring',
      tasks: [springTask],
      completedTaskIds: new Set(['sp-01']),
      today: new Date('2026-04-15T12:00:00Z'),
    })

    expect(actions).toHaveLength(1)
    expect(actions[0]).toMatchObject({
      id: 'all-clear',
      kind: 'all-clear',
      urgency: 'routine',
      target: { tab: 'season' },
      title: { en: 'No urgent next actions' },
      reason: { en: 'Keep following the seasonal checklist.' },
    })
  })
})
