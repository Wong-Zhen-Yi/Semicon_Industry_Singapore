import type { ReactNode } from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { getIndustry } from '../../electron/services/dataset'
import { EcosystemPage } from './Pages'

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children: ReactNode }) => <div data-testid="facility-map">{children}</div>,
  TileLayer: ({ className, opacity }: { className?: string; opacity?: number }) => <div data-testid="basemap" data-class-name={className} data-opacity={opacity}/>,
  CircleMarker: ({ children }: { children: ReactNode }) => <div data-testid="facility-marker">{children}</div>,
  Popup: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}))

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  PieChart: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Pie: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Cell: () => null,
  Tooltip: () => null,
  BarChart: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Bar: () => null,
  CartesianGrid: () => null,
  XAxis: () => null,
  YAxis: () => null,
}))

describe('EcosystemPage', () => {
  it('renders the subdued basemap and filters facility markers by stage', () => {
    const payload = getIndustry()
    render(<EcosystemPage payload={payload} onCompany={() => undefined}/>)

    expect(screen.getByTestId('basemap').getAttribute('data-class-name')).toBe('ecosystem-basemap')
    expect(screen.getByTestId('basemap').getAttribute('data-opacity')).toBe('0.42')
    expect(screen.getAllByTestId('facility-marker')).toHaveLength(payload.dataset.facilities.length)

    fireEvent.click(screen.getByRole('button', { name: /^Design & IP/ }))
    const designCompanyIds = new Set(payload.dataset.companies.filter((company) => company.valueChainStages.includes('design-ip')).map((company) => company.id))
    const designFacilities = payload.dataset.facilities.filter((facility) => designCompanyIds.has(facility.companyId))
    expect(screen.getAllByTestId('facility-marker')).toHaveLength(designFacilities.length)
  })

  it('opens the selected company from a facility popup', () => {
    const payload = getIndustry()
    const facility = payload.dataset.facilities[0]
    const company = payload.dataset.companies.find((entry) => entry.id === facility.companyId)!
    const onCompany = vi.fn()
    render(<EcosystemPage payload={payload} onCompany={onCompany}/>)

    fireEvent.click(within(screen.getAllByTestId('facility-marker')[0]).getByRole('button'))
    expect(onCompany).toHaveBeenCalledWith(company.id)
  })
})
