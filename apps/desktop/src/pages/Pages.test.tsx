import type { ReactNode } from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { ProspectAnnotation } from '@shared/contract'
import { getIndustry } from '../../electron/services/dataset'
import { reviewDue } from '@/lib/format'
import { regionOf } from '@/lib/geo'
import { CompaniesPage, DashboardPage, EcosystemPage, SettingsPage, ShortlistPage } from './Pages'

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

describe('Organisation visibility', () => {
  it('opens a most recently verified organisation from the dashboard', () => {
    const payload = getIndustry()
    const latestDate = payload.dataset.companies.map((company) => company.lastVerifiedAt).sort().at(-1)
    const latestCompanies = payload.dataset.companies.filter((company) => company.lastVerifiedAt === latestDate)
    const onCompany = vi.fn()
    render(<DashboardPage payload={payload} onCompany={onCompany}/>)

    const panel = screen.getByText('Recently verified organisations').closest('section')!
    fireEvent.click(within(panel).getAllByRole('button')[0])
    expect(latestCompanies.map((company) => company.id)).toContain(onCompany.mock.calls[0][0])
  })

  it('opens Settings from the Review due metric', () => {
    const payload = getIndustry()
    const onOpenSettings = vi.fn()
    render(<DashboardPage payload={payload} onCompany={() => undefined} onOpenSettings={onOpenSettings}/>)
    fireEvent.click(screen.getByRole('button', { name: /Review due/i }))
    expect(onOpenSettings).toHaveBeenCalledTimes(1)
  })

  it('shows Enlitho in the ecosystem and company search', () => {
    const payload = getIndustry()
    const { unmount } = render(<EcosystemPage payload={payload} onCompany={() => undefined}/>)
    fireEvent.click(screen.getByRole('button', { name: 'Show all' }))
    const ecosystemPanel = screen.getByText(`Selected ecosystem · ${payload.dataset.companies.length} organisations`).closest('section')!
    expect(within(ecosystemPanel).getByRole('button', { name: /Enlitho/ })).toBeTruthy()
    unmount()

    render(<CompaniesPage payload={payload} onCompany={() => undefined}/>)
    const companiesPanel = screen.getByText('Singapore semiconductor organisations').closest('section')!
    fireEvent.change(screen.getByLabelText('Search organisations'), { target: { value: 'Enlitho' } })
    expect(within(companiesPanel).getAllByRole('row')).toHaveLength(2)
    expect(within(companiesPanel).getByText('Enlitho', { exact: true })).toBeTruthy()
  })
})

describe('EcosystemPage', () => {
  it('lists facilities by region and filters them by stage', () => {
    const payload = getIndustry()
    render(<EcosystemPage payload={payload} onCompany={() => undefined}/>)

    const facilityPanel = screen.getByText(`Singapore facilities · ${payload.dataset.facilities.length} sites`).closest('section')!
    expect(within(facilityPanel).getAllByRole('button')).toHaveLength(payload.dataset.facilities.length)

    fireEvent.click(screen.getByRole('button', { name: /^Design & IP/ }))
    const designCompanyIds = new Set(payload.dataset.companies.filter((company) => company.valueChainStages.includes('design-ip')).map((company) => company.id))
    const designFacilities = payload.dataset.facilities.filter((facility) => designCompanyIds.has(facility.companyId))
    expect(within(screen.getByText(`Singapore facilities · ${designFacilities.length} sites`).closest('section')!).getAllByRole('button')).toHaveLength(designFacilities.length)
  })

  it('opens the selected company from a facility row', () => {
    const payload = getIndustry()
    const onCompany = vi.fn()
    render(<EcosystemPage payload={payload} onCompany={onCompany}/>)

    const facilityPanel = screen.getByText(`Singapore facilities · ${payload.dataset.facilities.length} sites`).closest('section')!
    const firstNorthFacility = payload.dataset.facilities.find((facility) => regionOf(facility.latitude, facility.longitude) === 'North')!
    fireEvent.click(within(facilityPanel).getAllByRole('button')[0])
    expect(onCompany).toHaveBeenCalledWith(firstNorthFacility.companyId)
  })

  it('shows every company when the All button is selected', () => {
    const payload = getIndustry()
    render(<EcosystemPage payload={payload} onCompany={() => undefined}/>)
    expect(screen.getByText(`Selected ecosystem · 80 of ${payload.dataset.companies.length} organisations`)).toBeTruthy()
    const ecosystemPanel = screen.getByText(`Selected ecosystem · 80 of ${payload.dataset.companies.length} organisations`).closest('section')!

    expect(within(ecosystemPanel).getAllByRole('button')).toHaveLength(80)
    fireEvent.click(screen.getByRole('button', { name: 'Show all' }))
    expect(screen.getByText(`Selected ecosystem · ${payload.dataset.companies.length} organisations`)).toBeTruthy()
    expect(within(screen.getByText(`Selected ecosystem · ${payload.dataset.companies.length} organisations`).closest('section')!).getAllByRole('button')).toHaveLength(payload.dataset.companies.length)
  })
})

