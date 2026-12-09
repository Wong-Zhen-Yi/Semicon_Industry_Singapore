import { useMemo, useState } from 'react'
import { createColumnHelper, flexRender, getCoreRowModel, getSortedRowModel, useReactTable, type SortingState } from '@tanstack/react-table'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ExternalLink, Search, X } from 'lucide-react'
import type { Company, FeedStatus, IndustryPayload, NewsPayload, ProspectAnnotation, UpdatePreference, UpdateStatus, ValueChainStage } from '@shared/contract'
import { api } from '@/api/client'
import { dateLabel, kindLabels, money, prospectPriorityLabels, prospectStatusLabels, reviewDue, stageLabels } from '@/lib/format'
import { REGIONS, regionOf } from '@/lib/geo'
import { Button, Chip, Empty, MetricCard, Panel } from '@/components/ui'

const COLORS = ['#22b8cf', '#4dd7e9', '#f0b44d', '#43d49b', '#7e8ce0', '#e07ea6', '#89b56c', '#ba8de1']
const byRecentVerification = (a: Company, b: Company) => b.lastVerifiedAt.localeCompare(a.lastVerifiedAt) || a.name.localeCompare(b.name)

export function DashboardPage({ payload, news, onCompany, onOpenSettings }: { payload: IndustryPayload; news?: NewsPayload; onCompany: (id: string) => void; onOpenSettings?: () => void }) {
  const { dataset, summary } = payload
  const companyById = new Map(dataset.companies.map((company) => [company.id, company]))
  const recentRounds = [...dataset.fundingRounds].sort((a, b) => b.announcedDate.localeCompare(a.announcedDate)).slice(0, 5)
  const recentCompanies = [...dataset.companies].sort(byRecentVerification).slice(0, 7)
  const taggedNews = (news?.articles ?? []).filter((article) => article.companyIds.length || article.themes.length).slice(0, 7)
  return <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-auto p-2">
    <div className="grid grid-cols-3 gap-2 2xl:grid-cols-6">
      <MetricCard label="Indexed organisations" value={summary.organisations} detail="Reviewed ecosystem records" />
      <MetricCard label="Deep prospects" value={summary.deepProspects} detail="Evidence-rich machine targets" tone="up" />
      <MetricCard label="Startups & scaleups" value={summary.startups} detail="Singapore innovation watch" />
      <MetricCard label="Verified funding" value={summary.fundingRounds} detail="Curated disclosed events" tone="warn" />
      <MetricCard label="Facilities mapped" value={summary.facilities} detail="Research and production sites" />
      <MetricCard label="Review due" value={summary.dueForReview} detail="Deep profiles older than 90 days" tone={summary.dueForReview ? 'warn' : 'up'} onClick={onOpenSettings} title={onOpenSettings ? 'Open verification queue in Settings' : undefined} />
    </div>
    <div className="grid min-h-[23rem] grid-cols-2 gap-2 2xl:grid-cols-[1.35fr_.9fr_.9fr_.9fr]">
      <Panel title="Ecosystem by value-chain stage" className="min-h-[18rem] 2xl:min-h-0"><div className="min-h-0 flex-1 p-2"><ResponsiveContainer width="100%" height="100%"><BarChart data={summary.byStage} layout="vertical" margin={{ left: 22, right: 18 }}><CartesianGrid stroke="#1b3245" horizontal={false}/><XAxis type="number" tick={{ fill: '#86a0b3', fontSize: 11 }}/><YAxis dataKey="stage" type="category" width={110} tickFormatter={(value) => stageLabels[value] ?? value} tick={{ fill: '#86a0b3', fontSize: 11 }}/><Tooltip contentStyle={{ background: '#101f2e', border: '1px solid #2b4c64' }} labelFormatter={(value) => stageLabels[String(value)] ?? value}/><Bar dataKey="count" fill="#22b8cf" radius={0}/></BarChart></ResponsiveContainer></div></Panel>
      <Panel title="Recently verified organisations" className="min-h-[18rem] 2xl:min-h-0"><div className="divide-y divide-border overflow-auto">{recentCompanies.map((company) => <button type="button" key={company.id} onClick={() => onCompany(company.id)} className="w-full p-3 text-left hover:bg-surface-hover"><div className="truncate text-xs font-medium">{company.name}</div><div className="mt-1 truncate text-[11px] text-text-dim">{company.segments.slice(0, 2).join(' · ')} · {dateLabel(company.lastVerifiedAt)}</div></button>)}</div></Panel>
      <Panel title="Latest verified funding" className="min-h-[18rem] 2xl:min-h-0">{recentRounds.length ? <div className="divide-y divide-border overflow-auto">{recentRounds.map((round) => <button type="button" key={round.id} onClick={() => onCompany(round.companyId)} className="w-full p-3 text-left hover:bg-surface-hover"><div className="flex items-center"><span className="truncate text-xs font-medium">{companyById.get(round.companyId)?.name}</span><span className="num ml-auto text-xs text-warn">{money(round.amount, round.currency)}</span></div><div className="mt-1 text-2xs text-text-muted">{round.roundType} · {dateLabel(round.announcedDate)}</div></button>)}</div> : <Empty>No funding records.</Empty>}</Panel>
      <Panel title="Live commercial signals" className="min-h-[18rem] 2xl:min-h-0" warning={news?.feeds.some((feed) => feed.freshness !== 'fresh') ? 'One or more news feeds are degraded.' : undefined}>{taggedNews.length ? <div className="divide-y divide-border overflow-auto">{taggedNews.map((article) => <button type="button" key={article.id} onClick={() => void api.openExternal(article.url)} className="w-full p-3 text-left hover:bg-surface-hover"><div className="line-clamp-2 text-xs leading-5">{article.title}</div><div className="mt-1 flex items-center gap-1 text-[11px] text-text-dim"><span>{article.publisher}</span><span>·</span><span>{dateLabel(article.publishedAt)}</span>{article.themes[0] ? <Chip tone="warn">{article.themes[0]}</Chip> : null}</div></button>)}</div> : <Empty>Live feeds have not returned a commercial signal yet.</Empty>}</Panel>
    </div>
    <div className="grid grid-cols-1 gap-2 xl:grid-cols-3">{dataset.metrics.map((metric) => <div key={metric.id} className="border border-border bg-surface p-3"><div className="num text-xl text-accent-bright">{metric.value}</div><div className="mt-1 text-xs">{metric.label}</div><div className="mt-1 text-2xs text-text-dim">{metric.context}</div></div>)}</div>
  </div>
}

