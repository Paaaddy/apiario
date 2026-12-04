import { useState } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { useTheme } from '../hooks/useTheme'
import { strings as s } from '../i18n/strings'
import { themeColors } from '../utils/themeTokens'
import InspectionCard from '../components/InspectionCard'
import InspectionForm from '../components/InspectionForm'
import SectionLabel from '../components/SectionLabel'
import { colonyMetricSeries } from '../utils/inspectionHistory'
import { buildColonyReport } from '../utils/colonyReport'
import { shareOrCopy } from '../utils/share'

const SHARE_FEEDBACK_ROWS_MAX = 14

function buildSparklinePoints(values, w, h, pad) {
  const span = values.length === 1 ? 1 : values.length - 1
  return values.map((d, i) => ({
    x: (i / span) * w,
    y: pad + ((d.value - d.min) / (d.max - d.min || 1)) * (h - 2 * pad),
  }))
}

function Sparkline({ data, min, max, strokeColor }) {
  const w = 140
  const h = 36
  const pad = 4

  const points = buildSparklinePoints(data.map(d => ({ value: d.value, min, max })), w, h, pad)
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${(h - p.y).toFixed(1)}`).join(' ')
  const last = points[points.length - 1]

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
      <path d={path} fill="none" stroke={strokeColor} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last.x.toFixed(1)} cy={(h - last.y).toFixed(1)} r={3} fill={strokeColor} />
    </svg>
  )
}

function ShareStatusFeedback({ feedback, colors, t }) {
  const hasContent = feedback != null
  return (
    <div role="status" aria-live="polite" style={{ marginBottom: hasContent ? 16 : 0 }}>
      {feedback?.status === 'copied' && (
        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: colors.done }}>{t(s.share_status_copied)}</p>
      )}
      {feedback?.status === 'unsupported' && (
        <>
          <p style={{ margin: '0 0 8px', fontSize: 13, color: colors.ink }}>{t(s.share_status_unsupported)}</p>
          <textarea
            readOnly
            aria-label={t(s.share_status_text_label)}
            value={feedback.report}
            rows={Math.min(feedback.report.split('\n').length, SHARE_FEEDBACK_ROWS_MAX)}
            onFocus={(event) => event.target.select()}
            style={{ width: '100%', boxSizing: 'border-box', padding: 10, borderRadius: 10, border: `1px solid ${colors.border}`, background: colors.formInputBg, color: colors.ink, fontFamily: 'inherit', fontSize: 13, resize: 'vertical' }}
          />
        </>
      )}
    </div>
  )
}

function SparklineCard({ label, data, min, max, strokeColor, lowerBetter, border, inkMid, mono }) {
  const { t } = useLanguage()
  return (
    <div style={{ flex: '1 1 0', minWidth: 150, padding: '12px', borderRadius: 14, border: `1px solid ${border}`, background: 'transparent' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
        <p style={{ margin: 0, fontSize: 11, fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: inkMid, fontFamily: mono ? 'var(--theme-font-mono)' : undefined }}>
          {label}
        </p>
        <span style={{ fontSize: 9, color: inkMid, opacity: 0.6 }}>{t(lowerBetter ? s.sparkline_lower : s.sparkline_higher)}</span>
      </div>
      {data.length >= 2 ? (
        <Sparkline data={data} min={min} max={max} strokeColor={strokeColor} />
      ) : (
        <p style={{ margin: '8px 0 0', fontSize: 12, color: inkMid, opacity: 0.5 }}>{t(s.sparkline_not_enough)}</p>
      )}
    </div>
  )
}

export default function ColonyDetail({ colonyRecord, colonies = [], onBack, onUpdateInspection, onDeleteInspection }) {
  const { t, locale } = useLanguage()
  const { theme } = useTheme()
  const [editTarget, setEditTarget] = useState(null)
  const [shareFeedback, setShareFeedback] = useState(null)

  const c = themeColors(theme)
  const bg = c.formBg
  const ink = c.formInk
  const inkMid = c.formInkMid
  const border = c.border

  function handleSaveEdit(data) {
    return onUpdateInspection?.(editTarget.id, data)
  }

  const report = buildColonyReport(colonyRecord, { locale })
  // Feedback is about the report it was produced for; once the record changes
  // underneath it, the message is no longer accurate and is not shown.
  const visibleFeedback = shareFeedback?.report === report ? shareFeedback : null

  async function handleShareStatus() {
    const result = await shareOrCopy({ text: report })
    if (result.status === 'shared' || result.status === 'cancelled') {
      setShareFeedback(null)
      return
    }
    setShareFeedback({ status: result.status, report })
  }

  // Bounds, labels and points all come off the record: this screen renders a
  // colony record, it does not derive one.
  const metricSeries = colonyMetricSeries(colonyRecord)
  const displayColony = colonyRecord?.colony
  const historyNewestFirst = colonyRecord?.history ?? []
  const totalHarvest = colonyRecord?.totalHarvestKg ?? 0

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: bg, color: ink, position: 'relative' }}>
      <div style={{ padding: '16px', borderBottom: `1px solid ${border}`, display: 'flex', alignItems: 'center', gap: 12, background: bg, position: 'sticky', top: 0, zIndex: 1 }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: inkMid, padding: 4 }}>←</button>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, fontFamily: 'var(--theme-font-head)' }}>{displayColony.name}</h2>
        <button
          type="button"
          onClick={handleShareStatus}
          style={{ marginLeft: 'auto', minHeight: 44, background: c.addBtnBg, color: c.addBtnClr, border: 'none', borderRadius: 10, padding: '6px 12px', fontSize: 13, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
        >
          {t(s.colony_share_status)}
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
        <ShareStatusFeedback feedback={visibleFeedback} colors={{ ink, border, done: c.done, formInputBg: c.formInputBg }} t={t} />
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <div style={{ flex: 1, padding: '12px', borderRadius: 14, border: `1px solid ${border}`, background: 'transparent' }}>
              <p style={{ margin: '0 0 4px', fontSize: 12, color: inkMid, fontWeight: 600, textTransform: 'uppercase' }}>{t(s.colony_total_harvest)}</p>
              <p style={{ margin: 0, fontSize: 20, fontWeight: 700, color: ink }}>{totalHarvest.toFixed(1)} {t(s.colony_harvest_unit)}</p>
            </div>
            <div style={{ flex: 1, padding: '12px', borderRadius: 14, border: `1px solid ${border}`, background: 'transparent' }}>
              <p style={{ margin: '0 0 4px', fontSize: 12, color: inkMid, fontWeight: 600, textTransform: 'uppercase' }}>{t(s.colony_inspections_count)}</p>
              <p style={{ margin: 0, fontSize: 20, fontWeight: 700, color: ink }}>{historyNewestFirst.length}</p>
            </div>
          </div>

          {displayColony.notes && (
            <div style={{ padding: '12px', borderRadius: 14, border: `1px solid ${border}`, background: 'transparent', fontSize: 14, color: inkMid, fontStyle: 'italic' }}>
              {displayColony.notes}
            </div>
          )}
        </div>

        <SectionLabel text={t(s.insp_history)} color={inkMid} mono={theme === 'b'} />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12, marginBottom: 20 }}>
          {metricSeries.map(cfg => {
            const data = cfg.points
            const strokeColor = cfg.key === 'varroa' ? '#d44' : c.accent
            return (
              <SparklineCard
                key={cfg.key}
                label={t(s[cfg.labelKey])}
                data={data}
                min={cfg.min}
                max={cfg.max}
                strokeColor={strokeColor}
                lowerBetter={cfg.lowerBetter}
                border={border}
                inkMid={inkMid}
                mono={theme === 'b'}
              />
            )
          })}
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {historyNewestFirst.length > 0 ? (
            historyNewestFirst.map(insp => (
              <InspectionCard
                key={insp.id}
                inspection={insp}
                colonyName={displayColony.name}
                onEdit={setEditTarget}
                onDelete={onDeleteInspection}
              />
            ))
          ) : (
            <p style={{ textAlign: 'center', color: inkMid, fontSize: 14, marginTop: 20 }}>{t(s.insp_no_history)}</p>
          )}
        </div>
      </div>

      {editTarget && (
        <InspectionForm
          colonies={colonies}
          initial={editTarget}
          onSave={handleSaveEdit}
          onClose={() => setEditTarget(null)}
        />
      )}
    </div>
  )
}
