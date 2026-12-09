import { useMemo, useState } from 'react'
import { Building2, ExternalLink, Factory, FlaskConical, Search, X } from 'lucide-react'
import type { MachineMarket, Supplier, SupplierMachine } from '@shared/contract'
import { api } from '@/api/client'
import { dateLabel } from '@/lib/format'
import { Button, Chip, Empty, Panel } from '@/components/ui'

const categoryLabels: Record<SupplierMachine['category'], string> = {
  'maskless-aligner': 'Maskless aligner',
  'laser-lithography': 'Laser lithography',
  'maskless-stepper': 'Maskless stepper',
  'nanolithography': 'Nanolithography',
  'volume-pattern-generator': 'Volume pattern generator',
  'mask-writer': 'Mask writer',
}

export function SuppliersPage({ suppliers, machines }: { suppliers: Supplier[]; machines: SupplierMachine[] }) {
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? '')
  const [selectedMachineId, setSelectedMachineId] = useState<string | null>(machines[0]?.id ?? null)
  const [market, setMarket] = useState<MachineMarket | 'all'>('all')
  const [query, setQuery] = useState('')
  const supplier = suppliers.find((entry) => entry.id === supplierId)
  const visibleMachines = useMemo(() => machines.filter((machine) => {
    const searchable = `${machine.name} ${machine.tagline} ${machine.summary} ${machine.applications.join(' ')}`.toLowerCase()
    return machine.supplierId === supplierId && (market === 'all' || machine.market === market) && searchable.includes(query.trim().toLowerCase())
  }), [machines, market, query, supplierId])
  const selectedMachine = machines.find((machine) => machine.id === selectedMachineId && machine.supplierId === supplierId) ?? visibleMachines[0]
  const researchCount = machines.filter((machine) => machine.supplierId === supplierId && machine.market === 'research-development').length
  const industrialCount = machines.filter((machine) => machine.supplierId === supplierId && machine.market === 'industrial').length

  if (!supplier) return <Empty>No reviewed suppliers.</Empty>

  return <div className="grid min-h-0 flex-1 grid-cols-[13rem_minmax(18rem,.9fr)_minmax(20rem,1.1fr)] gap-2 p-2 2xl:grid-cols-[15rem_minmax(23rem,.9fr)_minmax(26rem,1.1fr)]">
    <Panel title={`Suppliers · ${suppliers.length}`}>
      <div className="divide-y divide-border overflow-auto">{suppliers.map((entry) => <button key={entry.id} type="button" onClick={() => { setSupplierId(entry.id); setSelectedMachineId(entry.machineIds[0] ?? null); setMarket('all'); setQuery('') }} className={`w-full p-3 text-left ${supplierId === entry.id ? 'bg-accent-dim/30' : 'hover:bg-surface-hover'}`}><div className="flex items-center gap-2"><Building2 size={14} className={supplierId === entry.id ? 'text-accent-bright' : 'text-text-dim'}/><span className="text-xs font-semibold">{entry.name}</span></div><div className="mt-2 text-[11px] text-text-dim">{entry.headquarters}</div><div className="num mt-1 text-[11px] text-text-muted">{entry.machineIds.length} machine families</div></button>)}</div>
      <div className="mt-auto border-t border-border p-3 text-[11px] leading-4 text-text-dim">Additional equipment suppliers can be added to the reviewed catalog without changing this page.</div>
    </Panel>

    <Panel title={`${supplier.name} · machine portfolio`} actions={<button type="button" onClick={() => void api.openExternal(supplier.website)} className="flex items-center gap-1 px-1 text-[11px] text-accent-bright hover:text-text">Website <ExternalLink size={11}/></button>}>
      <div className="shrink-0 border-b border-border p-3"><p className="text-xs leading-5 text-text-muted">{supplier.summary}</p><div className="mt-2 flex flex-wrap gap-1">{supplier.specialties.map((specialty) => <Chip key={specialty} tone="accent">{specialty}</Chip>)}</div><div className="mt-3 flex gap-1"><Button active={market === 'all'} onClick={() => setMarket('all')}>All <span className="num text-text-dim">{supplier.machineIds.length}</span></Button><Button active={market === 'research-development'} onClick={() => setMarket('research-development')}>R&amp;D <span className="num text-text-dim">{researchCount}</span></Button><Button active={market === 'industrial'} onClick={() => setMarket('industrial')}>Industrial <span className="num text-text-dim">{industrialCount}</span></Button></div><label className="mt-2 flex h-8 items-center gap-2 border border-border-strong bg-bg px-2 focus-within:border-accent"><Search size={13} className="shrink-0 text-text-dim"/><input aria-label="Search machines" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search machines or applications…" className="min-w-0 flex-1 bg-transparent text-2xs outline-none"/>{query ? <button type="button" aria-label="Clear machine search" onClick={() => setQuery('')} className="text-text-dim hover:text-text"><X size={13}/></button> : null}</label></div>
      {visibleMachines.length ? <div className="divide-y divide-border overflow-auto">{visibleMachines.map((machine) => <button key={machine.id} type="button" onClick={() => setSelectedMachineId(machine.id)} className={`w-full p-3 text-left ${selectedMachine?.id === machine.id ? 'bg-accent-dim/25' : 'hover:bg-surface-hover'}`}><div className="flex items-start gap-2"><span className="mt-0.5 flex size-7 shrink-0 items-center justify-center border border-border-strong bg-bg">{machine.market === 'industrial' ? <Factory size={14} className="text-warn"/> : <FlaskConical size={14} className="text-accent-bright"/>}</span><span className="min-w-0"><span className="block text-xs font-semibold">{machine.name}</span><span className="mt-0.5 block text-[11px] text-text-dim">{categoryLabels[machine.category]}</span></span><Chip tone={machine.market === 'industrial' ? 'warn' : 'up'}>{machine.market === 'industrial' ? 'Industrial' : 'R&D'}</Chip></div><p className="mt-2 line-clamp-2 text-[11px] leading-4 text-text-muted">{machine.tagline}</p></button>)}</div> : <Empty>No machines match this filter.</Empty>}
    </Panel>

    <Panel title={selectedMachine?.name ?? 'Machine information'} actions={selectedMachine ? <button type="button" onClick={() => void api.openExternal(selectedMachine.productUrl)} className="flex items-center gap-1 px-1 text-[11px] text-accent-bright hover:text-text">Product page <ExternalLink size={11}/></button> : undefined}>
      {selectedMachine ? <div className="overflow-auto"><div className="border-b border-border bg-bg/40 p-4"><div className="flex items-center gap-2"><Chip tone={selectedMachine.market === 'industrial' ? 'warn' : 'up'}>{selectedMachine.market === 'industrial' ? 'Industrial production' : 'Research & development'}</Chip><span className="text-[11px] text-text-dim">{categoryLabels[selectedMachine.category]}</span></div><h1 className="mt-3 text-lg font-semibold tracking-tight">{selectedMachine.name}</h1><p className="mt-1 text-xs leading-5 text-accent-bright">{selectedMachine.tagline}</p><p className="mt-3 text-xs leading-5 text-text-muted">{selectedMachine.summary}</p></div><div className="grid grid-cols-2 gap-px border-b border-border bg-border">{selectedMachine.highlights.map((highlight) => <div key={highlight.label} className="bg-surface p-3"><div className="text-[10px] tracking-[.12em] text-text-dim uppercase">{highlight.label}</div><div className="num mt-1 text-xs text-text">{highlight.value}</div></div>)}</div><div className="p-4"><h2 className="text-[10px] font-semibold tracking-[.12em] text-text-muted uppercase">Applications</h2><div className="mt-2 flex flex-wrap gap-1">{selectedMachine.applications.map((application) => <Chip key={application}>{application}</Chip>)}</div><div className="mt-5 border-t border-border pt-3 text-[11px] text-text-dim">Reviewed {dateLabel(selectedMachine.lastVerifiedAt)} · Specifications vary by configuration. Confirm requirements with the supplier.</div></div></div> : <Empty>Select a machine to see its information.</Empty>}
    </Panel>
  </div>
}
