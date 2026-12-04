import { describe, it, expect } from 'vitest'
import {
  buildTreatmentRows,
  treatmentRegisterYears,
  buildTreatmentCsv,
  csvCell,
  treatmentCsvFilename,
} from './treatmentRegister'

// Resolves bilingual objects the same way LanguageContext's t() does.
const en = (value) => (typeof value === 'string' ? value : value.en)
const de = (value) => (typeof value === 'string' ? value : value.de)

const colonies = [
  { id: 'c1', name: 'Apfelbaum', notes: '', createdAt: '2026-01-01' },
  { id: 'c2', name: 'Birke', notes: '', createdAt: '2026-01-01' },
]

const varroaTreatment = { id: 'i1', colonyId: 'c1', date: '2026-07-10', treatment: 'varroa', varroa: 2.5, notes: 'Oxalsäure', createdAt: '2026-07-10T08:00:00Z' }
const feeding = { id: 'i2', colonyId: 'c2', date: '2026-08-01', treatment: 'feeding', notes: '' }
const none = { id: 'i3', colonyId: 'c1', date: '2026-08-02', treatment: 'none' }
const untreated = { id: 'i4', colonyId: 'c1', date: '2026-08-03', treatment: null }
const freeText = { id: 'i5', colonyId: 'c2', date: '2025-05-20', treatment: 'Thymovar', varroa: 0, notes: 'Charge 42' }
const orphan = { id: 'i6', colonyId: 'gone', date: '2026-06-01', treatment: 'queen', notes: 'deleted colony' }

describe('buildTreatmentRows', () => {
  it('lists only inspections with a treatment that is not "none", newest first', () => {
    const rows = buildTreatmentRows([freeText, none, feeding, untreated, varroaTreatment], colonies, { t: en })
    expect(rows.map((row) => row.id)).toEqual(['i2', 'i1', 'i5'])
  })

  it('carries date, colony name, localized treatment label, varroa and notes', () => {
    const [row] = buildTreatmentRows([varroaTreatment], colonies, { t: en, locale: 'en' })
    expect(row).toEqual({
      id: 'i1',
      date: '2026-07-10',
      colonyName: 'Apfelbaum',
      treatment: 'Varroa treatment',
      varroa: '2.5',
      notes: 'Oxalsäure',
    })
  })

  it('formats the varroa value with a decimal comma for German', () => {
    const [row] = buildTreatmentRows([varroaTreatment], colonies, { t: de, locale: 'de' })
    expect(row.varroa).toBe('2,5')
    expect(row.treatment).toBe('Varroa-Behandlung')
  })

  it('leaves varroa empty when it was not recorded', () => {
    const [row] = buildTreatmentRows([feeding], colonies, { t: en, locale: 'en' })
    expect(row.varroa).toBe('')
  })

  it('shows free-text treatments as entered', () => {
    const [row] = buildTreatmentRows([freeText], colonies, { t: en, locale: 'en' })
    expect(row.treatment).toBe('Thymovar')
    expect(row.varroa).toBe('0')
  })

  it('keeps records of a deleted colony with a fallback colony label', () => {
    const [row] = buildTreatmentRows([orphan], colonies, { t: en, locale: 'en' })
    expect(row.colonyName).toBe('Removed colony')
    expect(row.treatment).toBe('Queen replacement')
  })

  it('filters to one year when given and keeps every year when not', () => {
    const all = buildTreatmentRows([varroaTreatment, freeText, orphan], colonies, { t: en })
    expect(all.map((row) => row.date)).toEqual(['2026-07-10', '2026-06-01', '2025-05-20'])
    const y2026 = buildTreatmentRows([varroaTreatment, freeText, orphan], colonies, { t: en, year: 2026 })
    expect(y2026.map((row) => row.id)).toEqual(['i1', 'i6'])
  })

  it('keeps inspections with an invalid date when no year filter is set, and drops them for a year', () => {
    const undated = { id: 'bad', colonyId: 'c1', date: '2026-02-30', treatment: 'varroa' }
    expect(buildTreatmentRows([undated], colonies, { t: en }).map((row) => row.id)).toEqual(['bad'])
    expect(buildTreatmentRows([undated], colonies, { t: en, year: 2026 })).toEqual([])
  })

  it('orders same-day entries by creation time, newest first', () => {
    const morning = { id: 'am', colonyId: 'c1', date: '2026-07-10', treatment: 'feeding', createdAt: '2026-07-10T06:00:00Z' }
    const evening = { id: 'pm', colonyId: 'c1', date: '2026-07-10', treatment: 'feeding', createdAt: '2026-07-10T18:00:00Z' }
    expect(buildTreatmentRows([morning, evening], colonies, { t: en }).map((row) => row.id)).toEqual(['pm', 'am'])
  })

  it('does not shift a date-only string to another calendar day', () => {
    const [row] = buildTreatmentRows([{ id: 'd', colonyId: 'c1', date: '2026-03-29', treatment: 'queen' }], colonies, { t: en })
    expect(row.date).toBe('2026-03-29')
  })
})

