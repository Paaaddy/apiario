import { useState } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { useTheme } from '../hooks/useTheme'
import { strings as s } from '../i18n/strings'
import LanguageToggle from '../components/LanguageToggle'
import LogSection from './LogSection'
import ProfileSection from './ProfileSection'
import ColoniesSection from './ColoniesSection'
import ColonyDetail from './ColonyDetail'
import TreatmentRegister from './TreatmentRegister'
import InspectionTab from './InspectionTab'
import MyHiveTabStrip from '../components/MyHiveTabStrip'
import HexWatermark from '../components/HexWatermark'
import YearReview from '../components/YearReview'
import YearReviewEntry from '../components/YearReviewEntry'
import { themeColors } from '../utils/themeTokens'
import { useColonyRecords, useSelectedColonyRecord } from '../hooks/useColonyRecords'

export default function MyHiveScreen({
  profile,
  onUpdate,
  log = [],
  onAddEntry,
  onDeleteEntry,
  onAddColony,
  onUpdateColony,
  onRemoveColony,
  inspections = [],
  onAddInspection,
  onUpdateInspection,
  onDeleteInspection,
}) {
  const { t } = useLanguage()
  const { theme } = useTheme()
  const [activeTab, setActiveTab] = useState('colonies')
  const [selectedColonyId, setSelectedColonyId] = useState(null)
  const [isYearReviewOpen, setIsYearReviewOpen] = useState(false)
  const [isRegisterOpen, setIsRegisterOpen] = useState(false)

  const colonies = profile?.colonies ?? []
  const colonyRecords = useColonyRecords(colonies, inspections)
  const selectedColonyRecord = useSelectedColonyRecord(colonyRecords, selectedColonyId)

  function renderTabContent() {
    switch (activeTab) {
      case 'colonies':
        if (selectedColonyId && selectedColonyRecord) {
          return (
            <ColonyDetail
              colonyRecord={selectedColonyRecord}
              colonies={colonies}
              onBack={() => setSelectedColonyId(null)}
              onUpdateInspection={onUpdateInspection}
              onDeleteInspection={onDeleteInspection}
            />
          )
        }
        if (isYearReviewOpen) {
          return (
            <YearReview
              colonies={colonies}
              inspections={inspections}
              log={log}
              onBack={() => setIsYearReviewOpen(false)}
            />
          )
        }
        return (
          <>
            <YearReviewEntry onOpen={() => setIsYearReviewOpen(true)} />
            <ColoniesSection
              colonyRecords={colonyRecords}
              onAdd={onAddColony}
              onUpdate={onUpdateColony}
              onRemove={onRemoveColony}
              onAddInspection={onAddInspection}
              onSelectColony={setSelectedColonyId}
            />
          </>
        )
      case 'inspections': {
        if (isRegisterOpen) {
          return (
            <TreatmentRegister
              inspections={inspections}
              colonies={colonies}
              onBack={() => setIsRegisterOpen(false)}
            />
          )
        }
        const c = themeColors(theme)
        return (
          <>
            <button
              type="button"
              onClick={() => setIsRegisterOpen(true)}
              style={{ width: '100%', marginBottom: 12, padding: '10px 12px', borderRadius: 12, border: `1px dashed ${c.border}`, background: 'transparent', color: c.inkMid, fontSize: 13, fontWeight: 600, cursor: 'pointer', textAlign: 'left' }}
            >
              {t(s.treatment_register_title)} →
            </button>
            <InspectionTab
              inspections={inspections}
              colonies={colonies}
              onAdd={onAddInspection}
              onUpdate={onUpdateInspection}
              onDelete={onDeleteInspection}
            />
          </>
        )
      }
      case 'log':
        return (
          <LogSection
            log={log}
            onAddEntry={onAddEntry}
            onDeleteEntry={onDeleteEntry}
          />
        )
      case 'profile':
        return (
          <ProfileSection 
            profile={profile} 
            onUpdate={onUpdate} 
          />
        )
    }
  }

  if (theme === 'b') {
    const c = themeColors(theme)
    return (
      <div style={{ minHeight: '100%', background: c.bg }}>
        <div style={{ padding: '42px 24px 0', position: 'sticky', top: 0, zIndex: 20, background: c.bg, borderBottom: `1px solid ${c.rule}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <p style={{ margin: 0, fontFamily: 'var(--theme-font-mono)', fontSize: 10.5, letterSpacing: '2px', textTransform: 'uppercase', color: c.inkMid }}>
              {t(s.myhive_title)}
            </p>
            <LanguageToggle />
          </div>
          <h1 style={{ margin: '12px 0 4px', fontFamily: 'var(--theme-font-head)', fontSize: 38, fontWeight: 400, color: c.ink, letterSpacing: -0.3, lineHeight: 1 }}>
            🐝 <span style={{ fontStyle: 'italic' }}>{t(s.myhive_title)}.</span>
          </h1>
          <p style={{ margin: '0 0 0', fontSize: 13, color: c.inkMid, fontFamily: 'var(--theme-font-head)' }}>
            {t(s.myhive_subtitle)}
          </p>
          <MyHiveTabStrip activeTab={activeTab} onTabChange={setActiveTab} theme="b" />
        </div>
        <div style={{ padding: '16px 24px 80px' }}>
          {renderTabContent()}
        </div>
      </div>
    )
  }

  if (theme === 'c') {
    const c = themeColors(theme)
    const colonyCount = colonies.length
    return (
      <div style={{ minHeight: '100%', background: c.bg, position: 'relative' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 180, background: 'linear-gradient(180deg, rgba(245,166,35,0.35) 0%, transparent 100%)', pointerEvents: 'none' }} />
        <div style={{ position: 'sticky', top: 0, zIndex: 20, background: 'rgba(250,246,238,0.95)', backdropFilter: 'blur(8px)' }}>
          <div style={{ position: 'relative', padding: '42px 22px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: c.ink }}>
              {t(s.myhive_title)}
            </span>
            <LanguageToggle />
          </div>
          <div style={{ position: 'relative', padding: '10px 22px 0' }}>
            <h1 style={{ margin: 0, fontFamily: '"Playfair Display", serif', fontSize: 48, lineHeight: 0.95, fontWeight: 700, color: c.ink, letterSpacing: -1 }}>
              🐝 <span style={{ fontStyle: 'italic', fontWeight: 400 }}>{t(s.myhive_title)}.</span>
            </h1>
            <p style={{ margin: '8px 0 0', fontSize: 13, color: c.inkMid }}>
              {t(colonyCount === 1 ? s.myhive_colony_count_one : s.myhive_colony_count_other).replace('{n}', String(colonyCount))} · {t(s.myhive_subtitle)}
            </p>
          </div>
          <div style={{ padding: '0 22px' }}>
            <MyHiveTabStrip activeTab={activeTab} onTabChange={setActiveTab} theme="c" />
          </div>
        </div>
        <div style={{ padding: '16px 22px 80px' }}>
          {renderTabContent()}
        </div>
      </div>
    )
  }

  // Theme A: Honeycomb
  return (
    <div className="relative flex flex-col min-h-full">
      <div className="bg-honey px-6 pt-10 pb-0 sticky top-0 z-20 border-b border-honey-dark/20 shadow-xs shadow-honey-dark/20" style={{ overflow: 'hidden' }}>
        <HexWatermark />
        <div className="relative flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="font-serif text-2xl font-bold text-brown">🐝 {t(s.myhive_title)}</h1>
            <p className="text-brown-light text-sm mt-1">{t(s.myhive_subtitle)}</p>
          </div>
          <LanguageToggle />
        </div>
        <div className="relative">
          <MyHiveTabStrip activeTab={activeTab} onTabChange={setActiveTab} theme="a" />
        </div>
      </div>

      <div className="px-4 pt-6 pb-20">
        {renderTabContent()}
      </div>
    </div>
  )
}
