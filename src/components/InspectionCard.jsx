import { useState } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { useTheme } from '../hooks/useTheme'
import { strings as s } from '../i18n/strings'
import { themeColors } from '../utils/themeTokens'
import VarroaBadge from './VarroaBadge'

const QUEEN_EMOJI = { seen: '👑', eggs: '🥚', larvae: '🐛', not_seen: '❓' }
const QUEEN_LABEL_KEYS = { seen: s.insp_queen_seen, eggs: s.insp_queen_eggs, larvae: s.insp_queen_larvae, not_seen: s.insp_queen_not_seen }

function ScaleDots({ value }) {
  if (value == null) return null
  return (
    <span style={{ letterSpacing: 1 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} style={{ opacity: n <= value ? 1 : 0.22 }}>●</span>
      ))}
    </span>
  )
}

function DetailRow({ label, value, ink, inkMid, badge = null }) {
  return (
    <tr>
      <td style={{ fontSize: 12, color: inkMid, paddingBottom: 4, paddingRight: 12, whiteSpace: 'nowrap', verticalAlign: 'top' }}>{label}</td>
      <td style={{ fontSize: 13, color: ink, paddingBottom: 4 }}>
        {String(value)}
        {badge && <span style={{ marginLeft: 8 }}>{badge}</span>}
      </td>
    </tr>
  )
}

export default function InspectionCard({ inspection, colonyName, onEdit, onDelete }) {
  const { t } = useLanguage()
  const { theme } = useTheme()
  const [expanded, setExpanded] = useState(false)

  const c      = themeColors(theme)
  const bg     = c.inspectionCardBg
  const ink    = c.ink
  const inkMid = c.inkMid
  const border = c.cardBorder

  const queenEmoji = QUEEN_EMOJI[inspection.queenStatus] ?? '❓'
  const queenLabelKey = QUEEN_LABEL_KEYS[inspection.queenStatus]
  const dateLabel = typeof inspection.date === 'string' && inspection.date ? inspection.date : t(s.insp_date_unknown)

  const queenText = queenLabelKey ? `${t(s.insp_queen_label)}: ${t(queenLabelKey)}` : null
  return (
    <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: 14, marginBottom: 10, overflow: 'hidden' }}>
      {/* compact summary row — tap to expand */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
        aria-expanded={expanded}
      >
        <span aria-hidden="true" style={{ fontSize: 20 }}>{queenEmoji}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: ink }}>{dateLabel}</p>
          {colonyName && (
            <p style={{ margin: '2px 0 0', fontSize: 12, color: inkMid }}>{colonyName}</p>
          )}
          {queenText && (
            <p style={{ margin: '2px 0 0', fontSize: 12, color: inkMid }}>{queenText}</p>
          )}
          {/* Words, not emoji: three rows of dots mean nothing until each one is named. */}
          <div style={{ display: 'flex', columnGap: 12, rowGap: 2, marginTop: 4, flexWrap: 'wrap' }}>
            {inspection.broodPattern != null && (
              <span style={{ fontSize: 11, color: inkMid, whiteSpace: 'nowrap' }}>
                {t(s.insp_brood_label)} <ScaleDots value={inspection.broodPattern} />
              </span>
            )}
            {inspection.honeyStores != null && (
              <span style={{ fontSize: 11, color: inkMid, whiteSpace: 'nowrap' }}>
                {t(s.insp_honeystores_label)} <ScaleDots value={inspection.honeyStores} />
              </span>
            )}
            {inspection.population != null && (
              <span style={{ fontSize: 11, color: inkMid, whiteSpace: 'nowrap' }}>
                {t(s.insp_population_label)} <ScaleDots value={inspection.population} />
              </span>
            )}
          </div>
        </div>
        {/* No aria-label: the name is the words on the button, plus what a press does. */}
        <span className="sr-only"> — {t(expanded ? s.insp_card_collapse : s.insp_card_expand)}</span>
        <span aria-hidden="true" style={{ color: inkMid, fontSize: 14, flexShrink: 0 }}>{expanded ? '▲' : '▼'}</span>
      </button>

      {/* expanded detail */}
      {expanded && (
        <div style={{ padding: '0 14px 14px', borderTop: `1px solid ${border}` }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 10 }}>
            <tbody>
              {inspection.temperament && (
                <DetailRow
                  label={t(s.insp_temperament_label)}
                  value={t(s[`insp_temperament_${inspection.temperament}`])}
                  ink={ink}
                  inkMid={inkMid}
                />
              )}
              <DetailRow
                label={t(s.insp_varroa_label)}
                value={inspection.varroa != null ? inspection.varroa : t(s.insp_varroa_not_tested)}
                ink={ink}
                inkMid={inkMid}
                badge={<VarroaBadge value={inspection.varroa} date={inspection.date} />}
              />
              {inspection.treatment && (
                <DetailRow label={t(s.insp_treatment_label)} value={s[`insp_treatment_${inspection.treatment}`] ? t(s[`insp_treatment_${inspection.treatment}`]) : inspection.treatment} ink={ink} inkMid={inkMid} />
              )}
              {inspection.queenYear && (
                <DetailRow label={t(s.insp_queen_year_label)} value={inspection.queenYear} ink={ink} inkMid={inkMid} />
              )}
              {inspection.harvest != null && (
                <DetailRow label={t(s.insp_harvest_label)} value={`${inspection.harvest} ${t(s.colony_harvest_unit)}`} ink={ink} inkMid={inkMid} />
              )}
              {inspection.notes && (
                <DetailRow label={t(s.insp_notes_label)} value={inspection.notes} ink={ink} inkMid={inkMid} />
              )}
            </tbody>
          </table>

          <div style={{ display: 'flex', gap: 8, marginTop: 12, justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => onEdit(inspection)}
              style={{ fontSize: 12, color: inkMid, background: 'none', border: `1px solid ${border}`, borderRadius: 8, padding: '6px 12px', cursor: 'pointer' }}
            >
              {t(s.insp_edit_label)}
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(t(s.insp_delete_confirm))) onDelete(inspection.id)
              }}
              style={{ fontSize: 12, color: '#dc2626', background: 'none', border: '1px solid #fca5a5', borderRadius: 8, padding: '6px 12px', cursor: 'pointer' }}
            >
              {t(s.insp_delete)}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
