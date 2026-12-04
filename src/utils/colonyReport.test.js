import { describe, it, expect } from 'vitest'
import { buildColonyRecord } from './inspectionHistory'
import { buildColonyReport, NOTES_MAX_LENGTH } from './colonyReport'

const TODAY = new Date(2026, 5, 4, 12, 0)
const colony = { id: 'c1', name: 'Apple Tree', notes: '', createdAt: '2026-01-01' }

const inspections = [
  {
    id: 'a', colonyId: 'c1', date: '2026-05-01', queenStatus: 'seen', queenYear: 2024,
    broodPattern: 3, honeyStores: 4, population: 4, temperament: 'calm', varroa: 2,
    treatment: 'varroa', harvest: 5, notes: '', createdAt: '2026-05-01T10:00:00.000Z',
  },
  {
    id: 'b', colonyId: 'c1', date: '2026-06-01', queenStatus: 'seen', queenYear: 2024,
    broodPattern: 4, honeyStores: 3, population: 4, temperament: 'calm', varroa: 4,
    harvest: 7.5, notes: 'Eggs seen,   calm.', createdAt: '2026-06-01T10:00:00.000Z',
  },
  { id: 'old', colonyId: 'c1', date: '2025-08-10', harvest: 30, createdAt: '2025-08-10T10:00:00.000Z' },
]

describe('buildColonyReport', () => {
  it('builds the full status report in English', () => {
    const record = buildColonyRecord(colony, inspections, { today: TODAY })
    expect(buildColonyReport(record, { locale: 'en', today: TODAY })).toBe([
      '🐝 Colony “Apple Tree”',
      '📅 Last inspection: 2026-06-01 (3 day(s) ago)',
      '👑 Queen: Seen',
      '🗓 Queen introduced: 2024',
      '🍯 Brood pattern 4/5 · Honey stores 3/5 · Population 4/5',
      '🧭 Temperament: Calm',
      '🔬 Varroa: 4 / 100 bees',
      '📈 Varroa up (before: 2)',
      '💊 Treatment: Varroa treatment (2026-05-01)',
      '🧺 Honey harvest 2026: 12.5 kg',
      '📝 Notes: Eggs seen, calm.',
      '— sent from Apiario',
    ].join('\n'))
  })

  it('builds the same report in German with German footer', () => {
    const record = buildColonyRecord(colony, inspections, { today: TODAY })
    expect(buildColonyReport(record, { locale: 'de', today: TODAY })).toBe([
      '🐝 Volk „Apple Tree“',
      '📅 Letzte Kontrolle: 2026-06-01 (vor 3 Tag(en))',
      '👑 Königin: Gesehen',
      '🗓 Königin eingeführt: 2024',
      '🍯 Brutstimmung 4/5 · Honigvorräte 3/5 · Volksstärke 4/5',
      '🧭 Temperament: Ruhig',
      '🔬 Varroa: 4 / 100 Bienen',
      '📈 Varroa gestiegen (vorher: 2)',
      '💊 Behandlung: Varroa-Behandlung (2026-05-01)',
      '🧺 Honigernte 2026: 12.5 kg',
      '📝 Notizen: Eggs seen, calm.',
      '— gesendet mit Apiario',
    ].join('\n'))
  })

  it('omits fields that were not recorded instead of printing empty values', () => {
    const bare = buildColonyRecord(colony, [{ id: 'x', colonyId: 'c1', date: '2026-06-01' }], { today: TODAY })
    const report = buildColonyReport(bare, { locale: 'en', today: TODAY })
    expect(report).toBe([
      '🐝 Colony “Apple Tree”',
      '📅 Last inspection: 2026-06-01 (3 day(s) ago)',
      '— sent from Apiario',
    ].join('\n'))
  })

  it('sends a short report for a colony without inspections', () => {
    const empty = buildColonyRecord({ id: 'c9', name: 'Empty Hive' }, [], { today: TODAY })
    expect(buildColonyReport(empty, { locale: 'en', today: TODAY })).toBe([
      '🐝 Colony “Empty Hive”',
      'No inspections for this colony yet.',
      '— sent from Apiario',
    ].join('\n'))
  })

  it('trims long notes to the notes length limit with an ellipsis', () => {
    const longNotes = 'Brood looks fine. '.repeat(60)
    const record = buildColonyRecord(colony, [{ id: 'n', colonyId: 'c1', date: '2026-06-01', notes: longNotes }], { today: TODAY })
    const notesLine = buildColonyReport(record, { locale: 'en', today: TODAY })
      .split('\n')
      .find((line) => line.startsWith('📝'))
    expect(notesLine.endsWith('…')).toBe(true)
    expect(notesLine.length).toBeLessThanOrEqual(NOTES_MAX_LENGTH + 'Notes: '.length + 4)
  })

  it('reports "yesterday" for a date-only string without timezone drift', () => {
    const lateEvening = new Date(2026, 5, 2, 0, 30)
    const record = buildColonyRecord(colony, [{ id: 'y', colonyId: 'c1', date: '2026-06-01' }], { today: lateEvening })
    expect(buildColonyReport(record, { locale: 'en', today: lateEvening })).toContain('📅 Last inspection: 2026-06-01 (Yesterday)')
  })

  it('uses plain text only, never a markdown table', () => {
    const record = buildColonyRecord(colony, inspections, { today: TODAY })
    expect(buildColonyReport(record, { locale: 'en', today: TODAY })).not.toMatch(/\|/)
  })
})