const siteTypeColors: Record<string, string> = { 'Manufacturing / engineering site': '#22b8cf', 'Engineering / regional site': '#43d49b', 'Research facility': '#f0b44d' }
const siteColor = (siteType: string) => siteTypeColors[siteType] ?? '#7e8ce0'

export function EcosystemPage({ payload, onCompany }: { payload: IndustryPayload; onCompany: (id: string) => void }) {
  const [stage, setStage] = useState<ValueChainStage | 'all'>('all')
  const [showAllCompanies, setShowAllCompanies] = useState(false)
  const companies = [...(stage === 'all' ? payload.dataset.companies : payload.dataset.companies.filter((company) => company.valueChainStages.includes(stage)))].sort(byRecentVerification)
  const visibleCompanies = showAllCompanies ? companies : companies.slice(0, 80)
  const companyIds = new Set(companies.map((company) => company.id))
  const facilities = payload.dataset.facilities.filter((facility) => companyIds.has(facility.companyId))
  const locatedCompanyIds = new Set(facilities.map((facility) => facility.companyId))
  const unlocatedCount = companies.filter((company) => !locatedCompanyIds.has(company.id)).length
  const companyById = new Map(payload.dataset.companies.map((company) => [company.id, company]))
  const siteTypes = [...new Set(payload.dataset.facilities.map((facility) => facility.siteType))]
  return <div className="flex min-h-0 flex-1 flex-col gap-2 p-2"><div className="flex shrink-0 flex-wrap gap-1"><Button active={stage === 'all' && !showAllCompanies} onClick={() => { setStage('all'); setShowAllCompanies(false) }}>All stages</Button><Button active={showAllCompanies} onClick={() => { setStage('all'); setShowAllCompanies(true) }}>Show all</Button>{payload.summary.byStage.map((entry) => <Button key={entry.stage} active={stage === entry.stage} onClick={() => { setStage(entry.stage); setShowAllCompanies(false) }}>{stageLabels[entry.stage]} <span className="num text-text-dim">{entry.count}</span></Button>)}</div><div className="grid min-h-0 flex-1 grid-cols-1 gap-2 2xl:grid-cols-[1.1fr_1fr]">
    <Panel title={showAllCompanies ? `Singapore facilities · ${facilities.length} sites for ${companies.length} organisations` : `Singapore facilities · ${facilities.length} sites`} className="min-h-[22rem] 2xl:min-h-0">
      <div className="min-h-0 flex-1"><div className="grid h-full grid-cols-2 gap-px bg-border 2xl:grid-cols-4">{REGIONS.map((region) => { const sites = facilities.filter((facility) => regionOf(facility.latitude, facility.longitude) === region); return <div key={region} className="flex min-h-0 flex-col overflow-auto bg-surface"><div className="sticky top-0 flex shrink-0 items-center gap-1 border-b border-border bg-surface-raised px-2 py-1 text-[11px] tracking-[.12em] text-text-muted uppercase">{region}<span className="num ml-auto text-text-dim">{sites.length}</span></div>{sites.length ? <div className="divide-y divide-border">{sites.map((facility) => <button key={facility.id} type="button" onClick={() => onCompany(facility.companyId)} className="flex w-full items-start gap-2 p-2 text-left hover:bg-surface-hover"><span className="mt-1 size-2 shrink-0 rounded-full" style={{ background: siteColor(facility.siteType) }}/><span className="min-w-0 flex-1"><span className="block truncate text-xs">{companyById.get(facility.companyId)?.name}</span><span className="block truncate text-[11px] text-text-dim">{facility.name}</span></span></button>)}</div> : <Empty>No sites.</Empty>}</div> })}</div></div>
      <div className="flex shrink-0 flex-wrap items-center gap-3 border-t border-border px-2 py-1 text-[11px] text-text-dim">{siteTypes.map((siteType) => <span key={siteType} className="inline-flex items-center gap-1"><span className="size-2 rounded-full" style={{ background: siteColor(siteType) }}/>{siteType}</span>)}{showAllCompanies && unlocatedCount > 0 && <span className="ml-auto text-text-dim">{unlocatedCount} organisations have no location data</span>}</div>
    </Panel>
    <div className="grid min-h-[22rem] grid-cols-1 gap-2 2xl:min-h-0 2xl:grid-cols-1 2xl:grid-rows-[1fr_1fr]"><Panel title="Organisation mix" className="min-h-[14rem] 2xl:min-h-0"><div className="min-h-0 flex-1"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={payload.summary.byKind} dataKey="count" nameKey="kind" innerRadius="42%" outerRadius="72%" paddingAngle={1}>{payload.summary.byKind.map((entry, index) => <Cell key={entry.kind} fill={COLORS[index % COLORS.length]}/>)}</Pie><Tooltip formatter={(value, _name, item) => [value, kindLabels[String(item.payload.kind)] ?? item.payload.kind]} contentStyle={{ background: '#101f2e', border: '1px solid #2b4c64' }}/></PieChart></ResponsiveContainer></div></Panel><Panel title={`Selected ecosystem · ${visibleCompanies.length < companies.length ? `${visibleCompanies.length} of ${companies.length}` : companies.length} organisations`} className="min-h-[14rem] 2xl:min-h-0"><div className="grid grid-cols-2 gap-px overflow-auto bg-border xl:grid-cols-3 2xl:grid-cols-2">{visibleCompanies.map((company) => <button type="button" onClick={() => onCompany(company.id)} key={company.id} className="bg-surface p-2 text-left hover:bg-surface-hover"><div className="truncate text-xs">{company.name}</div><div className="truncate text-[11px] text-text-dim">{company.segments.slice(0, 2).join(' · ')}</div></button>)}</div></Panel></div>
  </div></div>
}

