/**
 * The bee year review: one calendar year across every colony.
 *
 * Pure derivation over the stored Profile colonies, Inspections and task log.
 * Nothing here is persisted. Dates follow the calendar the beekeeper wrote:
 * `YYYY-MM-DD` values are read as local calendar days (never through UTC),
 * and ISO log timestamps are counted by their local calendar year.
 *
 * Inspections whose colony has since been removed still count; they are
 * reported with `removed: true` and no name so the UI can label them.
 */
// The explicit extension lets the timezone regression import this module
// directly under Node, where there is no bundler to resolve it.
import { parseInspectionDate } from './inspectionHistory.js'

export const MONTH_COUNT = 12
const NO_TREATMENT = 'none'
const QUEEN_SEEN = 'seen'

function dateParts(value) {
  const date = parseInspectionDate(value)
  return date ? { year: date.getFullYear(), month: date.getMonth() + 1 } : null
}

// Log timestamps are ISO instants: count them by the local calendar year they
// fall in. A bare date (no time part) is still a calendar day, so it is read
// the same way as an inspection date.
function timestampYear(value) {
  const parts = dateParts(value)
  if (parts) return parts.year
  if (typeof value !== 'string') return null
  const time = Date.parse(value)
  return Number.isFinite(time) ? new Date(time).getFullYear() : null
}

function entryYear(entry) {
  if (entry?.type === 'task') return timestampYear(entry.completedAt)
  if (entry?.type === 'custom') return dateParts(entry.date)?.year ?? null
  return null
}

function numericValue(value) {
  if (value == null || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function isTreatment(value) {
  return typeof value === 'string' && value.trim() !== '' && value !== NO_TREATMENT
}

function sum(values) {
  return values.reduce((total, value) => total + value, 0)
}

function busiestMonthOf(byMonth) {
  let best = null
  byMonth.forEach((count, index) => {
    if (count > 0 && (best === null || count > byMonth[best - 1])) best = index + 1
  })
  return best
}

function harvestSummary(yearInspections, nameById) {
  const kgByColony = new Map()
  for (const inspection of yearInspections) {
    const kg = numericValue(inspection.harvest)
    if (kg === null || kg <= 0) continue
    kgByColony.set(inspection.colonyId, (kgByColony.get(inspection.colonyId) ?? 0) + kg)
  }
  const perColony = [...kgByColony.entries()]
    .map(([colonyId, kg]) => {
      const known = nameById.has(colonyId)
      return { colonyId, name: known ? nameById.get(colonyId) : null, removed: !known, kg }
    })
    .sort((a, b) => b.kg - a.kg)
  return {
    totalKg: sum(perColony.map((entry) => entry.kg)),
    perColony,
    top: perColony[0] ?? null,
  }
}

function varroaSummary(yearInspections) {
  const counts = yearInspections.map((inspection) => numericValue(inspection.varroa)).filter((value) => value !== null)
  if (counts.length === 0) return null
  return { average: sum(counts) / counts.length, peak: Math.max(...counts) }
}

/**
 * Summarise one calendar year. `year` is a number such as 2026.
 */
export function buildYearReview({ year, colonies = [], inspections = [], log = [] }) {
  const nameById = new Map(colonies.map((colony) => [colony.id, colony.name]))

  const yearInspections = inspections.filter((inspection) => dateParts(inspection.date)?.year === year)
  const byMonth = Array(MONTH_COUNT).fill(0)
  for (const inspection of yearInspections) byMonth[dateParts(inspection.date).month - 1] += 1
  const dates = yearInspections.map((inspection) => inspection.date).sort()

  const yearEntries = log.filter((entry) => entryYear(entry) === year)
  const tasksCompleted = yearEntries.filter((entry) => entry.type === 'task').length
  const customEntries = yearEntries.filter((entry) => entry.type === 'custom').length

  return {
    year,
    hasData: yearInspections.length > 0 || yearEntries.length > 0,
    harvest: harvestSummary(yearInspections, nameById),
    inspections: {
      count: yearInspections.length,
      byMonth,
      busiestMonth: busiestMonthOf(byMonth),
      coloniesInspected: new Set(yearInspections.map((inspection) => inspection.colonyId)).size,
      firstDate: dates[0] ?? null,
      lastDate: dates[dates.length - 1] ?? null,
    },
    treatments: {
      count: yearInspections.filter((inspection) => isTreatment(inspection.treatment)).length,
    },
    varroa: varroaSummary(yearInspections),
    queenSightings: yearInspections.filter((inspection) => inspection.queenStatus === QUEEN_SEEN).length,
    tasksCompleted,
    customEntries,
  }
}

/**
 * Every calendar year that holds any Inspection or log entry, newest first.
 */
export function reviewYears({ inspections = [], log = [] }) {
  const years = new Set()
  for (const inspection of inspections) {
    const year = dateParts(inspection.date)?.year
    if (year != null) years.add(year)
  }
  for (const entry of log) {
    const year = entryYear(entry)
    if (year != null) years.add(year)
  }
  return [...years].sort((a, b) => b - a)
}