describe('treatmentRegisterYears', () => {
  it('lists the years with treatment records, newest first', () => {
    expect(treatmentRegisterYears([varroaTreatment, freeText, orphan, none, untreated])).toEqual([2026, 2025])
  })

  it('returns an empty list when there are no treatment records', () => {
    expect(treatmentRegisterYears([none, untreated])).toEqual([])
  })
})

describe('csvCell', () => {
  it('quotes cells containing commas, quotes or line breaks and doubles inner quotes', () => {
    expect(csvCell('Oxalsäure, 3 g')).toBe('"Oxalsäure, 3 g"')
    expect(csvCell('say "hi"')).toBe('"say ""hi"""')
    expect(csvCell('line one\nline two')).toBe('"line one\nline two"')
  })

  it('leaves plain text unquoted', () => {
    expect(csvCell('Varroa treatment')).toBe('Varroa treatment')
  })

  it.each(['=HYPERLINK("http://x")', '+49', '-3', '@SUM(A1)', '\tcmd', '\rcmd'])(
    'neutralises the spreadsheet formula trigger in %j',
    (value) => {
      const cell = csvCell(value)
      expect(cell.startsWith("'") || cell.startsWith("\"'")).toBe(true)
    }
  )

  it('does not neutralise ordinary text that merely contains a trigger character', () => {
    expect(csvCell('Wabe 3-4')).toBe('Wabe 3-4')
  })

  it('renders empty values as empty cells', () => {
    expect(csvCell(null)).toBe('')
    expect(csvCell(undefined)).toBe('')
  })
})

describe('buildTreatmentCsv', () => {
  it('starts with a UTF-8 BOM and a localized header row, using CRLF line endings', () => {
    const rows = buildTreatmentRows([varroaTreatment], colonies, { t: de, locale: 'de' })
    const csv = buildTreatmentCsv(rows, { t: de })
    expect(csv.charCodeAt(0)).toBe(0xfeff)
    const lines = csv.slice(1).split('\r\n')
    expect(lines[0]).toBe('Datum,Volk,Behandlung,Varroa / 100 Bienen,Notizen')
    expect(lines[1]).toBe('2026-07-10,Apfelbaum,Varroa-Behandlung,"2,5",Oxalsäure')
    expect(lines.at(-1)).toBe('')
  })

  it('writes English headers for English', () => {
    const csv = buildTreatmentCsv([], { t: en })
    expect(csv.slice(1).split('\r\n')[0]).toBe('Date,Colony,Treatment,Varroa / 100 bees,Notes')
  })

  it('escapes and guards every cell of every row', () => {
    const risky = { id: 'r', colonyId: 'c1', date: '2026-07-10', treatment: '=cmd|calc', varroa: 1, notes: 'a, "b"' }
    const rows = buildTreatmentRows([risky], colonies, { t: en, locale: 'en' })
    const dataLine = buildTreatmentCsv(rows, { t: en }).slice(1).split('\r\n')[1]
    expect(dataLine).toBe(`2026-07-10,Apfelbaum,'=cmd|calc,1,"a, ""b"""`)
  })
})

describe('treatmentCsvFilename', () => {
  it('names the file by year', () => {
    expect(treatmentCsvFilename(2026)).toBe('apiario-treatments-2026.csv')
  })
})
