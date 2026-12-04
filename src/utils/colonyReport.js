/**
 * The mentor report: one colony record as plain, chat-friendly text in the
 * active locale. It reads the record's own chronology and metrics and only
 * decides how to phrase them; every word comes from strings.js.
 *
 * Fields that were not recorded are left out rather than printed empty.
 */
import { strings as s } from '../i18n/strings'
import {
  lastInspectedLabel,
  lastInspectedStatus,
  numericValue,
  parseInspectionDate,
} from './inspectionHistory'

export const NOTES_MAX_LENGTH = 280
const SCALE_MAX = 5
const FLOAT_DIGITS = 1
const NOTES_ELLIPSIS = '…'

const SCALE_FIELDS = [
  { key: 'broodPattern', labelKey: 'insp_brood_label' },
  { key: 'honeyStores', labelKey: 'insp_honeystores_label' },
  { key: 'population', labelKey: 'insp_population_label' },
]

const QUEEN_KEYS = {
  seen: 'insp_queen_seen',
  eggs: 'insp_queen_eggs',
  larvae: 'insp_queen_larvae',
  not_seen: 'insp_queen_not_seen',
}
const TEMPERAMENT_KEYS = {
  calm: 'insp_temperament_calm',
  normal: 'insp_temperament_normal',
  defensive: 'insp_temperament_defensive',
}
const TREATMENT_KEYS = {
  none: 'insp_treatment_none',
  varroa: 'insp_treatment_varroa',
  feeding: 'insp_treatment_feeding',
  queen: 'insp_treatment_queen',
}

const TREND_KEYS = { up: 'report_varroa_up', down: 'report_varroa_down', same: 'report_varroa_same' }
const TREND_ICONS = { up: '📈', down: '📉', same: '➡️' }

function resolveText(entry, locale) {
  return entry[locale] ?? entry.de
}

function collapseWhitespace(value) {
  return value.replace(/\s+/g, ' ').trim()
}

function truncateNotes(notes) {
  if (notes.length <= NOTES_MAX_LENGTH) return notes
  return `${notes.slice(0, NOTES_MAX_LENGTH - NOTES_ELLIPSIS.length).trimEnd()}${NOTES_ELLIPSIS}`
}

function trendDirection(current, previous) {
  if (current > previous) return 'up'
  if (current < previous) return 'down'
  return 'same'
}

// Enum values (queen status, temperament, treatment preset) map to their
// strings.js entry through an explicit key map; an unknown value yields null
// so the caller can omit the field or fall back to the recorded text.
function enumLabel(text, keyMap, value) {
  if (value == null || !Object.hasOwn(keyMap, value)) return null
  return text.get(keyMap[value])
}

function harvestThisYear(dated, year) {
  const harvests = dated
    .filter((inspection) => parseInspectionDate(inspection.date).getFullYear() === year)
    .map((inspection) => numericValue(inspection.harvest))
    .filter((harvest) => harvest != null)
  if (harvests.length === 0) return null
  return harvests.reduce((sum, harvest) => sum + harvest, 0)
}

function scaleLine(text, latest) {
  const parts = SCALE_FIELDS
    .map(({ key, labelKey }) => ({ value: numericValue(latest[key]), label: text.get(labelKey) }))
    .filter((part) => part.value != null)
    .map((part) => `${part.label} ${part.value}/${SCALE_MAX}`)
  return parts.length > 0 ? `🍯 ${parts.join(' · ')}` : null
}

function varroaLines(text, dated) {
  const [latest, previous] = dated
  const varroa = numericValue(latest.varroa)
  if (varroa == null) return []
  const lines = [`🔬 ${text.get('report_varroa_value').replace('{n}', varroa)}`]
  const previousVarroa = previous ? numericValue(previous.varroa) : null
  if (previousVarroa != null) {
    const direction = trendDirection(varroa, previousVarroa)
    lines.push(`${TREND_ICONS[direction]} ${text.get(TREND_KEYS[direction])} ${text.get('report_varroa_before').replace('{n}', previousVarroa)}`)
  }
  return lines
}

function treatmentLine(text, dated) {
  const treated = dated.find((inspection) => inspection.treatment)
  if (!treated) return null
  const label = enumLabel(text, TREATMENT_KEYS, treated.treatment) ?? treated.treatment
  return `💊 ${text.get('insp_treatment_label')}: ${label} (${treated.date})`
}

function notesLine(text, latest) {
  if (!latest.notes) return null
  const notes = truncateNotes(collapseWhitespace(latest.notes))
  return notes ? `📝 ${text.get('insp_notes_label')}: ${notes}` : null
}

function present(lines) {
  return lines.filter(Boolean)
}

export function buildColonyReport(record, { locale = 'de', today = new Date() } = {}) {
  const text = {
    locale,
    get: (key) => resolveText(s[key], locale),
  }
  const colonyName = record.colony.name
  const header = `🐝 ${text.get('report_name_line').replace('{name}', () => colonyName)}`
  const footer = text.get('report_footer')
  const dated = record.history.filter((inspection) => parseInspectionDate(inspection.date))

  if (dated.length === 0) {
    return [header, text.get('insp_no_history'), footer].join('\n')
  }

  const [latest] = dated
  const status = lastInspectedStatus(latest, today)
  const queenStatus = enumLabel(text, QUEEN_KEYS, latest.queenStatus)
  const temperament = enumLabel(text, TEMPERAMENT_KEYS, latest.temperament)
  const harvest = harvestThisYear(dated, today.getFullYear())

  const lines = present([
    header,
    `📅 ${text.get('report_last_inspection')}: ${latest.date} (${lastInspectedLabel(status, (entry) => resolveText(entry, locale), s)})`,
    queenStatus && `👑 ${text.get('insp_queen_label')}: ${queenStatus}`,
    latest.queenYear != null && `🗓 ${text.get('insp_queen_year_label')}: ${latest.queenYear}`,
    scaleLine(text, latest),
    temperament && `🧭 ${text.get('insp_temperament_label')}: ${temperament}`,
    ...varroaLines(text, dated),
    treatmentLine(text, dated),
    harvest != null && `🧺 ${text.get('report_harvest_year').replace('{year}', today.getFullYear())}: ${harvest.toFixed(FLOAT_DIGITS)} ${text.get('colony_harvest_unit')}`,
    notesLine(text, latest),
    footer,
  ])
  return lines.join('\n')
}
