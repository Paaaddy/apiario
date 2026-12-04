import { useLanguage } from '../hooks/useLanguage'
import { useTheme } from '../hooks/useTheme'
import { strings as s } from '../i18n/strings'
import { themeColors } from '../utils/themeTokens'

// A full-width entry above the colony list: the year review is the one place
// that summarises every colony, so it sits where the colonies are listed.
export default function YearReviewEntry({ onOpen }) {
  const { t } = useLanguage()
  const { theme } = useTheme()
  const c = themeColors(theme)
  const surface = c.headerBg === 'transparent' ? c.formBg : c.headerBg
  const mono = theme === 'b' ? 'var(--theme-font-mono)' : undefined

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${t(s.yearreview_title)}. ${t(s.yearreview_entry_hint)}`}
      className="mb-8 flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{
        background: surface,
        color: c.formInk,
        border: `1px solid ${c.border}`,
        boxShadow: theme === 'c' ? 'none' : '0 10px 24px -16px rgba(61,31,0,0.6)',
        cursor: 'pointer',
      }}
    >
      <span className="min-w-0">
        <span
          className="block text-xs font-semibold uppercase tracking-widest opacity-80"
          style={{ fontFamily: mono }}
        >
          {t(s.yearreview_entry_hint)}
        </span>
        <span className="mt-1 block font-serif text-xl font-bold" style={{ fontFamily: 'var(--theme-font-head)' }}>
          {t(s.yearreview_title)}
        </span>
      </span>
      <span aria-hidden="true" className="text-2xl leading-none">→</span>
    </button>
  )
}
