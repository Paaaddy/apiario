import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LanguageProvider } from '../context/LanguageContext'
import { ThemeProvider } from '../context/ThemeContext'
import TreatmentRegister from './TreatmentRegister'

beforeEach(() => { localStorage.setItem('apiario-locale', 'en') })
afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

function wrap(ui) {
  return render(<ThemeProvider><LanguageProvider>{ui}</LanguageProvider></ThemeProvider>)
}

const colonies = [
  { id: 'c1', name: 'Apple tree', notes: '', createdAt: '2026-01-01' },
  { id: 'c2', name: 'Birch', notes: '', createdAt: '2026-01-01' },
]

const inspections = [
  { id: 'i1', colonyId: 'c1', date: '2026-07-10', treatment: 'varroa', varroa: 2.5, notes: 'Oxalic acid, 3 g' },
  { id: 'i2', colonyId: 'c2', date: '2026-08-01', treatment: 'feeding' },
  { id: 'i3', colonyId: 'c1', date: '2026-08-02', treatment: 'none' },
  { id: 'i4', colonyId: 'gone', date: '2025-05-20', treatment: 'Thymovar', notes: 'Batch 42' },
]

describe('TreatmentRegister', () => {
  it('explains that treatments come from inspections when there are none', () => {
    wrap(<TreatmentRegister inspections={[]} colonies={colonies} onBack={() => {}} />)
    expect(screen.getByText(/no treatments yet/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /export csv/i })).toBeDisabled()
  })

  it('shows the Bestandsbuch note about extra legal fields', () => {
    wrap(<TreatmentRegister inspections={inspections} colonies={colonies} onBack={() => {}} />)
    expect(screen.getByText(/legal bestandsbuch/i)).toBeInTheDocument()
    expect(screen.getByText(/batch number/i)).toBeInTheDocument()
  })

  it('lists recorded treatments for the newest year with colony, label, varroa and notes', () => {
    wrap(<TreatmentRegister inspections={inspections} colonies={colonies} onBack={() => {}} />)
    const list = screen.getByRole('list', { name: /treatment register/i })
    const rows = within(list).getAllByRole('listitem')
    expect(rows).toHaveLength(2)
    expect(rows[0]).toHaveTextContent('2026-08-01')
    expect(rows[0]).toHaveTextContent('Birch')
    expect(rows[0]).toHaveTextContent('Feeding')
    expect(rows[1]).toHaveTextContent('Apple tree')
    expect(rows[1]).toHaveTextContent('Varroa treatment')
    expect(rows[1]).toHaveTextContent('2.5')
    expect(rows[1]).toHaveTextContent('Oxalic acid, 3 g')
    expect(screen.queryByText(/Batch 42/)).not.toBeInTheDocument()
  })

  it('keeps a removed colony\'s treatments under a fallback label', async () => {
    const user = userEvent.setup()
    wrap(<TreatmentRegister inspections={inspections} colonies={colonies} onBack={() => {}} />)
    await user.selectOptions(screen.getByLabelText(/^year$/i), '2025')
    const rows = within(screen.getByRole('list', { name: /treatment register/i })).getAllByRole('listitem')
    expect(rows).toHaveLength(1)
    expect(rows[0]).toHaveTextContent('Removed colony')
    expect(rows[0]).toHaveTextContent('Thymovar')
  })

  it('filters rows by the selected year', async () => {
    const user = userEvent.setup()
    wrap(<TreatmentRegister inspections={inspections} colonies={colonies} onBack={() => {}} />)
    const yearSelect = screen.getByLabelText(/^year$/i)
    expect(within(yearSelect).getAllByRole('option').map((option) => option.value)).toEqual(['2026', '2025'])
    await user.selectOptions(yearSelect, '2025')
    expect(screen.queryByText('Feeding')).not.toBeInTheDocument()
    expect(screen.getByText('Thymovar')).toBeInTheDocument()
  })

  it('downloads the year-named CSV through a Blob object URL', async () => {
    const user = userEvent.setup()
    const createObjectURL = vi.fn(() => 'blob:treatments')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL }))
    const clicked = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click() {
      clicked.push({ href: this.href, download: this.download })
    })

    wrap(<TreatmentRegister inspections={inspections} colonies={colonies} onBack={() => {}} />)
    await user.click(screen.getByRole('button', { name: /export csv/i }))

    expect(createObjectURL).toHaveBeenCalledTimes(1)
    const blob = createObjectURL.mock.calls[0][0]
    expect(blob.type).toBe('text/csv;charset=utf-8')
    const bytes = new Uint8Array(await blob.arrayBuffer())
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf])
    const text = await blob.text()
    expect(text).toContain('Date,Colony,Treatment,Varroa / 100 bees,Notes')
    expect(text).toContain('"Oxalic acid, 3 g"')
    expect(clicked).toEqual([{ href: 'blob:treatments', download: 'apiario-treatments-2026.csv' }])
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:treatments')
    vi.unstubAllGlobals()
  })

  it('calls onBack from the back control', async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()
    wrap(<TreatmentRegister inspections={inspections} colonies={colonies} onBack={onBack} />)
    await user.click(screen.getByRole('button', { name: /back to inspections/i }))
    expect(onBack).toHaveBeenCalledTimes(1)
  })
})
