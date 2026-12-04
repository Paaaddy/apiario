/**
 * The treatment register: a cross-Colony list of the treatments recorded on
 * Inspections, plus its CSV export. It is derived on every call and stores
 * nothing of its own, so the Inspection record stays the single source.
 */
import { strings as s } from '../i18n/strings'
import { orderInspections, parseInspectionDate } from './inspectionHistory'

const TREATMENT_LABEL_KEYS = {
  varroa: s.insp_treatment_varroa,
  feeding: s.insp_treatment_feeding,
  queen: s.insp_treatment_queen,
  other: s.insp_treatment_other,
}

const UNTREATED = 'none'
const CSV_BOM = '﻿'
const CSV_LINE_BREAK = '\r\n'
const FORMULA_TRIGGER = /^[=+\-@\t\r]/
const CSV_SPECIAL = /[",\r\n]/
const DECIMAL_COMMA_LOCALE = 'de'

function treatmentLabel(treatment, t) {
  const key = TREATMENT_LABEL_KEYS[treatment]
  return key ? t(key) : treatment
}

function formatVarroa(value, locale) {
  if (value == null || value === '') return ''
  const text = String(value)
  return locale === DECIMAL_COMMA_LOCALE ? text.replace('.', ',') : text
}

function colonyLabel(colonyId, colonies, t) {
  const colony = colonies.find((entry) => entry.id === colonyId)
  return colony?.name || t(s.treatment_register_colony_removed)
}

function yearOf(date) {
  return parseInspectionDate(date)?.getFullYear() ?? null
}

function isTreatmentRecord(inspection) {
  return typeof inspection.treatment === 'string'
    && inspection.treatment.trim() !== ''
    && inspection.treatment !== UNTREATED
}

/**
 * Rows for every treatment recorded on an Inspection, newest first.
 * `year` (optional) keeps one calendar year; undated records only appear
 * when no year is requested.
 */
export function buildTreatmentRows(inspections, colonies, { year = null, locale = 'en', t }) {
  return orderInspections(inspections.filter(isTreatmentRecord))
    .filter((inspection) => year == null || yearOf(inspection.date) === year)
    .map((inspection) => ({
      id: inspection.id,
      date: typeof inspection.date === 'string' ? inspection.date : '',
      colonyName: colonyLabel(inspection.colonyId, colonies, t),
      treatment: treatmentLabel(inspection.treatment, t),
      varroa: formatVarroa(inspection.varroa, locale),
      notes: typeof inspection.notes === 'string' ? inspection.notes : '',
    }))
}

/** Calendar years that have treatment records, newest first. */
export function treatmentRegisterYears(inspections) {
  const years = new Set(
    inspections
      .filter(isTreatmentRecord)
      .map((inspection) => yearOf(inspection.date))
      .filter((year) => year != null)
  )
  return [...years].sort((a, b) => b - a)
}

/**
 * One CSV cell per RFC 4180, with a leading apostrophe on anything a
 * spreadsheet would read as a formula (or a tab/CR that can hide one).
 */
export function csvCell(value) {
  if (value == null) return ''
  let text = String(value)
  if (FORMULA_TRIGGER.test(text)) text = `'${text}`
  if (CSV_SPECIAL.test(text)) return `"${text.replaceAll('"', '""')}"`
  return text
}

/**
 * UTF-8 BOM first so Excel reads umlauts correctly, comma separated,
 * CRLF line endings, localized header row.
 */
export function buildTreatmentCsv(rows, { t }) {
  const header = [
    t(s.insp_date_label),
    t(s.treatment_register_col_colony),
    t(s.insp_treatment_label),
    t(s.insp_varroa_label),
    t(s.insp_notes_label),
  ]
  const lines = [header, ...rows.map((row) => [row.date, row.colonyName, row.treatment, row.varroa, row.notes])]
  return `${CSV_BOM}${lines.map((cells) => cells.map(csvCell).join(',')).join(CSV_LINE_BREAK)}${CSV_LINE_BREAK}`
}

export function treatmentCsvFilename(year) {
  return `apiario-treatments-${year}.csv`
}