const columnHelper = createColumnHelper<Company>()
export function CompaniesPage({ payload, onCompany }: { payload: IndustryPayload; onCompany: (id: string) => void }) {
  const [search, setSearch] = useState('')
  const [stage, setStage] = useState('all')
  const [kind, setKind] = useState('all')
  const [tagged, setTagged] = useState(false)
  const [sorting, setSorting] = useState<SortingState>([{ id: 'lastVerifiedAt', desc: true }])
  const data = useMemo(() => payload.dataset.companies.filter((company) => {
    const text = `${company.name} ${company.summary} ${company.segments.join(' ')} ${company.capabilities.join(' ')}`.toLowerCase()
    return (!search || text.includes(search.toLowerCase())) && (stage === 'all' || company.valueChainStages.includes(stage as ValueChainStage)) && (kind === 'all' || (kind === 'startup-scaleup' ? ['startup', 'scaleup'].includes(company.lifecycle) : company.kind === kind)) && (!tagged || company.prospectTags.length > 0)
  }), [payload.dataset.companies, search, stage, kind, tagged])
  const columns = useMemo(() => [
    columnHelper.accessor('name', { header: 'Organisation', cell: (info) => <div><div className="font-medium text-text">{info.getValue()}</div><div className="max-w-[26rem] truncate text-[11px] text-text-dim">{info.row.original.summary}</div></div> }),
    columnHelper.accessor('kind', { header: 'Type', cell: (info) => kindLabels[info.getValue()] ?? info.getValue() }),
    columnHelper.accessor('valueChainStages', { header: 'Value chain', enableSorting: false, cell: (info) => <div className="flex flex-wrap gap-1">{info.getValue().slice(0, 3).map((value) => <Chip key={value}>{stageLabels[value]}</Chip>)}</div> }),
    columnHelper.accessor('segments', { header: 'Capabilities', enableSorting: false, cell: (info) => info.getValue().slice(0, 3).join(' · ') }),
    columnHelper.accessor((company) => company.prospectTags.length, { id: 'tags', header: 'Product tags', cell: (info) => info.getValue() ? <Chip tone="up">{info.getValue()} evidenced</Chip> : <span className="text-text-dim">—</span> }),
    columnHelper.accessor('lastVerifiedAt', { header: () => <span title="Amber dates are deep profiles last verified more than 90 days ago">Verified</span>, cell: (info) => <span className={reviewDue(info.getValue()) ? 'text-warn' : 'text-text-muted'} title={reviewDue(info.getValue()) ? 'Review due: last verified more than 90 days ago' : undefined}>{dateLabel(info.getValue())}</span> }),
  ], [])
  const table = useReactTable({ data, columns, state: { sorting }, onSortingChange: setSorting, getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel() })
  return <div className="flex min-h-0 flex-1 flex-col gap-2 p-2"><div className="flex shrink-0 flex-wrap items-center gap-2"><label className="relative flex h-8 w-64 items-center border border-border-strong bg-surface focus-within:border-accent 2xl:w-80"><Search size={13} className="ml-2 shrink-0 text-text-dim"/><input aria-label="Search organisations" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search organisations, capabilities…" className="h-full min-w-0 flex-1 bg-transparent px-2 text-2xs outline-none"/>{search ? <button type="button" aria-label="Clear organisation search" onClick={() => setSearch('')} className="mr-2 text-text-dim hover:text-text"><X size={13}/></button> : null}</label><select aria-label="Value-chain stage" value={stage} onChange={(event) => setStage(event.target.value)} className="h-8 border border-border-strong bg-surface-raised px-2 text-2xs"><option value="all">All value-chain stages</option>{payload.summary.byStage.map((entry) => <option key={entry.stage} value={entry.stage}>{stageLabels[entry.stage]}</option>)}</select><select aria-label="Organisation type" value={kind} onChange={(event) => setKind(event.target.value)} className="h-8 border border-border-strong bg-surface-raised px-2 text-2xs"><option value="all">All organisation types</option><option value="startup-scaleup">Startups & scaleups</option>{payload.summary.byKind.map((entry) => <option key={entry.kind} value={entry.kind}>{kindLabels[entry.kind]}</option>)}</select><label className="flex items-center gap-2 text-2xs text-text-muted" title="Show only organisations with curated MLA 150 or metrology evidence tags"><input type="checkbox" checked={tagged} onChange={(event) => setTagged(event.target.checked)}/> Machine relevance only</label><span className="ml-auto flex items-center gap-3 text-2xs text-text-muted"><span title="Amber Verified dates are deep profiles last checked more than 90 days ago"><span className="text-warn">Amber</span> = review due</span><span className="num">{data.length} results</span></span></div><Panel title="Singapore semiconductor organisations" className="min-h-0 flex-1"><div className="min-h-0 flex-1 overflow-auto"><table className="w-full border-collapse"><thead className="sticky top-0 z-10 bg-surface-raised"><tr>{table.getFlatHeaders().map((header) => <th key={header.id} onClick={header.column.getToggleSortingHandler()} className="cursor-pointer border-b border-border px-2 py-2 text-left text-2xs font-medium text-text-muted">{flexRender(header.column.columnDef.header, header.getContext())}{header.column.getIsSorted() ? header.column.getIsSorted() === 'asc' ? ' ▲' : ' ▼' : ''}</th>)}</tr></thead><tbody>{table.getRowModel().rows.map((row) => <tr key={row.id} className="cursor-pointer border-b border-border/50 hover:bg-surface-hover">{row.getVisibleCells().map((cell) => <td key={cell.id} onClick={() => onCompany(row.original.id)} className="px-2 py-2 text-2xs text-text-muted">{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody></table>{data.length ? null : <Empty>No organisations match these filters.</Empty>}</div></Panel></div>
}

