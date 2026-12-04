import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LanguageProvider } from '../context/LanguageContext'
import { ThemeProvider } from '../context/ThemeContext'
import { shareOrCopy } from '../utils/share'
import YearReview from './YearReview'

vi.mock('../utils/share', () => ({ shareOrCopy: vi.fn() }))

const CURRENT_YEAR = new Date().getFullYear()
const PREVIOUS_YEAR = CURRENT_YEAR - 1

const colonies = [
  { id: 'c1', name: 'Linde', notes: '', createdAt: `${PREVIOUS_YEAR}-04-01` },
  { id: 'c2', name: 'Kirsche', notes: '', createdAt: `${PREVIOUS_YEAR}-04-01` },
]

// 'gone' is a colony that was removed after its inspections were recorded.
const inspections = [
  { schemaVersion: 1, id: 'a', colonyId: 'c1', date: `${CURRENT_YEAR}-05-03`, harvest: 12.5, varroa: 2, treatment: 'varroa', queenStatus: 'seen' },
  { schemaVersion: 1, id: 'b', colonyId: 'c2', date: `${CURRENT_YEAR}-06-14`, harvest: 7.5, varroa: 6, treatment: 'none', queenStatus: 'eggs' },
  { schemaVersion: 1, id: 'c', colonyId: 'gone', date: `${CURRENT_YEAR}-06-20`, harvest: 15, varroa: 4 },
  { schemaVersion: 1, id: 'd', colonyId: 'c1', date: `${PREVIOUS_YEAR}-07-01`, harvest: 30 },
]

const log = [
  { schemaVersion: 1, id: 't', type: 'task', taskId: 'x', taskName: { de: 'x', en: 'Check mites' }, completedAt: new Date(CURRENT_YEAR, 2, 20, 9).toISOString() },
]

beforeEach(() => { localStorage.setItem('apiario-locale', 'en') })
afterEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
})

function wrap(ui) {
  return render(<ThemeProvider><LanguageProvider>{ui}</LanguageProvider></ThemeProvider>)
}

function statTile(label) {
  return screen.getByText(label).closest('li')
}

describe('YearReview', () => {
  it('shows the harvest as the hero figure and the year\'s supporting stats', () => {
    wrap(<YearReview colonies={colonies} inspections={inspections} log={log} onBack={() => {}} />)

    expect(screen.getByText('35.0')).toBeInTheDocument()
    expect(statTile('Inspections')).toHaveTextContent('3')
    expect(statTile('Colonies inspected')).toHaveTextContent('3')
    expect(statTile('Treatments')).toHaveTextContent('1')
    expect(statTile('Queen sightings')).toHaveTextContent('1')
    expect(statTile('Tasks completed')).toHaveTextContent('1')
    expect(statTile('Busiest month')).toHaveTextContent('June')
    expect(statTile('Avg varroa')).toHaveTextContent('4.0')
  })

  it('names a removed colony as the top colony without dropping its harvest', () => {
    wrap(<YearReview colonies={colonies} inspections={inspections} log={log} onBack={() => {}} />)
    expect(screen.getByText('Top colony')).toBeInTheDocument()
    expect(screen.getByText(/Removed colony/)).toBeInTheDocument()
  })

  it('switches between years that hold data', async () => {
    const user = userEvent.setup()
    wrap(<YearReview colonies={colonies} inspections={inspections} log={log} onBack={() => {}} />)

    const previous = screen.getByRole('button', { name: String(PREVIOUS_YEAR) })
    expect(screen.getByRole('button', { name: String(CURRENT_YEAR) })).toHaveAttribute('aria-pressed', 'true')
    await user.click(previous)
    expect(previous).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('30.0')).toBeInTheDocument()
  })

  it('shows an empty state for a year with no data', () => {
    wrap(<YearReview colonies={colonies} inspections={[inspections[3]]} log={[]} onBack={() => {}} />)
    expect(screen.getByText(`Nothing recorded for ${CURRENT_YEAR} yet. Inspections and completed tasks appear here automatically.`)).toBeInTheDocument()
  })

  it('uses the inspection count as the hero when no harvest was recorded', async () => {
    const user = userEvent.setup()
    const noHarvest = [{ schemaVersion: 1, id: 'z', colonyId: 'c1', date: `${PREVIOUS_YEAR}-05-01`, harvest: null }]
    wrap(<YearReview colonies={colonies} inspections={noHarvest} log={[]} onBack={() => {}} />)
    await user.click(screen.getByRole('button', { name: String(PREVIOUS_YEAR) }))
    expect(screen.getByText('inspections', { selector: '[data-hero-label]' })).toBeInTheDocument()
  })

  it('shares a short summary and reports that it was copied', async () => {
    const user = userEvent.setup()
    shareOrCopy.mockResolvedValueOnce({ status: 'copied' })
    wrap(<YearReview colonies={colonies} inspections={inspections} log={log} onBack={() => {}} />)

    await user.click(screen.getByRole('button', { name: 'Share my year' }))

    expect(shareOrCopy).toHaveBeenCalledWith(expect.objectContaining({
      title: `My beekeeping year ${CURRENT_YEAR}`,
      text: expect.stringContaining('35.0 kg'),
    }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Copied'))
  })

  it('reports when sharing is not supported on the device', async () => {
    const user = userEvent.setup()
    shareOrCopy.mockResolvedValueOnce({ status: 'unsupported' })
    wrap(<YearReview colonies={colonies} inspections={inspections} log={log} onBack={() => {}} />)

    await user.click(screen.getByRole('button', { name: 'Share my year' }))

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Sharing is not supported on this device.'))
  })
})
