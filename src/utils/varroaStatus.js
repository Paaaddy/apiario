/**
 * The seasonal varroa traffic light. An Inspection records mites per 100 bees;
 * whether that number is fine depends on the time of year, so the threshold
 * is chosen by the Inspection's calendar month (Mississippi State Univ.
 * Extension P4049: 3 per 100 bees in the main season, 1 per 100 bees before
 * the honey flow in February).
 *
 * Pure: no app imports except the date parser, and no UI strings. Components
 * turn the level into text through strings.js.
 */
import { parseInspectionDate } from './inspectionHistory'

export const VARROA_MAIN_SEASON_THRESHOLD = 3
export const VARROA_PRESEASON_THRESHOLD = 1
// 'watch' starts at this fraction of the threshold, so a count that is still
// below the treatment line but climbing is not reported as fine.
export const VARROA_WATCH_FRACTION = 0.5

// Zero-based JavaScript months: May is 4, October is 9.
const MAIN_SEASON_FIRST_MONTH = 4
const MAIN_SEASON_LAST_MONTH = 9

export const VARROA_SEASON = {
  main: 'main',
  preseason: 'preseason',
}

export const VARROA_LEVEL = {
  high: 'high',
  watch: 'watch',
  ok: 'ok',
}

/**
 * Which season an Inspection date falls in, or null when the date cannot be
 * parsed. The date is read as a local calendar day, so it never shifts a month
 * in a timezone behind or ahead of UTC.
 */
export function varroaSeason(date) {
  const parsed = parseInspectionDate(date)
  if (!parsed) return null
  const isMainSeason = parsed.getMonth() >= MAIN_SEASON_FIRST_MONTH && parsed.getMonth() <= MAIN_SEASON_LAST_MONTH
  return isMainSeason ? VARROA_SEASON.main : VARROA_SEASON.preseason
}

export function varroaThreshold(date) {
  const season = varroaSeason(date)
  if (season === VARROA_SEASON.main) return VARROA_MAIN_SEASON_THRESHOLD
  if (season === VARROA_SEASON.preseason) return VARROA_PRESEASON_THRESHOLD
  return null
}

function measuredCount(value) {
  if (value == null || value === '') return null
  const count = Number(value)
  return Number.isFinite(count) ? count : null
}

/**
 * The traffic light for one mite count on one date. Returns null when there is
 * no count or no usable date, so callers show nothing instead of guessing.
 */
export function varroaLevel(value, date) {
  const count = measuredCount(value)
  const threshold = varroaThreshold(date)
  if (count == null || threshold == null) return null
  if (count >= threshold) return VARROA_LEVEL.high
  if (count >= threshold * VARROA_WATCH_FRACTION) return VARROA_LEVEL.watch
  return VARROA_LEVEL.ok
}

/**
 * The newest dated Inspection that recorded a mite count. `history` is a colony
 * record's history, already ordered newest first, so the first match wins.
 */
export function latestVarroaMeasurement(history = []) {
  return history.find((inspection) => parseInspectionDate(inspection.date) && measuredCount(inspection.varroa) != null) ?? null
}