export function FundingPage({ payload, onCompany }: { payload: IndustryPayload; onCompany: (id: string) => void }) {
  const [years, setYears] = useState(5)
  const cutoff = new Date().getFullYear() - years
  const companyById = new Map(payload.dataset.companies.map((company) => [company.id, company]))
  const sourceById = new Map(payload.dataset.sources.map((source) => [source.id, source]))
  const rounds = [...payload.dataset.fundingRounds].filter((round) => Number(round.announcedDate.slice(0, 4)) >= cutoff).sort((a, b) => b.announcedDate.localeCompare(a.announcedDate))
  return <div className="flex min-h-0 flex-1 flex-col gap-2 p-2"><div className="flex items-center gap-2"><span className="text-2xs text-text-muted">Window</span>{[3,5,10].map((value) => <Button key={value} active={years === value} onClick={() => setYears(value)}>{value} years</Button>)}<span className="ml-auto text-2xs text-text-dim">Amounts are shown as announced; no live FX conversion.</span></div><Panel title={`Verified funding events · ${rounds.length}`} className="min-h-0 flex-1"><div className="overflow-auto"><table className="w-full"><thead className="sticky top-0 bg-surface-raised text-left text-2xs text-text-muted"><tr><th className="p-2">Date</th><th className="p-2">Organisation</th><th className="p-2">Round</th><th className="p-2 text-right">Announced amount</th><th className="p-2">Investors</th><th className="p-2">Sources</th></tr></thead><tbody>{rounds.map((round) => { const sources = round.sourceIds.flatMap((id) => { const source = sourceById.get(id); return source ? [source] : [] }); return <tr key={round.id} className="border-b border-border/50 hover:bg-surface-hover"><td className="num p-2 text-2xs text-text-muted">{dateLabel(round.announcedDate)}</td><td className="p-2"><button type="button" className="text-xs text-accent-bright hover:underline" onClick={() => onCompany(round.companyId)}>{companyById.get(round.companyId)?.name}</button></td><td className="p-2 text-2xs">{round.roundType}</td><td className="num p-2 text-right text-xs text-warn">{money(round.amount, round.currency)}</td><td className="p-2 text-2xs text-text-muted">{round.investors.join(', ') || 'Not disclosed'}</td><td className="p-2 text-2xs text-text-muted">{sources.length ? <span className="flex flex-wrap gap-x-2 gap-y-1">{sources.map((source) => <button key={source.id} type="button" title={source.title} className="text-accent-bright hover:underline" onClick={() => void api.openExternal(source.url)}>{source.publisher || 'Source'}</button>)}</span> : '—'}</td></tr> })}</tbody></table></div></Panel></div>
}

