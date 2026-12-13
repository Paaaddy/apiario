import { memo, useMemo } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { useTheme } from '../hooks/useTheme'
import { NAV_TABS } from '../hooks/useNavigationHandoff'
import { themeColors } from '../utils/themeTokens'

function SproutIcon({ active }) {
  const c = active ? '#2b1d0e' : '#98876b'
  const w = active ? 2 : 1.5
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20v-8"/>
      <path d="M12 12c0-3 2-5 5-5-.2 3-2.2 5-5 5z"/>
      <path d="M12 14c0-2-1.5-4-4-4 .2 2.5 1.8 4 4 4z"/>
    </svg>
  )
}

function MagnifyIcon({ active }) {
  const c = active ? '#2b1d0e' : '#98876b'
  const w = active ? 2 : 1.5
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="6.5"/>
      <path d="M20 20l-4-4"/>
    </svg>
  )
}

function HiveIcon({ active }) {
  const c = active ? '#2b1d0e' : '#98876b'
  const w = active ? 2 : 1.5
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="13" rx="5" ry="7"/>
      <path d="M7 10h10M7 14h10"/>
      <circle cx="12" cy="7" r="2"/>
    </svg>
  )
}

function ClipboardIcon({ active }) {
  const c = active ? '#2b1d0e' : '#98876b'
  const w = active ? 2 : 1.5
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
      <rect x="8" y="2" width="8" height="4" rx="1"/>
      <path d="M9 12h6M9 16h4"/>
    </svg>
  )
}

function BookIcon({ active }) {
  const c = active ? '#2b1d0e' : '#98876b'
  const w = active ? 2 : 1.5
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
      <path d="M6.5 17H20"/>
      <path d="M6.5 17A2.5 2.5 0 0 1 9 14.5H20"/>
    </svg>
  )
}

const ICONS = { season: SproutIcon, diagnose: MagnifyIcon, inspect: ClipboardIcon, learn: BookIcon, myhive: HiveIcon }

const BottomNav = memo(function BottomNav({ activeTab, onTabChange }) {
  const { t } = useLanguage()
  const { theme } = useTheme()
  const c = themeColors(theme)

  // The tab vocabulary is the navigation handoff module's; the icons are
  // the only per-theme presentation this component adds.
  const TABS = useMemo(
    () => NAV_TABS.map(({ key, label, emoji }) => ({ key, label: t(label), emoji, Icon: ICONS[key] })),
    [t]
  )

  if (theme === 'c') {
    // The pill floats on whatever the screen above paints: two tabs are dark
    // in this theme, and a cream strip under them reads as a layout fault.
    const surface = activeTab === 'diagnose' ? c.diagnoseBg : activeTab === 'learn' ? c.formBg : c.bg
    return (
      <nav className="flex justify-center pb-5 pt-1" style={{ background: surface }}>
        <div style={{
          display: 'flex',
          padding: 6,
          background: 'rgba(28,20,16,0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: 999,
          gap: 4,
          boxShadow: '0 10px 30px rgba(28,20,16,0.25)',
          border: '1px solid rgba(255,255,255,0.18)',
        }}>
          {TABS.map(({ key, label, emoji }) => {
            const isActive = activeTab === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => onTabChange(key)}
                aria-current={isActive ? 'page' : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: isActive ? '10px 16px' : '10px 14px',
                  background: isActive ? '#fff' : 'transparent',
                  borderRadius: 999,
                  border: 'none',
                  color: isActive ? c.navActiveColor : c.navInactiveColor,
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all .2s',
                  minHeight: 44,
                }}
              >
                <span aria-hidden="true" style={{ fontSize: 15 }}>{emoji}</span>
                {isActive && <span>{label}</span>}
                {!isActive && <span className="sr-only">{label}</span>}
              </button>
            )
          })}
        </div>
      </nav>
    )
  }

  if (theme === 'b') {
    return (
      <nav
        style={{
          background: 'var(--theme-nav-bg)',
          borderTop: '1px solid var(--theme-nav-border)',
          paddingBottom: 28,
          paddingTop: 10,
          display: 'flex',
        }}
      >
        {TABS.map(({ key, label, Icon }) => {
          const isActive = activeTab === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => onTabChange(key)}
              aria-current={isActive ? 'page' : undefined}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                paddingTop: 6,
                position: 'relative',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                minHeight: 44,
              }}
            >
              {isActive && (
                <div style={{
                  position: 'absolute',
                  top: -11,
                  width: 24,
                  height: 3,
                  background: c.ink,
                  borderRadius: 2,
                }} />
              )}
              <Icon active={isActive} />
              <span style={{
                fontFamily: 'var(--theme-font-mono)',
                fontSize: 10.5,
                letterSpacing: '1.5px',
                textTransform: 'uppercase',
                color: isActive ? c.ink : c.inkLight,
                fontWeight: isActive ? 700 : 400,
              }}>{label}</span>
            </button>
          )
        })}
      </nav>
    )
  }

  // Theme A: hex active indicator
  return (
    <nav className="bg-white border-t border-amber-100 flex">
      {TABS.map(({ key, label, emoji }) => {
        const isActive = activeTab === key
        return (
          <button
            key={key}
            type="button"
            onClick={() => onTabChange(key)}
            aria-current={isActive ? 'page' : undefined}
            className="flex-1 flex flex-col items-center py-2 gap-0.5 text-xs font-medium transition-colors"
            style={{ color: isActive ? c.navActiveColor : c.navInactiveColor, minHeight: 44 }}
          >
            <div style={{ position: 'relative', width: 40, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {isActive && (
                <div aria-hidden="true" style={{
                  position: 'absolute',
                  inset: 0,
                  background: c.navHex,
                  clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                }} />
              )}
              <span aria-hidden="true" style={{ position: 'relative', fontSize: 18, filter: isActive ? 'none' : 'grayscale(0.2) opacity(0.6)' }}>
                {emoji}
              </span>
            </div>
            {label}
          </button>
        )
      })}
    </nav>
  )
})

export default BottomNav
