import { useLanguage } from '../hooks/useLanguage'
import { useTheme } from '../hooks/useTheme'
import { strings as s } from '../i18n/strings'
import { themeColors } from '../utils/themeTokens'
import { VARROA_SEASON, varroaLevel, varroaSeason, varroaThreshold } from '../utils/varroaStatus'

const LEVEL_LABEL_KEYS = {
  high: s.varroa_level_high,
  watch: s.varroa_level_watch,
  ok: s.varroa_level_ok,
}

const SEASON_LABEL_KEYS = {
  [VARROA_SEASON.main]: s.varroa_season_main,
  [VARROA_SEASON.preseason]: s.varroa_season_preseason,
}

/**
 * The varroa traffic light for one mite count. Colour is never the only
 * signal: the level word is always printed, and the accessible name carries the
 * seasonal threshold the word refers to. Renders nothing when the count was not
 * measured or the date is unusable.
 */
export default function VarroaBadge({ value, date }) {
  const { t } = useLanguage()
  const { theme } = useTheme()
  const level = varroaLevel(value, date)
  if (!level) return null

  const colors = themeColors(theme).varroa[level]
  const label = t(LEVEL_LABEL_KEYS[level])
  const hint = t(s.varroa_threshold_hint)
    .replace('{n}', String(varroaThreshold(date)))
    .replace('{season}', t(SEASON_LABEL_KEYS[varroaSeason(date)]))

  return (
    <span
      role="img"
      aria-label={`${label} — ${hint}`}
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        flexWrap: 'wrap',
        gap: 6,
        padding: '4px 10px',
        // Not a full pill: the hint wraps to a second line on a phone, and
        // a 999px radius pushes that text into the curve.
        borderRadius: 10,
        border: `1px solid ${colors.fg}`,
        background: colors.bg,
        color: colors.fg,
        fontSize: 11,
        lineHeight: 1.4,
        fontFamily: theme === 'b' ? 'var(--theme-font-mono)' : undefined,
      }}
    >
      <strong aria-hidden="true" style={{ fontWeight: 700 }}>{label}</strong>
      <span aria-hidden="true" style={{ fontSize: 10, opacity: 0.85 }}>{hint}</span>
    </span>
  )
}
