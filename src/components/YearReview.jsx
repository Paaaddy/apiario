import { useMemo, useState } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { useTheme } from '../hooks/useTheme'
import { strings as s } from '../i18n/strings'
import { themeColors } from '../utils/themeTokens'
import { buildYearReview, reviewYears, MONTH_COUNT } from '../utils/yearReview'
import { parseInspectionDate } from '../utils/inspectionHistory'
import { shareOrCopy } from '../utils/share'

const KG_DIGITS = 1
const VARROA_DIGITS = 1
const HERO_NUMBER_PX = 64
const MONTH_BAR_MAX_PX = 64
const MONTH_LABEL_ROW_PX = 14
const MIN_VISIBLE_BAR_PX = 2

function fillTemplate(template, values) {
  return Object.entries(values).reduce((text, [key, value]) => text.replace(`{${key}}`, String(value)), template)
}

function formatKg(kg) {
  return kg.toFixed(KG_DIGITS)
}

function formatDay(value, locale) {
  const date = parseInspectionDate(value)
  return date ? date.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' }) : '–'
}

function formatMonth(month, year, locale, style) {
  return new Date(year, month - 1, 1).toLocaleDateString(locale, { month: style })
}

function shareText(review, t) {
  const { year, harvest, inspections } = review
  if (harvest.totalKg > 0) {
    return fillTemplate(t(s.yearreview_share_text_harvest), {
      year,
      kg: formatKg(harvest.totalKg),
      colonies: inspections.coloniesInspected,
      count: inspections.count,
    })
  }
  return fillTemplate(t(s.yearreview_share_text_plain), {
    year,
    count: inspections.count,
    colonies: inspections.coloniesInspected,
  })
}

function StatTile({ label, value, note, tone }) {
  return (
    <li style={{ padding: '14px 0 12px', borderTop: `1px solid ${tone.rule}`, minWidth: 0 }}>
      <p style={{ margin: 0, fontSize: 11, fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: tone.inkMid, fontFamily: tone.mono }}>
        {label}
      </p>
      <p style={{ margin: '4px 0 0', fontSize: 22, fontWeight: 700, color: tone.ink, fontFamily: 'var(--theme-font-head)', lineHeight: 1.1 }}>
        {value}
      </p>
      {note && <p style={{ margin: '2px 0 0', fontSize: 12, color: tone.inkMid }}>{note}</p>}
    </li>
  )
}

