import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { LanguageProvider } from '../context/LanguageContext'
import { ThemeProvider } from '../context/ThemeContext'
import ColonyDetail from './ColonyDetail'
import { buildColonyRecord } from '../utils/inspectionHistory'

beforeEach(() => {
  localStorage.setItem('apiario-locale', 'en')
})
afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

function wrap(ui) {
  return render(<ThemeProvider><LanguageProvider>{ui}</LanguageProvider></ThemeProvider>)
}

const colony = { id: 'col-1', name: 'Apple Tree', notes: '', createdAt: '2026-01-01' }

const inspections = [
  { id: 'i1', colonyId: 'col-1', date: '2026-05-01', queenStatus: 'seen', varroa: 2, broodPattern: 3, population: 4, honeyStores: 3, harvest: 5 },
  { id: 'i2', colonyId: 'col-1', date: '2026-06-01', queenStatus: 'seen', varroa: 4, broodPattern: 4, population: 4, honeyStores: 3, harvest: 7.5 },
  { id: 'i3', colonyId: 'col-2', date: '2026-06-05', queenStatus: 'seen', varroa: 1, broodPattern: 2, population: 3, honeyStores: 2, harvest: 3 },
]

// ColonyDetail renders a colony record; the tests build real ones through the
// module rather than handing it a bare colony to derive from.
const record = buildColonyRecord(colony, inspections)
const singleRecord = buildColonyRecord(colony, [inspections[0]])
const emptyRecord = buildColonyRecord({ id: 'col-9', name: 'Empty Hive' }, inspections)

describe('ColonyDetail', () => {
  it('sums harvest and counts inspections for the selected colony only', () => {
    wrap(<ColonyDetail colonyRecord={record} onBack={vi.fn()} />)
    expect(screen.getByText('12.5 kg')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('shows the empty-history message when the colony has no inspections', () => {
    wrap(<ColonyDetail colonyRecord={emptyRecord} onBack={vi.fn()} />)
    expect(screen.getByText(/no inspections for this colony yet/i)).toBeInTheDocument()
    expect(screen.getByText('0.0 kg')).toBeInTheDocument()
  })

  it('shows "not enough data" for a sparkline with fewer than 2 points', () => {
    wrap(<ColonyDetail colonyRecord={singleRecord} onBack={vi.fn()} />)
    expect(screen.getAllByText('Not enough data').length).toBeGreaterThan(0)
  })

  it('calls onBack when the back button is clicked', () => {
    const onBack = vi.fn()
    wrap(<ColonyDetail colonyRecord={record} onBack={onBack} />)
    fireEvent.click(screen.getByText('←'))
    expect(onBack).toHaveBeenCalled()
  })

  it('opens the edit form and saves via onUpdateInspection', () => {
    const onUpdateInspection = vi.fn()
    wrap(
      <ColonyDetail
        colonyRecord={record}
        colonies={[colony]}
        onBack={vi.fn()}
        onUpdateInspection={onUpdateInspection}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: /2026-05-01/ }))
    fireEvent.click(screen.getByText('Edit'))
    expect(screen.getByText('Edit inspection')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Save'))
    expect(onUpdateInspection).toHaveBeenCalledWith('i1', expect.objectContaining({ date: '2026-05-01' }))
  })

  it('deletes an inspection via onDeleteInspection after confirm', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const onDeleteInspection = vi.fn()
    wrap(
      <ColonyDetail
        colonyRecord={record}
        onBack={vi.fn()}
        onDeleteInspection={onDeleteInspection}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: /2026-05-01/ }))
    fireEvent.click(screen.getByText('Delete'))
    expect(onDeleteInspection).toHaveBeenCalledWith('i1')
  })
})

describe('ColonyDetail share status', () => {
  const originalShare = globalThis.navigator.share
  const originalClipboard = globalThis.navigator.clipboard

  function setClipboard(value) {
    Object.defineProperty(globalThis.navigator, 'clipboard', { value, writable: true, configurable: true })
  }

  afterEach(() => {
    globalThis.navigator.share = originalShare
    setClipboard(originalClipboard)
  })

  it('hands the report to the native share sheet without extra feedback', async () => {
    const share = vi.fn(() => Promise.resolve())
    globalThis.navigator.share = share
    wrap(<ColonyDetail colonyRecord={record} onBack={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Share status' }))
    await waitFor(() => expect(share).toHaveBeenCalledTimes(1))
    expect(share).toHaveBeenCalledWith({ text: expect.stringContaining('Colony “Apple Tree”') })
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('stays silent when the user cancels the share sheet', async () => {
    const abort = Object.assign(new Error('cancel'), { name: 'AbortError' })
    globalThis.navigator.share = vi.fn(() => Promise.reject(abort))
    wrap(<ColonyDetail colonyRecord={record} onBack={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Share status' }))
    await waitFor(() => expect(globalThis.navigator.share).toHaveBeenCalled())
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('announces that the report was copied when only the clipboard is available', async () => {
    globalThis.navigator.share = undefined
    const writeText = vi.fn(() => Promise.resolve())
    setClipboard({ writeText })
    wrap(<ColonyDetail colonyRecord={record} onBack={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Share status' }))
    expect(await screen.findByText('Copied — paste it into your chat.')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Copied — paste it into your chat.')
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('Colony “Apple Tree”'))
  })

  it('shows the report in a selectable box when sharing is unsupported', async () => {
    globalThis.navigator.share = undefined
    setClipboard(undefined)
    wrap(<ColonyDetail colonyRecord={record} onBack={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Share status' }))
    expect(await screen.findByText(/Sharing is not available on this device/)).toBeInTheDocument()
    const box = screen.getByRole('textbox', { name: 'Status report to copy' })
    expect(box).toHaveAttribute('readonly')
    expect(box.value).toContain('Colony “Apple Tree”')
  })

  it('drops stale feedback once the colony record changes', async () => {
    globalThis.navigator.share = undefined
    setClipboard({ writeText: vi.fn(() => Promise.resolve()) })
    const { rerender } = wrap(<ColonyDetail colonyRecord={record} onBack={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Share status' }))
    await screen.findByText('Copied — paste it into your chat.')
    const changed = buildColonyRecord(colony, [...inspections, { id: 'i4', colonyId: 'col-1', date: '2026-06-20', varroa: 9 }])
    rerender(
      <ThemeProvider><LanguageProvider><ColonyDetail colonyRecord={changed} onBack={vi.fn()} /></LanguageProvider></ThemeProvider>
    )
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })
})
