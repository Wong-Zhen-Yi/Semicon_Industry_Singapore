import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { ProspectAnnotation } from '@shared/contract'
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
    expect(screen.getByText('Saved')).toBeTruthy()
    expect(screen.getByText('Saved prospect record')).toBeTruthy()
  })

  it('saves a company as an active relationship', () => {
    const dataset = getDataset()
    const company = dataset.companies[0]
    const onSave = vi.fn()
    render(<CompanyDetail company={company} dataset={dataset} onSave={onSave} onClose={() => undefined}/>)

    fireEvent.change(screen.getByLabelText('Prospect priority'), { target: { value: 'high' } })
    fireEvent.change(screen.getByLabelText('Relationship status'), { target: { value: 'working-with' } })
    fireEvent.click(screen.getByText('Save prospect record'))

    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ companyId: company.id, shortlisted: false, priority: 'high', status: 'working-with' }))
    expect(screen.getByText('Saved')).toBeTruthy()
  })

  it('keeps the saved state when the annotation prop refreshes after write', () => {
    const dataset = getDataset()
    const company = dataset.companies[0]
    const onSave = vi.fn()
    const { rerender } = render(<CompanyDetail company={company} dataset={dataset} onSave={onSave} onClose={() => undefined}/>)

    fireEvent.change(screen.getByPlaceholderText(/Qualification notes/), { target: { value: 'Persisted note' } })
    fireEvent.click(screen.getByLabelText('Shortlisted'))
    fireEvent.click(screen.getByText('Save prospect record'))
    expect(screen.getByText('Saved')).toBeTruthy()

    const written: ProspectAnnotation = {
      companyId: company.id,
      shortlisted: true,
      priority: 'medium',
      status: 'watching',
      notes: 'Persisted note',
      updatedAt: '2026-12-09T02:00:00.000Z',
    }
    rerender(<CompanyDetail company={company} dataset={dataset} annotation={written} onSave={onSave} onClose={() => undefined}/>)

    expect(screen.getByText('Saved')).toBeTruthy()
    expect(screen.getByText('Saved prospect record')).toBeTruthy()
    expect(screen.getByPlaceholderText(/Qualification notes/)).toHaveProperty('value', 'Persisted note')
  })
})
