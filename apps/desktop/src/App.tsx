import { useCallback, useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Database, RefreshCw, Search, X } from 'lucide-react'
import type { Company, ProspectMutation } from '@shared/contract'
import { TABS } from '@shared/contract'
import { api, queryKeys } from '@/api/client'
import { CompanyDetail } from '@/components/CompanyDetail'
import { Empty } from '@/components/ui'
import { CompaniesPage, DashboardPage, EcosystemPage, FundingPage, SettingsPage, ShortlistPage, SignalsPage } from '@/pages/Pages'
import { FabMapPage } from '@/pages/FabMapPage'
import { SuppliersPage } from '@/pages/SuppliersPage'

export function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null)
  const [heldCompanyId, setHeldCompanyId] = useState<string | null>(null)
  const [detailLeaving, setDetailLeaving] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [commandQuery, setCommandQuery] = useState('')
  const queryClient = useQueryClient()
  const industryQuery = useQuery({ queryKey: queryKeys.industry, queryFn: () => api.industry(), staleTime: Infinity })
  const newsQuery = useQuery({ queryKey: queryKeys.news, queryFn: () => api.news(false), refetchInterval: 30 * 60_000 })
  const annotationQuery = useQuery({ queryKey: queryKeys.annotations, queryFn: () => api.annotations(), staleTime: Infinity })
  const appInfoQuery = useQuery({ queryKey: queryKeys.appInfo, queryFn: () => api.appInfo(), staleTime: Infinity })
  const updatePreferenceQuery = useQuery({ queryKey: queryKeys.updatePreference, queryFn: () => api.updatePreference(), staleTime: Infinity })
  const updateStatusQuery = useQuery({ queryKey: queryKeys.updateStatus, queryFn: () => api.updateStatus(), staleTime: 5_000, refetchInterval: 5_000 })
  const annotationMutation = useMutation({
    mutationFn: (value: ProspectMutation) => api.mutateAnnotation(value),
    onSuccess: (envelope) => queryClient.setQueryData(queryKeys.annotations, envelope),
  })
  const updatePreferenceMutation = useMutation({
    mutationFn: (value: { autoCheck: boolean }) => api.setUpdatePreference(value),
    onSuccess: (envelope) => queryClient.setQueryData(queryKeys.updatePreference, envelope),
  })
  const checkUpdatesMutation = useMutation({
    mutationFn: () => api.checkForUpdates(),
    onSuccess: (envelope) => queryClient.setQueryData(queryKeys.updateStatus, envelope),
  })
  const installUpdateMutation = useMutation({
    mutationFn: () => api.installUpdate(),
    onSuccess: (envelope) => queryClient.setQueryData(queryKeys.updateStatus, envelope),
  })
  const payload = industryQuery.data?.data
  const news = newsQuery.data?.data
  const annotations = annotationQuery.data?.data ?? []
  const heldCompany = payload?.dataset.companies.find((company) => company.id === heldCompanyId)
  const updateBusy = checkUpdatesMutation.isPending || installUpdateMutation.isPending || updatePreferenceMutation.isPending

  useEffect(() => {
    if (selectedCompanyId) { setHeldCompanyId(selectedCompanyId); setDetailLeaving(false) }
  }, [selectedCompanyId])

  const finishDetailClose = useCallback(() => { setHeldCompanyId(null); setDetailLeaving(false); setSelectedCompanyId(null) }, [])
  const closeDetail = useCallback(() => {
    if (!heldCompanyId || detailLeaving) return
    setSelectedCompanyId(null)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setHeldCompanyId(null); setDetailLeaving(false); return }
    setDetailLeaving(true)
  }, [detailLeaving, heldCompanyId])
  const openCompany = useCallback((id: string) => setSelectedCompanyId(id), [])
  const openTab = useCallback((id: string) => { setSelectedCompanyId(null); setHeldCompanyId(null); setDetailLeaving(false); setActiveTab(id) }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey && event.key.toLowerCase() === 'k') || (!event.ctrlKey && !event.altKey && event.key === '`')) { event.preventDefault(); setCommandOpen((value) => !value); return }
      if (event.key === 'Escape') { if (commandOpen) { setCommandOpen(false); return } closeDetail(); return }
      if (event.key === 'F5') { event.preventDefault(); void Promise.all([industryQuery.refetch(), newsQuery.refetch()]) }
      if (event.key === 'Tab' && event.ctrlKey) { event.preventDefault(); setSelectedCompanyId(null); setHeldCompanyId(null); setDetailLeaving(false); setActiveTab((current) => { const index = TABS.findIndex((tab) => tab.id === current); return TABS[(index + (event.shiftKey ? -1 : 1) + TABS.length) % TABS.length].id }) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeDetail, commandOpen, industryQuery, newsQuery])

  if (industryQuery.isLoading) return <div className="flex h-full items-center justify-center bg-bg text-text-muted">Loading reviewed ecosystem dataset…</div>
  if (!payload) return <div className="flex h-full items-center justify-center bg-bg text-down">The reviewed dataset could not be loaded.</div>

  return <div className="flex h-full flex-col bg-bg">
    <TopBar activeTab={activeTab} onTab={openTab} onSearch={() => setCommandOpen(true)} onRefresh={() => void Promise.all([industryQuery.refetch(), newsQuery.refetch()])} refreshing={industryQuery.isFetching || newsQuery.isFetching}/>
    <main className="relative flex min-h-0 flex-1 flex-col">
      {activeTab === 'dashboard' ? <DashboardPage payload={payload} news={news} onCompany={openCompany} onOpenSettings={() => openTab('settings')}/>
        : activeTab === 'ecosystem' ? <EcosystemPage payload={payload} onCompany={openCompany}/>
        : activeTab === 'fab-map' ? <FabMapPage payload={payload} onCompany={openCompany}/>
        : activeTab === 'companies' ? <CompaniesPage payload={payload} onCompany={openCompany}/>
        : activeTab === 'suppliers' ? <SuppliersPage suppliers={payload.dataset.suppliers} machines={payload.dataset.supplierMachines}/>
        : activeTab === 'funding' ? <FundingPage payload={payload} onCompany={openCompany}/>
        : activeTab === 'signals' ? <SignalsPage news={news} companies={payload.dataset.companies} refreshing={newsQuery.isFetching} onRefresh={() => void newsQuery.refetch()} onCompany={openCompany}/>
        : activeTab === 'shortlist' ? <ShortlistPage companies={payload.dataset.companies} annotations={annotations} onCompany={setSelectedCompanyId} onExport={(format) => void api.exportShortlist(format)}/>
        : <SettingsPage
            payload={payload}
            news={news}
            appVersion={appInfoQuery.data?.data.version}
            packaged={appInfoQuery.data?.data.packaged}
            updateStatus={updateStatusQuery.data?.data}
            updatePreference={updatePreferenceQuery.data?.data}
            updateBusy={updateBusy}
            onCompany={openCompany}
            onResetNews={() => void api.resetNewsCache().then(() => newsQuery.refetch())}
            onCheckUpdates={() => checkUpdatesMutation.mutate()}
            onInstallUpdate={() => installUpdateMutation.mutate()}
            onToggleAutoCheck={(autoCheck) => updatePreferenceMutation.mutate({ autoCheck })}
          />
      }
      {heldCompany ? <CompanyDetail company={heldCompany} dataset={payload.dataset} annotation={annotations.find((entry) => entry.companyId === heldCompany.id)} onSave={(value) => annotationMutation.mutate(value)} onClose={closeDetail} leaving={detailLeaving} onExitEnd={finishDetailClose}/> : null}
    </main>
    <StatusBar appVersion={appInfoQuery.data?.data.version} source={industryQuery.data?.meta.source ?? ''} newsFreshness={newsQuery.data?.meta.freshness ?? 'failed'} fetchedAt={newsQuery.data?.meta.fetchedAt ?? industryQuery.data?.meta.fetchedAt ?? 0} feeds={news?.feeds.length ?? 0} onOpenSignals={() => openTab('signals')}/>
    {commandOpen ? <CommandPalette companies={payload.dataset.companies} query={commandQuery} onQuery={setCommandQuery} onClose={() => setCommandOpen(false)} onCompany={(id) => { setCommandOpen(false); setCommandQuery(''); openCompany(id) }}/>: null}
  </div>
}

