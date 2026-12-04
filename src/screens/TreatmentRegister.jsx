import { useState } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { useTheme } from '../hooks/useTheme'
import { strings as s } from '../i18n/strings'
import { themeColors } from '../utils/themeTokens'
import { localDateString, parseInspectionDate } from '../utils/inspectionHistory'
import {
  buildTreatmentCsv,
  buildTreatmentRows,
  treatmentCsvFilename,
  treatmentRegisterYears,
} from '../utils/treatmentRegister'

function downloadCsv(filename, text) {
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function currentYear() {
  return parseInspectionDate(localDateString())?.getFullYear() ?? new Date().getFullYear()
}

export default function TreatmentRegister({ inspections = [], colonies = [], onBack }) {
  const { t, locale } = useLanguage()
  const { theme } = useTheme()
  const years = treatmentRegisterYears(inspections)
  const [selectedYear, setSelectedYear] = useState(null)

  const c = themeColors(theme)
  // Default to the newest year with records; a stale selection falls back the same way.
  const activeYear = years.includes(selectedYear) ? selectedYear : (years[0] ?? null)
  const rows = buildTreatmentRows(inspections, colonies, { year: activeYear, locale, t })
  const exportYear = activeYear ?? currentYear()

  function handleExport() {
    downloadCsv(treatmentCsvFilename(exportYear), buildTreatmentCsv(rows, { t }))
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: c.formBg, color: c.formInk }}>
      <div style={{ padding: '16px', borderBottom: `1px solid ${c.border}`, display: 'flex', alignItems: 'center', gap: 12, background: c.formBg, position: 'sticky', top: 0, zIndex: 1 }}>
        <button
          type="button"
          onClick={onBack}
          aria-label={t(s.treatment_register_back)}
          style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: c.formInkMid, padding: 4 }}
        >
          ←
        </button>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, fontFamily: 'var(--theme-font-head)' }}>{t(s.treatment_register_title)}</h2>
      </div>

      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <p style={{ margin: 0, fontSize: 12, lineHeight: 1.5, color: c.formInkMid }}>{t(s.treatment_register_note)}</p>

        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
          {years.length > 1 ? (
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: c.formInkMid }}>
              {t(s.treatment_register_year)}
              <select
                value={activeYear ?? ''}
                onChange={(event) => setSelectedYear(Number(event.target.value))}
                style={{ padding: '6px 10px', borderRadius: 8, border: `1px solid ${c.border}`, background: c.formInputBg, color: c.formInk, fontSize: 14 }}
              >
                {years.map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </label>
          ) : <span />}

          <button
            type="button"
            onClick={handleExport}
            disabled={rows.length === 0}
            style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: c.addBtnBg, color: c.addBtnClr, fontSize: 13, fontWeight: 700, cursor: rows.length === 0 ? 'not-allowed' : 'pointer', opacity: rows.length === 0 ? 0.5 : 1 }}
          >
            {t(s.treatment_register_export)}
          </button>
        </div>

        {rows.length === 0 ? (
          <p style={{ margin: '24px 0', fontSize: 14, color: c.formInkMid, textAlign: 'center' }}>{t(s.treatment_register_empty)}</p>
        ) : (
          <ul aria-label={t(s.treatment_register_title)} style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {rows.map((row) => (
              <li key={row.id} style={{ padding: '10px 12px', borderRadius: 12, border: `1px solid ${c.border}`, background: 'transparent' }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700 }}>
                  {row.date || t(s.insp_date_unknown)} · {row.colonyName}
                </p>
                <p style={{ margin: '2px 0 0', fontSize: 13, color: c.formInkMid }}>
                  {row.treatment}{row.varroa !== '' && ` · ${t(s.insp_varroa_label)}: ${row.varroa}`}
                </p>
                {row.notes && <p style={{ margin: '4px 0 0', fontSize: 12, color: c.formInkMid }}>{row.notes}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
