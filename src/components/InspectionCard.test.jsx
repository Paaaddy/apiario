import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LanguageProvider } from '../context/LanguageContext'
import { ThemeProvider } from '../context/ThemeContext'
import InspectionCard from './InspectionCard'

beforeEach(() => {
  localStorage.setItem('apiario-locale', 'en')
})
afterEach(() => {
  localStorage.clear()
})

function wrap(ui) {
  return render(<ThemeProvider><LanguageProvider>{ui}</LanguageProvider></ThemeProvider>)
}

describe('InspectionCard varroa traffic light', () => {
  it('shows the seasonal badge next to the mite count when expanded', async () => {
    const user = userEvent.setup()
    wrap(<InspectionCard inspection={{ id: 'i1', date: '2026-06-01', varroa: 4, queenStatus: 'seen' }} colonyName="Garden" onEdit={() => {}} onDelete={() => {}} />)
    await user.click(screen.getByRole('button', { name: /2026-06-01/ }))
    expect(screen.getByRole('img', { name: /High from 3 per 100 bees/ })).toBeInTheDocument()
  })

  it('does not show a badge when the varroa count was not tested', async () => {
    const user = userEvent.setup()
    wrap(<InspectionCard inspection={{ id: 'i2', date: '2026-06-01', varroa: null, queenStatus: 'seen' }} colonyName="Garden" onEdit={() => {}} onDelete={() => {}} />)
    await user.click(screen.getByRole('button', { name: /2026-06-01/ }))
    expect(screen.queryByRole('img', { name: /per 100 bees/ })).not.toBeInTheDocument()
    expect(screen.getByText('Not tested')).toBeInTheDocument()
  })
})