describe('CompaniesPage', () => {
  it('shows an empty state when filters match nothing', () => {
    const payload = getIndustry()
    render(<CompaniesPage payload={payload} onCompany={() => undefined}/>)
    fireEvent.change(screen.getByLabelText('Search organisations'), { target: { value: 'zzzz-no-such-company-xyz' } })
    expect(screen.getByText('No organisations match these filters.')).toBeTruthy()
    expect(screen.getByText('0 results')).toBeTruthy()
  })

  it('explains machine relevance and amber verified dates', () => {
    const payload = getIndustry()
    render(<CompaniesPage payload={payload} onCompany={() => undefined}/>)
    expect(screen.getByTitle('Show only organisations with curated MLA 150 or metrology evidence tags')).toBeTruthy()
    expect(screen.getByTitle('Amber Verified dates are deep profiles last checked more than 90 days ago')).toBeTruthy()
    expect(screen.getByText('Amber')).toBeTruthy()
  })
})

describe('SettingsPage', () => {
  it('formats the dataset generated date for display', () => {
    const payload = getIndustry()
    render(<SettingsPage payload={payload} appVersion="0.1.0" onCompany={() => undefined} onResetNews={() => undefined}/>)
    const panel = screen.getByText('Reviewed dataset').closest('section')!
    expect(within(panel).queryByText(payload.dataset.generatedAt, { exact: true })).toBeNull()
    expect(within(panel).getByText('30 Nov 2026')).toBeTruthy()
  })

  it('shows the Terminal app version beside the dataset version', () => {
    const payload = getIndustry()
    render(<SettingsPage payload={payload} appVersion="0.1.0" packaged onCompany={() => undefined} onResetNews={() => undefined}/>)
    const panel = screen.getByText('Reviewed dataset').closest('section')!
    expect(within(panel).getByText('Terminal version')).toBeTruthy()
    expect(within(panel).getByText('v0.1.0')).toBeTruthy()
  })

  it('labels installed builds separately from developer runs', () => {
    const payload = getIndustry()
    const { rerender } = render(<SettingsPage payload={payload} appVersion="0.1.0" packaged onCompany={() => undefined} onResetNews={() => undefined}/>)
    const panel = () => screen.getByText('Reviewed dataset').closest('section')!
    expect(within(panel()).getByText('Installed build')).toBeTruthy()
    rerender(<SettingsPage payload={payload} appVersion="0.1.0" packaged={false} onCompany={() => undefined} onResetNews={() => undefined}/>)
    expect(within(panel()).getByText('Developer run')).toBeTruthy()
  })

  it('explains update steps for installed builds and developer runs', () => {
    const payload = getIndustry()
    const { rerender } = render(<SettingsPage payload={payload} appVersion="0.1.0" packaged updateStatus={{ state: 'idle' }} updatePreference={{ autoCheck: true }} onCheckUpdates={() => undefined} onCompany={() => undefined} onResetNews={() => undefined}/>)
    const panel = () => screen.getByText('Updates').closest('section')!
    expect(within(panel()).getByText(/does not silently replace itself/i)).toBeTruthy()
    expect(within(panel()).getByRole('button', { name: 'Check for updates' })).toBeTruthy()
    rerender(<SettingsPage payload={payload} appVersion="0.1.0" packaged={false} updateStatus={{ state: 'unavailable', reason: 'Update checks work on the installed Windows build.' }} updatePreference={{ autoCheck: true }} onCheckUpdates={() => undefined} onCompany={() => undefined} onResetNews={() => undefined}/>)
    expect(within(panel()).getByText(/open the installed Windows build/i)).toBeTruthy()
  })

  it('lets installed builds download when an update is available', () => {
    const payload = getIndustry()
    const onInstall = vi.fn()
    render(<SettingsPage payload={payload} appVersion="0.1.0" packaged updateStatus={{ state: 'available', version: '0.2.0' }} updatePreference={{ autoCheck: true }} onInstallUpdate={onInstall} onCheckUpdates={() => undefined} onCompany={() => undefined} onResetNews={() => undefined}/>)
    const panel = screen.getByText('Updates').closest('section')!
    fireEvent.click(within(panel).getByRole('button', { name: 'Download and restart' }))
    expect(onInstall).toHaveBeenCalled()
  })

  it('softens live-feed cache wording for no-code users', () => {
    const payload = getIndustry()
    render(<SettingsPage payload={payload} appVersion="0.1.0" onCompany={() => undefined} onResetNews={() => undefined}/>)
    const panel = screen.getByText('Data boundaries').closest('section')!
    expect(within(panel).getByText(/refresh about every half hour/i)).toBeTruthy()
    expect(within(panel).queryByText(/30-minute cache/i)).toBeNull()
  })

  it('keeps the reviewed-dataset footnote free of update-install duplication', () => {
    const payload = getIndustry()
    render(<SettingsPage payload={payload} appVersion="0.1.0" onCompany={() => undefined} onResetNews={() => undefined}/>)
    const panel = screen.getByText('Reviewed dataset').closest('section')!
    expect(within(panel).getByText(/ships inside the Terminal/i)).toBeTruthy()
    expect(within(panel).queryByText(/install a newer build/i)).toBeNull()
  })

  it('explains dataset updates without developer commands', () => {
    const payload = getIndustry()
    render(<SettingsPage payload={payload} appVersion="0.1.0" onCompany={() => undefined} onResetNews={() => undefined}/>)
    const panel = screen.getByText('Reviewed dataset').closest('section')!
    expect(within(panel).getByText(/ships inside the Terminal/i)).toBeTruthy()
    expect(within(panel).queryByText(/npm run check/i)).toBeNull()
  })

  it('explains that shortlist notes survive a Terminal reinstall', () => {
    const payload = getIndustry()
    render(<SettingsPage payload={payload} appVersion="0.1.0" onCompany={() => undefined} onResetNews={() => undefined}/>)
    const panel = screen.getByText('Data boundaries').closest('section')!
    expect(within(panel).getByText(/keep working after you install a newer Terminal build/i)).toBeTruthy()
    expect(within(panel).queryByText(/atomically/i)).toBeNull()
  })

  it('describes reviewed facts without repository jargon', () => {
    const payload = getIndustry()
    render(<SettingsPage payload={payload} appVersion="0.1.0" onCompany={() => undefined} onResetNews={() => undefined}/>)
    const panel = screen.getByText('Data boundaries').closest('section')!
    expect(within(panel).getByText(/ship with the Terminal and cite their sources/i)).toBeTruthy()
    expect(within(panel).queryByText(/repository-owned/i)).toBeNull()
  })

  it('names the news-cache action so it is not mistaken for an uninstall', () => {
    const payload = getIndustry()
    render(<SettingsPage payload={payload} appVersion="0.1.0" onCompany={() => undefined} onResetNews={() => undefined}/>)
    const panel = screen.getByText('Live feed health').closest('section')!
    expect(within(panel).getByRole('button', { name: 'Clear news cache' })).toBeTruthy()
    expect(within(panel).queryByRole('button', { name: 'Clear cache' })).toBeNull()
  })

  it('opens a company from the verification queue', () => {
    const payload = getIndustry()
    const due = payload.dataset.companies.filter((company) => company.deepProfile && reviewDue(company.lastVerifiedAt))
    const onCompany = vi.fn()
    render(<SettingsPage payload={payload} appVersion="0.1.0" onCompany={onCompany} onResetNews={() => undefined}/>)
    const panel = screen.getByText('Verification queue').closest('section')!
    fireEvent.click(within(panel).getByRole('button', { name: new RegExp(due[0].name) }))
    expect(onCompany).toHaveBeenCalledWith(due[0].id)
  })
})

