import { useState } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { strings as s } from '../i18n/strings'
import InspectionForm from '../components/InspectionForm'
import { useDraftProtection } from '../hooks/useDraftProtection'
import { colonyDeleteConfirmText, lastInspectedLabel } from '../utils/inspectionHistory'
import { latestVarroaMeasurement } from '../utils/varroaStatus'
import VarroaBadge from '../components/VarroaBadge'

export default function ColoniesSection({
  colonyRecords = [],
  onAdd,
  onUpdate,
  onRemove,
  onAddInspection,
  onSelectColony,
}) {
  const { t } = useLanguage()
  const { markDraft: markAddDraft, clearDraft: clearAddDraft } = useDraftProtection()
  const { markDraft: markEditDraft, clearDraft: clearEditDraft } = useDraftProtection()
  const colonyList = colonyRecords.map((record) => record.colony)

  const [isAdding, setIsAdding] = useState(false)
  const [draftName, setDraftName] = useState('')
  const [draftNotes, setDraftNotes] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editNotes, setEditNotes] = useState('')
  const [inspectColonyId, setInspectColonyId] = useState(null)

  function submitAdd() {
    const name = draftName.trim()
    if (!name) return
    onAdd?.(name, draftNotes.trim())
    setDraftName('')
    setDraftNotes('')
    setIsAdding(false)
    clearAddDraft()
  }

  function cancelAdd() {
    clearAddDraft()
    setDraftName('')
    setDraftNotes('')
    setIsAdding(false)
  }

  function beginEdit(colony) {
    clearEditDraft()
    setEditingId(colony.id)
    setEditName(colony.name)
    setEditNotes(colony.notes ?? '')
  }

  function submitEdit() {
    const name = editName.trim()
    if (!name) return
    onUpdate?.(editingId, { name, notes: editNotes.trim() })
    setEditingId(null)
    clearEditDraft()
  }

  function cancelEdit() {
    clearEditDraft()
    setEditingId(null)
    setEditName('')
    setEditNotes('')
  }

  function handleRemove(record) {
    if (window.confirm(colonyDeleteConfirmText(record, t, s))) {
      onRemove?.(record.colony.id)
    }
  }

  const inspectTarget = inspectColonyId
    ? colonyList.find((c) => c.id === inspectColonyId) ?? null
    : null

  return (
    <section className="mb-8">
      <h2 className="font-serif text-base font-semibold text-brown mb-3">
        {t(s.colonies_title)}
      </h2>

      {colonyList.length === 0 && !isAdding && (
        <p className="text-sm text-brown-mid mb-3">{t(s.colonies_empty)}</p>
      )}

      <ul className="flex flex-col gap-2 mb-3">
        {colonyRecords.map((record) => {
          const colony = record.colony
          const varroaMeasurement = latestVarroaMeasurement(record.history)
          return editingId === colony.id ? (
            <li
              key={colony.id}
              onChangeCapture={markEditDraft}
              className="bg-white border border-honey rounded-xl p-3 shadow-xs"
            >
              <input
                type="text"
                maxLength={100}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder={t(s.colonies_name_placeholder)}
                className="w-full border border-amber-200 rounded-lg px-3 py-2 text-sm"
                aria-label={t(s.colonies_name_placeholder)}
              />
              <textarea
                maxLength={300}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder={t(s.colonies_notes_placeholder)}
                rows={2}
                className="w-full mt-2 border border-amber-200 rounded-lg px-3 py-2 text-sm resize-none"
                aria-label={t(s.colonies_notes_placeholder)}
              />
              <div className="mt-2 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="text-brown-mid font-medium px-3 py-1.5 text-sm"
                >
                  {t(s.colonies_cancel)}
                </button>
                <button
                  type="button"
                  onClick={submitEdit}
                  className="bg-honey text-brown font-semibold rounded-lg px-3 py-1.5 text-sm"
                >
                  {t(s.colonies_save)}
                </button>
              </div>
            </li>
          ) : (
            <li
              key={colony.id}
              onClick={() => onSelectColony(colony.id)}
              className="bg-white border border-amber-100 rounded-xl p-3 shadow-xs cursor-pointer hover:border-honey transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif text-base font-semibold text-brown truncate">
                    🐝 {colony.name}
                  </h3>
                  {colony.notes && (
                    <p className="mt-1 text-sm text-brown-mid leading-relaxed">
                      {colony.notes}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-brown-mid">
                    {t(s.insp_last_inspected)}: {lastInspectedLabel(record.lastInspected, t, s)}
                  </p>
                  {varroaMeasurement && (
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-brown-mid">
                      <span>{t(s.insp_varroa_label)}: {varroaMeasurement.varroa} · {varroaMeasurement.date}</span>
                      <VarroaBadge value={varroaMeasurement.varroa} date={varroaMeasurement.date} />
                    </p>
                  )}
                  {colony.createdAt && (
                    <p className="mt-0.5 text-xs text-brown-mid">
                      {t(s.colonies_created_on)} {colony.createdAt}
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-1 shrink-0 items-end">
                   {onAddInspection && (
                     <button
                       type="button"
                       onClick={(e) => {
                         e.stopPropagation()
                         setInspectColonyId(colony.id)
                       }}
                       className="text-xs font-semibold text-honey bg-brown rounded-lg px-3 min-h-11"
                     >
                       {t(s.insp_add_button)}
                     </button>
                   )}
                   <div className="flex items-center -mr-2">
                   <button
                     type="button"
                     onClick={(e) => {
                       e.stopPropagation()
                       beginEdit(colony)
                     }}
                     className="text-xs text-brown-mid underline min-h-11 px-2"
                   >
                     {t(s.colonies_edit)}
                   </button>
                   <button
                     type="button"
                     onClick={(e) => {
                       e.stopPropagation()
                       handleRemove(record)
                     }}
                     className="text-xs text-red-700 underline min-h-11 px-2"
                   >
                     {t(s.colonies_delete)}
                   </button>
                   </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      {isAdding ? (
        <div onChangeCapture={markAddDraft} className="bg-white border border-honey rounded-xl p-3 shadow-xs">
          <input
            type="text"
            maxLength={100}
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            placeholder={t(s.colonies_name_placeholder)}
            className="w-full border border-amber-200 rounded-lg px-3 py-2 text-sm"
            aria-label={t(s.colonies_name_placeholder)}
            autoFocus
          />
          <textarea
            maxLength={300}
            value={draftNotes}
            onChange={(e) => setDraftNotes(e.target.value)}
            placeholder={t(s.colonies_notes_placeholder)}
            rows={2}
            className="w-full mt-2 border border-amber-200 rounded-lg px-3 py-2 text-sm resize-none"
            aria-label={t(s.colonies_notes_placeholder)}
          />
          <div className="mt-2 flex gap-2 justify-end">
            <button
              type="button"
              onClick={cancelAdd}
              className="text-brown-mid font-medium px-3 py-1.5 text-sm"
            >
              {t(s.colonies_cancel)}
            </button>
            <button
              type="button"
              onClick={submitAdd}
              className="bg-honey text-brown font-semibold rounded-lg px-3 py-1.5 text-sm"
            >
              {t(s.colonies_save)}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="w-full border border-dashed border-amber-300 rounded-xl py-3 text-sm font-medium text-brown-mid"
        >
          {t(s.colonies_add_button)}
        </button>
      )}

      {inspectColonyId && (
        <InspectionForm
          colonies={inspectTarget ? [inspectTarget] : colonyList}
          initial={inspectTarget ? { colonyId: inspectColonyId } : null}
          onSave={(data) => {
            return onAddInspection?.(data)
          }}
          onClose={() => setInspectColonyId(null)}
        />
      )}
    </section>
  )
}