// Every column has the same three rows (count, bar track, month) so the labels
// line up whatever the bar heights. The count and month are printed, so the
// reading never depends on bar colour alone.
function MonthStrip({ byMonth, busiestMonth, year, locale, tone, label }) {
  const maxCount = Math.max(...byMonth)
  return (
    <ol aria-label={label} style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: `repeat(${MONTH_COUNT}, minmax(0, 1fr))`, gap: 4 }}>
      {byMonth.map((count, index) => {
        const month = index + 1
        const isBusiest = month === busiestMonth
        const barPx = count > 0 ? Math.max(MIN_VISIBLE_BAR_PX, Math.round((count / maxCount) * MONTH_BAR_MAX_PX)) : 0
        return (
          <li key={month} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0 }}>
            <span style={{ height: MONTH_LABEL_ROW_PX, fontSize: 10, lineHeight: `${MONTH_LABEL_ROW_PX}px`, fontWeight: isBusiest ? 700 : 400, color: tone.ink }}>
              {count}
            </span>
            <span style={{ display: 'flex', alignItems: 'flex-end', width: '100%', height: MONTH_BAR_MAX_PX }}>
              <span style={{ display: 'block', width: '100%', height: barPx, background: isBusiest ? tone.accentStrong : tone.accent, borderRadius: 3 }} />
            </span>
            <span style={{ height: MONTH_LABEL_ROW_PX, lineHeight: `${MONTH_LABEL_ROW_PX}px`, fontSize: 10, color: tone.inkMid, fontFamily: tone.mono }}>
              {formatMonth(month, year, locale, 'narrow')}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export default function YearReview({ colonies = [], inspections = [], log = [], onBack }) {
  const { t, locale } = useLanguage()
  const { theme } = useTheme()
  const currentYear = new Date().getFullYear()
  const [selectedYear, setSelectedYear] = useState(currentYear)
  const [shareMessage, setShareMessage] = useState(null)

  // The current year is always offered so its empty state stays reachable.
  const years = useMemo(
    () => [...new Set([currentYear, ...reviewYears({ inspections, log })])].sort((a, b) => b - a),
    [currentYear, inspections, log]
  )
  const review = buildYearReview({ year: selectedYear, colonies, inspections, log })

  const c = themeColors(theme)
  // Theme C's palette is a dark card: its header token is transparent, so the
  // hero takes the surface colour instead.
  const heroBg = c.headerBg === 'transparent' ? c.formBg : c.headerBg
  const mono = theme === 'b' ? 'var(--theme-font-mono)' : undefined
  const tone = {
    ink: c.formInk,
    inkMid: c.formInkMid,
    rule: c.border,
    accent: c.accent,
    accentStrong: c.accentDark,
    mono,
  }

  async function handleShare() {
    const result = await shareOrCopy({
      title: `${t(s.yearreview_title)} ${review.year}`,
      text: shareText(review, t),
    })
    if (result.status === 'copied') setShareMessage(s.share_copied)
    else if (result.status === 'unsupported') setShareMessage(s.yearreview_share_unsupported)
    else setShareMessage(null)
  }

  function selectYear(year) {
    setSelectedYear(year)
    setShareMessage(null)
  }

  const { harvest, inspections: inspectionSummary } = review
  const hasHarvest = harvest.totalKg > 0
  const heroNumber = hasHarvest ? formatKg(harvest.totalKg) : String(inspectionSummary.count)
  const heroLabel = hasHarvest ? t(s.yearreview_harvest_label) : t(s.yearreview_count_label)
  const top = harvest.top
  const topName = top ? (top.removed ? t(s.yearreview_removed_colony) : top.name) : null

  return (
    <section style={{ color: c.formInk }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <button
          type="button"
          onClick={onBack}
          aria-label={t(s.yearreview_back)}
          className="rounded-md text-xl focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ background: 'none', border: 'none', color: c.formInkMid, cursor: 'pointer', minWidth: 44, minHeight: 44 }}
        >
          ←
        </button>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, fontFamily: 'var(--theme-font-head)' }}>
          {t(s.yearreview_title)}
        </h2>
      </div>

      {years.length > 1 && (
        <div role="group" aria-label={t(s.yearreview_year_group)} style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
          {years.map((year) => {
            const active = year === selectedYear
            return (
              <button
                key={year}
                type="button"
                aria-pressed={active}
                onClick={() => selectYear(year)}
                className="rounded-full px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  minHeight: 36,
                  border: `1px solid ${active ? c.formInk : c.border}`,
                  background: active ? c.formInk : 'transparent',
                  color: active ? c.formBg : c.formInkMid,
                  fontFamily: mono,
                  cursor: 'pointer',
                }}
              >
                {year}
              </button>
            )
          })}
        </div>
      )}

      {!review.hasData ? (
        <p style={{ margin: '24px 0', fontSize: 15, lineHeight: 1.5, color: c.formInkMid }}>
          {fillTemplate(t(s.yearreview_empty), { year: review.year })}
        </p>
      ) : (
        <>
          <div style={{ background: heroBg, borderRadius: 16, padding: '22px 20px 20px', boxShadow: theme === 'c' ? 'none' : '0 8px 20px -12px rgba(61,31,0,0.5)' }}>
            <p data-hero-number style={{ margin: 0, fontFamily: 'var(--theme-font-head)', fontSize: HERO_NUMBER_PX, fontWeight: 700, letterSpacing: -1.5, lineHeight: 1, color: c.formInk }}>
              {heroNumber}
            </p>
            <p data-hero-label style={{ margin: '8px 0 0', fontSize: 14, color: c.formInk, fontFamily: mono }}>
              {heroLabel}
            </p>
            {top && (
              <p style={{ margin: '14px 0 0', fontSize: 13, color: c.formInk }}>
                <span style={{ fontFamily: mono, textTransform: 'uppercase', letterSpacing: '1px', fontSize: 11, opacity: 0.75 }}>
                  {t(s.yearreview_top_colony)}
                </span>
                {' · '}
                {`${topName} · ${formatKg(top.kg)} ${t(s.colony_harvest_unit)}`}
              </p>
            )}
          </div>

          <p style={{ margin: '10px 0 18px', fontSize: 12, color: c.formInkMid }}>
            {fillTemplate(t(s.yearreview_span), {
              first: formatDay(inspectionSummary.firstDate, locale),
              last: formatDay(inspectionSummary.lastDate, locale),
            })}
          </p>

          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 16 }}>
            <StatTile tone={tone} label={t(s.yearreview_stat_inspections)} value={inspectionSummary.count} />
            <StatTile tone={tone} label={t(s.yearreview_stat_colonies)} value={inspectionSummary.coloniesInspected} />
            <StatTile
              tone={tone}
              label={t(s.yearreview_stat_busiest)}
              value={inspectionSummary.busiestMonth ? formatMonth(inspectionSummary.busiestMonth, review.year, locale, 'long') : '–'}
            />
            <StatTile
              tone={tone}
              label={t(s.yearreview_stat_varroa)}
              value={review.varroa ? review.varroa.average.toFixed(VARROA_DIGITS) : '–'}
              note={review.varroa ? fillTemplate(t(s.yearreview_varroa_peak), { peak: review.varroa.peak }) : null}
            />
            <StatTile tone={tone} label={t(s.yearreview_stat_treatments)} value={review.treatments.count} />
            <StatTile tone={tone} label={t(s.yearreview_stat_queen)} value={review.queenSightings} />
            <StatTile tone={tone} label={t(s.yearreview_stat_tasks)} value={review.tasksCompleted} />
            <StatTile tone={tone} label={t(s.yearreview_stat_notes)} value={review.customEntries} />
          </ul>

          <p style={{ margin: '20px 0 8px', fontSize: 11, fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: c.formInkMid, fontFamily: mono }}>
            {t(s.yearreview_months_label)}
          </p>
          <MonthStrip
            byMonth={inspectionSummary.byMonth}
            busiestMonth={inspectionSummary.busiestMonth}
            year={review.year}
            locale={locale}
            tone={tone}
            label={t(s.yearreview_months_label)}
          />

          <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleShare}
              className="rounded-lg px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ minHeight: 44, background: c.addBtnBg, color: c.addBtnClr, border: 'none', cursor: 'pointer' }}
            >
              {t(s.yearreview_share)}
            </button>
            <p role="status" aria-live="polite" style={{ margin: 0, fontSize: 13, color: c.formInkMid }}>
              {shareMessage ? t(shareMessage) : ''}
            </p>
          </div>
        </>
      )}
    </section>
  )
}
