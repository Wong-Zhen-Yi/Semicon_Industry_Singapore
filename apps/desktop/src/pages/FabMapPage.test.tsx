import type { ReactNode } from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { getIndustry } from '../../electron/services/dataset'
import { FabMapPage, fabLocations } from './FabMapPage'

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children: ReactNode }) => <div data-testid="fab-map">{children}</div>,
  Pane: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  GeoJSON: () => null,
  TileLayer: ({ url }: { url: string }) => <div data-testid="fab-basemap" data-url={url}/>,
  CircleMarker: ({ children, pathOptions }: { children: ReactNode; pathOptions: { dashArray?: string; fillColor?: string } }) => <div data-testid="fab-marker" data-dash-array={pathOptions.dashArray} data-fill-color={pathOptions.fillColor}>{children}</div>,
  Popup: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Tooltip: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  useMap: () => ({
    fitBounds: vi.fn(),
    flyTo: vi.fn(),
    getContainer: () => document.createElement('div'),
    getZoom: () => 11,
    invalidateSize: vi.fn(),
    setView: vi.fn(),
  }),
}))

const directoryButtons = () => {
  const directory = screen.getByText(/Facility directory/).closest('section')!
  return within(directory).getAllByRole('button').filter((button) => button.getAttribute('title')?.startsWith('Open '))
}

describe('FabMapPage', () => {
  it('maps every qualifying facility independently of company value-chain tags', () => {
    const payload = getIndustry()
    const locations = fabLocations(payload)
    const operatorNames = new Set(locations.map((location) => location.company.name))

    expect(locations).toHaveLength(payload.dataset.facilities.length)
    expect(locations[0].company.lastVerifiedAt).toBe(locations.map((location) => location.company.lastVerifiedAt).sort().at(-1))
    for (const operator of ['Enlitho', 'United Test and Assembly Center', 'STATS ChipPAC', 'United Microelectronics Corporation', 'VisionPower Semiconductor Manufacturing Company', 'ASE', 'Ardentec']) expect(operatorNames.has(operator)).toBe(true)
    expect(locations.filter((location) => location.company.id === 'united-test-and-assembly-center')).toHaveLength(3)
    expect(locations.filter((location) => location.company.id === 'stats-chippac')).toHaveLength(2)
    expect(locations.some((location) => location.company.id === 'infineon-technologies' && location.facility.categories.includes('packaging-test'))).toBe(true)
    expect(locations.some((location) => location.company.id === 'applied-materials')).toBe(false)
  })

  it('filters category and status, including pipeline marker styling', () => {
    const payload = getIndustry()
    const locations = fabLocations(payload)
    render(<FabMapPage payload={payload} onCompany={() => undefined}/>)

    expect(screen.getByTestId('fab-basemap').getAttribute('data-url')).toBe('https://www.onemap.gov.sg/maps/tiles/Night/{z}/{x}/{y}.png')
    expect(screen.getAllByTestId('fab-marker')).toHaveLength(new Set(locations.map((location) => `${location.facility.latitude},${location.facility.longitude}`)).size)

    fireEvent.click(screen.getByRole('button', { name: /^Packaging & test/ }))
    const packagingCount = locations.filter((location) => location.facility.categories.includes('packaging-test')).length
    expect(directoryButtons()).toHaveLength(packagingCount)

    fireEvent.click(screen.getByRole('button', { name: /^Pipeline/ }))
    const pipelinePackaging = locations.filter((location) => location.facility.categories.includes('packaging-test') && ['announced', 'under-construction', 'fit-out'].includes(location.facility.status))
    expect(directoryButtons()).toHaveLength(pipelinePackaging.length)
    for (const marker of screen.getAllByTestId('fab-marker')) expect(marker.getAttribute('data-dash-array')).toBe('4 3')
  })

  it('supports multi-site operators, co-located sites, and category search', () => {
    const payload = getIndustry()
    render(<FabMapPage payload={payload} onCompany={() => undefined}/>)

    expect(screen.getAllByText(/3 sites at this coordinate/).length).toBeGreaterThan(0)
    fireEvent.change(screen.getByPlaceholderText('Search site, operator, category, or activity…'), { target: { value: 'UTAC' } })
    expect(directoryButtons()).toHaveLength(3)

    fireEvent.click(screen.getByLabelText('Clear facility search'))
    fireEvent.change(screen.getByPlaceholderText('Search site, operator, category, or activity…'), { target: { value: 'STATS ChipPAC' } })
    expect(directoryButtons()).toHaveLength(2)

    fireEvent.click(screen.getByLabelText('Clear facility search'))
    fireEvent.change(screen.getByPlaceholderText('Search site, operator, category, or activity…'), { target: { value: 'Wafer materials' } })
    expect(directoryButtons()).toHaveLength(fabLocations(payload).filter((location) => location.facility.categories.includes('wafer-materials')).length)
  })

  it('finds Enlitho and opens its mapped facility profile', () => {
    const onCompany = vi.fn()
    render(<FabMapPage payload={getIndustry()} onCompany={onCompany}/>)

    fireEvent.change(screen.getByPlaceholderText('Search site, operator, category, or activity…'), { target: { value: 'Enlitho' } })
    expect(directoryButtons()).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: 'Open Enlitho profile' }))
    expect(onCompany).toHaveBeenCalledWith('enlitho')
  })

  it('opens a mapped operator profile from the directory', () => {
    const payload = getIndustry()
    const onCompany = vi.fn()
    const first = fabLocations(payload)[0]
    render(<FabMapPage payload={payload} onCompany={onCompany}/>)

    fireEvent.click(screen.getAllByRole('button', { name: `Open ${first.company.name} profile` })[0])
    expect(onCompany).toHaveBeenCalledWith(first.company.id)
  })
})