function TopBar({ activeTab, onTab, onSearch, onRefresh, refreshing }: { activeTab: string; onTab: (id: string) => void; onSearch: () => void; onRefresh: () => void; refreshing: boolean }) {
  const [now, setNow] = useState(new Date())
  useEffect(() => { const timer = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(timer) }, [])
  return <header className="chrome-bar drag flex h-12 shrink-0 items-center border-b border-border px-2">
    <div className="mr-2 flex shrink-0 items-center gap-2 2xl:mr-3">
      <div className="flex size-7 items-center justify-center border border-accent bg-accent-dim text-[10px] font-bold tracking-widest text-accent-bright">SST</div>
      <div className="hidden xl:block 2xl:hidden text-[10px] font-semibold tracking-[.16em] text-text-muted">TERMINAL</div>
      <div className="hidden 2xl:block"><div className="text-[11px] font-semibold tracking-[.12em]">SINGAPORE SEMICONDUCTOR</div><div className="text-[9px] tracking-[.22em] text-text-dim">RESEARCH TERMINAL</div></div>
    </div>
    <nav className="no-drag flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto 2xl:gap-1">{TABS.map((tab) => <button key={tab.id} type="button" onClick={() => onTab(tab.id)} className={`h-8 shrink-0 border px-2.5 text-2xs 2xl:px-3 ${activeTab === tab.id ? 'border-accent bg-accent-dim text-text' : 'border-border-strong bg-surface-raised text-text-muted hover:bg-surface-hover hover:text-text'}`}>{tab.label}</button>)}</nav>
    <button type="button" onClick={onSearch} className="no-drag ml-2 flex h-8 w-52 shrink-0 items-center gap-2 border border-border-strong bg-bg px-2 text-2xs text-text-dim hover:border-accent 2xl:w-56" title="Search organisations (Ctrl K)"><Search size={13}/><span className="truncate">Search organisations…</span><span className="ml-auto shrink-0 num text-[10px]">Ctrl K</span></button>
    <span className="num no-drag w-20 text-center text-2xs text-text-muted 2xl:w-24">{now.toLocaleTimeString('en-SG', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
    <button type="button" onClick={onRefresh} title="Reload data (F5)" className="no-drag flex size-8 items-center justify-center border border-border-strong bg-surface-raised text-text-muted hover:bg-surface-hover"><RefreshCw size={13} className={refreshing ? 'animate-spin' : ''}/></button>
    <WindowControls/>
  </header>
}

function WindowControls() { return <div className="no-drag ml-1 flex">{([['minimize','─','Minimize'],['maximize','□','Maximize'],['close','✕','Close']] as const).map(([action, glyph, label]) => <button key={action} aria-label={label} onClick={() => void api.windowControl(action)} className={`h-12 w-11 text-xs text-text-muted ${action === 'close' ? 'hover:bg-down hover:text-white' : 'hover:bg-surface-hover'}`}>{glyph}</button>)}</div> }

function StatusBar({ appVersion, source, newsFreshness, fetchedAt, feeds, onOpenSignals }: { appVersion?: string; source: string; newsFreshness: string; fetchedAt: number; feeds: number; onOpenSignals: () => void }) {
  const tone = newsFreshness === 'fresh' ? 'text-up' : newsFreshness === 'stale' ? 'text-warn' : 'text-down'
  return <footer className="chrome-bar flex h-8 shrink-0 items-center gap-3 border-t border-border px-2 text-2xs"><Database size={12} className="text-accent"/><span className="text-up">Reviewed data: OK</span><span className="text-text-dim">|</span><button type="button" onClick={onOpenSignals} title="Open Signals" className={`${tone} hover:underline`}>Live news: {newsFreshness}</button><span className="text-text-dim">{feeds} feeds</span><span className="ml-auto num text-text-muted">{appVersion ? `Terminal v${appVersion}` : 'Terminal —'}</span><span className="text-text-dim">|</span><span className="text-text-dim">{source}</span><span className="text-text-dim">|</span><span className="num text-text-muted">{fetchedAt ? new Date(fetchedAt).toLocaleString('en-SG') : 'not refreshed'}</span></footer>
}

export function CommandPalette({ companies, query, onQuery, onClose, onCompany }: { companies: Company[]; query: string; onQuery: (value: string) => void; onClose: () => void; onCompany: (id: string) => void }) {
  const results = useMemo(() => companies.filter((company) => `${company.name} ${company.summary} ${company.segments.join(' ')}`.toLowerCase().includes(query.toLowerCase())).slice(0, 10), [companies, query])
  const [activeIndex, setActiveIndex] = useState(0)
  useEffect(() => { setActiveIndex(0) }, [query])
  const move = (delta: number) => { if (!results.length) return; setActiveIndex((index) => (index + delta + results.length) % results.length) }
  return <div className="fixed inset-0 z-50 flex justify-center bg-black/70 pt-[10vh]" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose() }}><div className="command-palette-panel flex h-fit max-h-[70vh] w-[44rem] flex-col border border-accent shadow-2xl"><div className="flex h-12 items-center border-b border-border px-3"><Search size={16} className="text-accent"/><input autoFocus value={query} onChange={(event) => onQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'ArrowDown') { event.preventDefault(); move(1); return } if (event.key === 'ArrowUp') { event.preventDefault(); move(-1); return } if (event.key === 'Enter' && query.trim() && results[activeIndex]) { event.preventDefault(); onCompany(results[activeIndex].id) } }} placeholder="Search organisations and capabilities…" className="h-full flex-1 bg-transparent px-3 text-sm outline-none"/><button type="button" className="hit-target text-text-muted hover:text-text" aria-label="Close search" onClick={onClose}><X size={16}/></button></div><div className="max-h-[55vh] overflow-auto" role="listbox">{!query ? <Empty>Start typing to search organisations. ↑↓ to move · Enter to open</Empty> : results.length ? <><div className="px-3 py-2 text-[10px] tracking-widest text-text-dim uppercase">Organisations</div>{results.map((company, index) => <button key={company.id} type="button" role="option" aria-selected={index === activeIndex} onMouseEnter={() => setActiveIndex(index)} onClick={() => onCompany(company.id)} className={`w-full border-t border-border/40 px-3 py-2 text-left ${index === activeIndex ? 'bg-surface-hover' : 'hover:bg-surface-hover'}`}><div className="text-xs">{company.name}</div><div className="mt-1 truncate text-2xs text-text-dim">{company.summary}</div></button>)}</> : <Empty>No matching organisation.</Empty>}</div></div></div>
}
