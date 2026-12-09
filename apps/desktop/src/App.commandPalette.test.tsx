import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { getIndustry } from '../electron/services/dataset'
import { CommandPalette } from './App'

describe('CommandPalette', () => {
  it('opens the first match on Enter only when the query is non-empty', () => {
    const companies = getIndustry().dataset.companies
    const onCompany = vi.fn()
    const onQuery = vi.fn()
    const { rerender } = render(
      <CommandPalette companies={companies} query="" onQuery={onQuery} onClose={() => undefined} onCompany={onCompany}/>,
    )

    fireEvent.keyDown(screen.getByPlaceholderText('Search organisations and capabilities…'), { key: 'Enter' })
    expect(onCompany).not.toHaveBeenCalled()

    rerender(
      <CommandPalette companies={companies} query="Enlitho" onQuery={onQuery} onClose={() => undefined} onCompany={onCompany}/>,
    )
    fireEvent.keyDown(screen.getByPlaceholderText('Search organisations and capabilities…'), { key: 'Enter' })
    expect(onCompany).toHaveBeenCalledWith('enlitho')
  })

  it('moves the highlighted match with ArrowDown and opens it on Enter', () => {
    const companies = getIndustry().dataset.companies
    const matches = companies.filter((company) => `${company.name} ${company.summary} ${company.segments.join(' ')}`.toLowerCase().includes('global')).slice(0, 10)
    expect(matches.length).toBeGreaterThan(1)
    const onCompany = vi.fn()
    render(
      <CommandPalette companies={companies} query="Global" onQuery={() => undefined} onClose={() => undefined} onCompany={onCompany}/>,
    )
    const input = screen.getByPlaceholderText('Search organisations and capabilities…')
    const options = screen.getAllByRole('option')
    expect(options[0].getAttribute('aria-selected')).toBe('true')
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(options[1].getAttribute('aria-selected')).toBe('true')
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onCompany).toHaveBeenCalledWith(matches[1].id)
  })
})
