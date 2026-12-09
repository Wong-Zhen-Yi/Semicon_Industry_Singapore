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
})
