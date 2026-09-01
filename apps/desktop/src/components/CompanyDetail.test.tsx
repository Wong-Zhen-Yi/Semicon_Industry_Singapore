import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CompanyDetail } from './CompanyDetail'
import { getDataset } from '../../electron/services/dataset'

Object.defineProperty(window, 'api', { value: { openExternal: vi.fn() }, writable: true })

describe('CompanyDetail', () => {
  it('shows evidence and emits a local shortlist mutation', () => {
    const dataset = getDataset()
    const company = dataset.companies.find((entry) => entry.id === 'a-star-institute-of-microelectronics')!
    const onSave = vi.fn()
    render(<CompanyDetail company={company} dataset={dataset} onSave={onSave} onClose={() => undefined}/>)
    expect(screen.getByText(/Industry-grade microelectronics R&D/)).toBeTruthy()
    fireEvent.click(screen.getByLabelText('Shortlisted'))
    fireEvent.change(screen.getByPlaceholderText(/Qualification notes/), { target: { value: 'Discuss direct-write prototyping workflow.' } })
    fireEvent.click(screen.getByText('Save prospect record'))
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ companyId: company.id, shortlisted: true, notes: 'Discuss direct-write prototyping workflow.' }))
  })

  it('saves a company as an active relationship', () => {
    const dataset = getDataset()
    const company = dataset.companies[0]
    const onSave = vi.fn()
    render(<CompanyDetail company={company} dataset={dataset} onSave={onSave} onClose={() => undefined}/>)

    fireEvent.change(screen.getByLabelText('Relationship status'), { target: { value: 'working-with' } })
    fireEvent.click(screen.getByText('Save prospect record'))

    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ companyId: company.id, shortlisted: false, status: 'working-with' }))
  })
})