describe('ShortlistPage', () => {
  it('separates shortlisted prospects from active relationships without duplicates', () => {
    const companies = getIndustry().dataset.companies.slice(0, 5)
    const annotations: ProspectAnnotation[] = [
      { companyId: companies[0].id, shortlisted: true, priority: 'low', status: 'target', notes: 'Low priority', updatedAt: '2026-08-01T00:00:00.000Z' },
      { companyId: companies[1].id, shortlisted: true, priority: 'high', status: 'contacted', notes: 'High priority', updatedAt: '2026-08-02T00:00:00.000Z' },
      { companyId: companies[2].id, shortlisted: false, priority: 'medium', status: 'working-with', notes: 'Active relationship', updatedAt: '2026-08-03T00:00:00.000Z' },
      { companyId: companies[3].id, shortlisted: true, priority: 'medium', status: 'working-with', notes: 'Active and formerly shortlisted', updatedAt: '2026-08-04T00:00:00.000Z' },
      { companyId: companies[4].id, shortlisted: false, priority: 'medium', status: 'watching', notes: 'Hidden record', updatedAt: '2026-08-05T00:00:00.000Z' },
    ]
    render(<ShortlistPage companies={companies} annotations={annotations} onCompany={() => undefined} onExport={() => undefined}/>)

    const prospectPanel = screen.getByText('Shortlisted prospects · 2').closest('section')!
    const relationshipPanel = screen.getByText('Organisations we work with · 2').closest('section')!
    const prospectRows = within(prospectPanel).getAllByRole('row').slice(1)

    expect(within(prospectRows[0]).getByText(companies[1].name)).toBeTruthy()
    expect(within(prospectRows[0]).getByText('High')).toBeTruthy()
    expect(within(prospectRows[0]).getByText('Contacted')).toBeTruthy()
    expect(within(prospectRows[1]).getByText(companies[0].name)).toBeTruthy()
    expect(within(prospectRows[1]).getByText('Low')).toBeTruthy()
    expect(within(prospectRows[1]).getByText('Target')).toBeTruthy()
    expect(within(prospectPanel).queryByText(companies[3].name)).toBeNull()
    expect(within(relationshipPanel).getByText(companies[2].name)).toBeTruthy()
    expect(within(relationshipPanel).getByText(companies[3].name)).toBeTruthy()
    expect(screen.queryByText(companies[4].name)).toBeNull()
  })

  it('opens an active relationship in the current page editor', () => {
    const company = getIndustry().dataset.companies[0]
    const onCompany = vi.fn()
    const annotations: ProspectAnnotation[] = [
      { companyId: company.id, shortlisted: false, priority: 'medium', status: 'working-with', notes: 'Active relationship', updatedAt: '2026-08-03T00:00:00.000Z' },
    ]
    render(<ShortlistPage companies={[company]} annotations={annotations} onCompany={onCompany} onExport={() => undefined}/>)

    fireEvent.click(screen.getByText(company.name))

    expect(onCompany).toHaveBeenCalledWith(company.id)
  })
})
