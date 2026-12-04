import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LanguageProvider } from '../context/LanguageContext'
import VarroaBadge from './VarroaBadge'

beforeEach(() => {
  localStorage.setItem('apiario-locale', 'en')
})
afterEach(() => {
  localStorage.clear()
})

function wrap(ui) {
  return render(<LanguageProvider>{ui}</LanguageProvider>)
}

describe('VarroaBadge', () => {
  it('renders nothing when the mite count was not measured', () => {
    const { container } = wrap(<VarroaBadge value={null} date="2026-06-01" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('names high and the pre-season threshold in its accessible name, not only in colour', () => {
    wrap(<VarroaBadge value={1.5} date="2027-02-10" />)
    expect(screen.getByRole('img', { name: 'High — High from 1 per 100 bees · pre-season Nov–Apr' })).toBeInTheDocument()
    expect(screen.getByText('High')).toBeInTheDocument()
  })

  it('shows the main-season threshold in summer', () => {
    wrap(<VarroaBadge value={2} date="2026-07-01" />)
    expect(screen.getByRole('img', { name: /Watch.*3 per 100 bees.*main season May–Oct/ })).toBeInTheDocument()
  })

  it('labels a count below half the threshold as in range', () => {
    wrap(<VarroaBadge value={0.5} date="2026-07-01" />)
    expect(screen.getByText('In range')).toBeInTheDocument()
  })

  it('renders German labels when the locale is German', () => {
    localStorage.setItem('apiario-locale', 'de')
    wrap(<VarroaBadge value={3} date="2026-06-01" />)
    expect(screen.getByText('Hoch')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Hoch ab 3 pro 100 Bienen/ })).toBeInTheDocument()
  })
})