export function SignalsPage({ news, companies, onRefresh, refreshing, onCompany }: { news?: NewsPayload; companies: Company[]; onRefresh: () => void; refreshing: boolean; onCompany: (id: string) => void }) {
  const [theme, setTheme] = useState('all')
  const companyById = new Map(companies.map((company) => [company.id, company]))
  const themes = [...new Set((news?.articles ?? []).flatMap((article) => article.themes))].sort()
  const articles = (news?.articles ?? []).filter((article) => theme === 'all' || article.themes.includes(theme))
  return <div className="flex min-h-0 flex-1 flex-col gap-2 p-2"><div className="flex flex-wrap items-center gap-1"><Chip tone="warn">Unreviewed live news</Chip><span className="ml-2 text-2xs text-text-muted">Discovery signals only; headlines never change reviewed company facts.</span><select aria-label="Signal theme" value={theme} onChange={(event) => setTheme(event.target.value)} className="ml-auto h-7 border border-border-strong bg-surface-raised px-2 text-2xs"><option value="all">All themes</option>{themes.map((value) => <option key={value} value={value}>{value}</option>)}</select><Button onClick={onRefresh} disabled={refreshing}>{refreshing ? 'Refreshing…' : 'Refresh feeds'}</Button></div><div className="grid min-h-0 flex-1 grid-cols-1 gap-2 2xl:grid-cols-[1fr_17rem]"><Panel title={`Live articles · ${articles.length}`} className="min-h-0"><div className="grid grid-cols-1 gap-px overflow-auto bg-border xl:grid-cols-2">{articles.map((article) => <article key={article.id} className="bg-surface p-3"><button type="button" onClick={() => void api.openExternal(article.url)} className="line-clamp-2 text-left text-sm leading-5 hover:text-accent-bright">{article.title}</button><div className="mt-2 text-2xs text-text-dim">{article.publisher} · {dateLabel(article.publishedAt)}</div><div className="mt-2 flex flex-wrap gap-1">{article.themes.map((value) => <Chip key={value} tone="warn">{value}</Chip>)}{article.companyIds.map((id) => <button key={id} onClick={() => onCompany(id)}><Chip tone="accent">{companyById.get(id)?.name ?? id}</Chip></button>)}</div>{article.summary && article.summary.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() !== article.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() ? <p className="mt-2 line-clamp-3 text-2xs leading-5 text-text-muted">{article.summary}</p> : null}<button className="mt-2 flex items-center gap-1 text-2xs text-accent-bright" onClick={() => void api.openExternal(article.url)}><ExternalLink size={11}/> Open article</button></article>)}</div></Panel><Panel title="Feed health" className="min-h-48 2xl:min-h-0"><FeedHealth feeds={news?.feeds ?? []}/></Panel></div></div>
}

