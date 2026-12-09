import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { getIndustry } from '../../electron/services/dataset'
import { SuppliersPage } from './SuppliersPage'

vi.mock('@/api/client', () => ({ api: { openExternal: vi.fn() } }))

describe('SuppliersPage', () => {
  it('shows Heidelberg Instruments and filters its machine portfolio', () => {
    const { suppliers, supplierMachines } = getIndustry().dataset
    render(<SuppliersPage suppliers={suppliers} machines={supplierMachines}/>)

    expect(screen.getByText('Heidelberg Instruments')).toBeTruthy()
    expect(screen.getByText('MLA 150')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /^Industrial/ }))
    const portfolio = screen.getByText(/Heidelberg Instruments · machine portfolio/).closest('section')!
    expect(within(portfolio).queryByText('µMLA')).toBeNull()
    expect(within(portfolio).getByText('MLA 300')).toBeTruthy()
  })

  it('searches applications and opens a machine detail', () => {
    const { suppliers, supplierMachines } = getIndustry().dataset
    render(<SuppliersPage suppliers={suppliers} machines={supplierMachines}/>)

    fireEvent.change(screen.getByRole('textbox', { name: 'Search machines' }), { target: { value: 'quantum' } })
    const portfolio = screen.getByText(/Heidelberg Instruments · machine portfolio/).closest('section')!
    fireEvent.click(within(portfolio).getByText('NanoFrazor'))
    expect(screen.getByText('sub-2 nm')).toBeTruthy()
  })

  it('formats the selected machine verification date for display', () => {
    const { suppliers, supplierMachines } = getIndustry().dataset
    const machine = supplierMachines[0]
    render(<SuppliersPage suppliers={suppliers} machines={supplierMachines}/>)
    expect(screen.queryByText(new RegExp(`Reviewed ${machine.lastVerifiedAt}`))).toBeNull()
    expect(screen.getByText(/Reviewed \d{2} \w{3} \d{4}/)).toBeTruthy()
  })
})
