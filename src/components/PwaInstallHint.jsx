import { useLanguage } from '../hooks/useLanguage'
import { usePwaHintDismissal } from '../hooks/usePwaHintDismissal'
import { useTheme } from '../hooks/useTheme'
import { themeColors } from '../utils/themeTokens'
import { strings as s } from '../i18n/strings'

export default function PwaInstallHint({
  isInstalled,
  installSupported,
  onInstall,
  compact = false,
  dismissible = false,
  floating = false,
}) {
  const { t } = useLanguage()
  const { dismissed, dismiss } = usePwaHintDismissal()
  const theme = useTheme()?.theme ?? 'a'

  if (isInstalled || dismissed) return null

  // bottom-36 (144px) sits above the voice button, which tops out at 136px.
  const cardClass = floating
    ? 'fixed bottom-36 left-4 right-4 z-30 max-w-md mx-auto border rounded-2xl shadow-lg p-3'
    : `bg-white border border-amber-200 rounded-2xl shadow-xs ${compact ? 'p-4' : 'p-5'}`

  // Floating over a screen it has to stay small and wear that screen's theme:
  // one row of title, action and dismiss, never a card that hides the tasks.
  if (floating) {
    const c = themeColors(theme)
    return (
      <section
        className={cardClass}
        style={{ background: theme === 'a' ? c.cardBg : c.bg, borderColor: theme === 'c' ? 'rgba(28,20,16,0.18)' : c.border, color: c.ink }}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold leading-snug">{t(s.pwa_title)}</h3>
            {!installSupported && (
              <p className="text-xs mt-1 leading-snug" style={{ color: c.inkMid }}>{t(s.pwa_manual_hint)}</p>
            )}
          </div>
          {installSupported && (
            <button onClick={onInstall} className="shrink-0 bg-honey text-brown font-semibold rounded-xl px-4 min-h-11 text-sm">
              {t(s.pwa_install_cta)}
            </button>
          )}
          {dismissible && (
            <button onClick={dismiss} className="tap-target shrink-0 text-sm px-1" style={{ color: c.inkMid }} aria-label={t(s.pwa_dismiss)}>
              ✕
            </button>
          )}
        </div>
      </section>
    )
  }

  return (
    <section className={cardClass}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-brown-mid font-semibold">{t(s.pwa_badge)}</p>
          <h3 className={`${compact ? 'text-base' : 'text-lg'} font-semibold text-brown mt-1`}>
            {t(s.pwa_title)}
          </h3>
          <p className="text-sm text-brown-mid mt-1 leading-relaxed">{t(s.pwa_body)}</p>
          {!installSupported && (
            <p className="text-xs text-brown-mid mt-2 leading-relaxed">
              {t(s.pwa_manual_hint)}
            </p>
          )}
        </div>
        {dismissible && (
          <button
            onClick={dismiss}
            className="tap-target text-brown-mid text-sm"
            aria-label={t(s.pwa_dismiss)}
          >
            ✕
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {installSupported && (
          <button
            onClick={onInstall}
            className="bg-honey text-brown font-semibold rounded-xl px-4 py-2 text-sm"
          >
            {t(s.pwa_install_cta)}
          </button>
        )}
        <span className="text-xs text-brown-mid self-center">{t(s.pwa_later_hint)}</span>
      </div>
    </section>
  )
}