function FeedHealth({ feeds }: { feeds: FeedStatus[] }) { return <div className="divide-y divide-border overflow-auto">{feeds.map((feed) => <div key={feed.id} className="p-3"><div className="flex items-center text-xs"><span className={`mr-2 size-2 rounded-full ${feed.freshness === 'fresh' ? 'bg-up' : feed.freshness === 'stale' ? 'bg-warn' : 'bg-down'}`}/><span>{feed.name}</span><span className="num ml-auto text-text-dim">{feed.articleCount}</span></div><div className="mt-1 text-[11px] text-text-dim">{feed.reason || `Updated ${dateLabel(feed.fetchedAt)}`}</div></div>)}</div> }

export function ShortlistPage({ companies, annotations, onCompany, onExport }: { companies: Company[]; annotations: ProspectAnnotation[]; onCompany: (id: string) => void; onExport: (format: 'csv' | 'markdown') => void }) {
  const companyById = new Map(companies.map((company) => [company.id, company]))
  const priorities = { high: 0, medium: 1, low: 2 }
  const prospects = annotations
    .filter((annotation) => annotation.shortlisted && annotation.status !== 'working-with')
    .sort((a, b) => priorities[a.priority] - priorities[b.priority])
  const relationships = annotations
    .filter((annotation) => annotation.status === 'working-with')
    .sort((a, b) => (companyById.get(a.companyId)?.name ?? a.companyId).localeCompare(companyById.get(b.companyId)?.name ?? b.companyId))
  const productRelevance = (company?: Company) => company?.prospectTags
    .map((tag) => tag.family === 'mla150' ? 'MLA 150' : 'Metrology')
    .filter((value, index, all) => all.indexOf(value) === index)
    .join(' · ') || 'Not tagged'

  return <div className="flex min-h-0 flex-1 flex-col gap-2 p-2">
    <div className="flex flex-wrap items-center gap-2"><span className="text-2xs text-text-muted">Local prospect and relationship records; data remains on this device.</span><div className="ml-auto flex gap-1"><Button disabled={!prospects.length && !relationships.length} title={!prospects.length && !relationships.length ? 'Add a shortlisted prospect or active relationship first' : undefined} onClick={() => onExport('csv')}>Export CSV</Button><Button disabled={!prospects.length && !relationships.length} title={!prospects.length && !relationships.length ? 'Add a shortlisted prospect or active relationship first' : undefined} onClick={() => onExport('markdown')}>Export Markdown</Button></div></div>
    <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 2xl:grid-cols-2">
      <Panel title={`Shortlisted prospects · ${prospects.length}`} className="min-h-0">
        {prospects.length ? <div className="overflow-auto"><table className="w-full"><thead className="sticky top-0 bg-surface-raised text-left text-2xs text-text-muted"><tr><th className="p-2">Organisation</th><th className="p-2">Priority</th><th className="p-2">Status</th><th className="p-2">Product relevance</th><th className="p-2">Notes</th><th className="p-2">Updated</th></tr></thead><tbody>{prospects.map((annotation) => { const company = companyById.get(annotation.companyId); return <tr key={annotation.companyId} onClick={() => onCompany(annotation.companyId)} className="cursor-pointer border-b border-border/50 hover:bg-surface-hover"><td className="p-2 text-xs text-accent-bright">{company?.name ?? annotation.companyId}</td><td className="p-2"><Chip tone={annotation.priority === 'high' ? 'warn' : 'neutral'}>{prospectPriorityLabels[annotation.priority]}</Chip></td><td className="p-2 text-2xs">{prospectStatusLabels[annotation.status]}</td><td className="p-2 text-2xs text-text-muted">{productRelevance(company)}</td><td className="max-w-lg truncate p-2 text-2xs text-text-muted">{annotation.notes || '—'}</td><td className="num p-2 text-2xs text-text-dim">{dateLabel(annotation.updatedAt)}</td></tr> })}</tbody></table></div> : <Empty title="No shortlisted prospects">Open an organisation profile, check Shortlisted, then save the prospect record.</Empty>}
      </Panel>
      <Panel title={`Organisations we work with · ${relationships.length}`} className="min-h-0">
        {relationships.length ? <div className="overflow-auto"><table className="w-full"><thead className="sticky top-0 bg-surface-raised text-left text-2xs text-text-muted"><tr><th className="p-2">Organisation</th><th className="p-2">Product relevance</th><th className="p-2">Notes</th><th className="p-2">Updated</th></tr></thead><tbody>{relationships.map((annotation) => { const company = companyById.get(annotation.companyId); return <tr key={annotation.companyId} onClick={() => onCompany(annotation.companyId)} className="cursor-pointer border-b border-border/50 hover:bg-surface-hover"><td className="p-2 text-xs text-accent-bright">{company?.name ?? annotation.companyId}</td><td className="p-2 text-2xs text-text-muted">{productRelevance(company)}</td><td className="max-w-lg truncate p-2 text-2xs text-text-muted">{annotation.notes || '—'}</td><td className="num p-2 text-2xs text-text-dim">{dateLabel(annotation.updatedAt)}</td></tr> })}</tbody></table></div> : <Empty title="No active relationships">Set an organisation’s status to Working with to track an active relationship.</Empty>}
      </Panel>
    </div>
  </div>
}

export function SettingsPage({ payload, news, appVersion, packaged, updateStatus, updatePreference, updateBusy, onResetNews, onCompany, onCheckUpdates, onInstallUpdate, onToggleAutoCheck }: {
  payload: IndustryPayload
  news?: NewsPayload
  appVersion?: string
  packaged?: boolean
  updateStatus?: UpdateStatus
  updatePreference?: UpdatePreference
  updateBusy?: boolean
  onResetNews: () => void
  onCompany: (id: string) => void
  onCheckUpdates?: () => void
  onInstallUpdate?: () => void
  onToggleAutoCheck?: (autoCheck: boolean) => void
}) {
  const due = payload.dataset.companies.filter((company) => company.deepProfile && reviewDue(company.lastVerifiedAt))
  const status = updateStatus ?? { state: 'idle' as const }
  const statusLine = status.state === 'idle' ? 'No update check yet.'
    : status.state === 'unavailable' ? status.reason
    : status.state === 'checking' ? 'Checking for a newer Terminal build…'
    : status.state === 'up-to-date' ? `You are on the latest published build (v${status.version}).`
    : status.state === 'available' ? `Version v${status.version} is ready to download.`
    : status.state === 'downloading' ? `Downloading v${status.version}… ${status.percent}%`
    : status.state === 'ready' ? `Version v${status.version} is downloaded. Restart to finish installing.`
    : status.message
  const canInstall = status.state === 'available' || status.state === 'ready'
  return <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 overflow-auto p-2 xl:grid-cols-2">
    <Panel title="Reviewed dataset">
      <div className="space-y-3 p-4 text-2xs text-text-muted">
        <div className="grid grid-cols-2 gap-2">
          <span>Terminal version</span><span className="num text-right text-text">{appVersion ? `v${appVersion}` : '—'}</span>
          <span>Install type</span><span className="text-right text-text">{packaged == null ? '—' : packaged ? 'Installed build' : 'Developer run'}</span>
          <span>Dataset version</span><span className="num text-right text-text">v{payload.dataset.version}</span>
          <span>Generated</span><span className="num text-right text-text">{dateLabel(payload.dataset.generatedAt)}</span>
          <span>Organisations</span><span className="num text-right text-text">{payload.summary.organisations}</span>
          <span>Source records</span><span className="num text-right text-text">{payload.dataset.sources.length}</span>
          <span>Profiles due for review</span><span className={`num text-right ${due.length ? 'text-warn' : 'text-up'}`}>{due.length}</span>
        </div>
        <p className="border-t border-border pt-3 text-text-dim">This reviewed dataset ships inside the Terminal. Live news never writes to this dataset.</p>
      </div>
    </Panel>
    <Panel title="Live feed health" actions={<Button onClick={onResetNews} title="Refreshes live headlines only. Does not change the bundled dataset, shortlist, or Terminal install.">Clear news cache</Button>}>
      <FeedHealth feeds={news?.feeds ?? []}/>
    </Panel>
    <Panel title="Verification queue" className="min-h-64">
      {due.length ? <div className="divide-y divide-border overflow-auto">{due.map((company) => <button type="button" key={company.id} onClick={() => onCompany(company.id)} className="flex w-full p-3 text-left text-2xs hover:bg-surface-hover"><span>{company.name}</span><span className="num ml-auto text-warn">{dateLabel(company.lastVerifiedAt)}</span></button>)}</div> : <Empty>Every deep prospect is within the 90-day review window.</Empty>}
    </Panel>
    <Panel title="Updates" actions={<>
      <Button disabled={updateBusy || !onCheckUpdates} onClick={onCheckUpdates}>Check for updates</Button>
      {canInstall ? <Button disabled={updateBusy || !onInstallUpdate} onClick={onInstallUpdate}>Download and restart</Button> : null}
    </>}>
      <div className="space-y-3 p-4 text-2xs leading-5 text-text-muted">
        <p>You are on Terminal {appVersion ? `v${appVersion}` : '—'} ({packaged == null ? 'checking install type…' : packaged ? 'installed build' : 'developer run'}).</p>
        <p>{statusLine}</p>
        <label className="flex items-center gap-2 text-text">
          <input type="checkbox" className="accent-[var(--color-accent)]" checked={updatePreference?.autoCheck ?? true} disabled={!onToggleAutoCheck || updateBusy} onChange={(event) => onToggleAutoCheck?.(event.target.checked)}/>
          <span>Check for updates when Terminal starts</span>
        </label>
        <p className="text-text-dim">{packaged ? 'Updates install through the Windows setup. The Terminal notifies you; it does not silently replace itself.' : 'Day-to-day users should open the installed Windows build. This developer run is for people maintaining the Terminal.'}</p>
      </div>
    </Panel>
    <Panel title="Data boundaries">
      <div className="space-y-2 p-4 text-2xs leading-5 text-text-muted">
        <p>Reviewed company and funding facts ship with the Terminal and cite their sources.</p>
        <p>Live headlines are unreviewed discovery signals. They refresh about every half hour, and the Terminal can keep showing the last good copy for up to a day if the network fails.</p>
        <p>Your shortlist notes stay on this PC under your Windows user profile and keep working after you install a newer Terminal build.</p>
        <p>No share prices, automated lead scores, private contacts, authentication, or cloud synchronization are included.</p>
      </div>
    </Panel>
  </div>
}
