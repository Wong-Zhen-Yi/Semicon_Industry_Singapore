import { useEffect, useMemo, useState, type AnimationEvent } from 'react'
import type { Company, IndustryDataset, ProspectAnnotation, ProspectMutation } from '@shared/contract'
import { ExternalLink, X } from 'lucide-react'
import { api } from '@/api/client'
import { dateLabel, facilityCategoryLabels, facilityStatusLabels, kindLabels, money, reviewDue, stageLabels } from '@/lib/format'
import { Button, Chip, Empty, Panel } from './ui'

export function CompanyDetail({ company, dataset, annotation, onSave, onClose, leaving = false, onExitEnd }: { company: Company; dataset: IndustryDataset; annotation?: ProspectAnnotation; onSave: (value: ProspectMutation) => void; onClose: () => void; leaving?: boolean; onExitEnd?: () => void }) {
  const facilities = dataset.facilities.filter((facility) => facility.companyId === company.id)
  const rounds = dataset.fundingRounds.filter((round) => round.companyId === company.id)
  const sources = new Map(dataset.sources.map((source) => [source.id, source]))
  const [notes, setNotes] = useState(annotation?.notes ?? '')
  const [shortlisted, setShortlisted] = useState(annotation?.shortlisted ?? false)
  const [priority, setPriority] = useState<ProspectMutation['priority']>(annotation?.priority ?? 'medium')
  const [status, setStatus] = useState<ProspectMutation['status']>(annotation?.status ?? 'watching')
  const [saved, setSaved] = useState(false)
  useEffect(() => { setSaved(false) }, [company.id])
  useEffect(() => {
    setNotes(annotation?.notes ?? '')
    setShortlisted(annotation?.shortlisted ?? false)
    setPriority(annotation?.priority ?? 'medium')
    setStatus(annotation?.status ?? 'watching')
  }, [annotation, company.id])
  const cited = useMemo(() => [...new Set([...company.sourceIds, ...company.prospectTags.flatMap((tag) => tag.sourceIds), ...facilities.flatMap((facility) => facility.sourceIds), ...rounds.flatMap((round) => round.sourceIds)])].map((id) => sources.get(id)).filter(Boolean), [company, facilities, rounds, sources])
  const markDirty = <T,>(setter: (value: T) => void) => (value: T) => { setSaved(false); setter(value) }
  const onPanelAnimationEnd = (event: AnimationEvent<HTMLElement>) => { if (leaving && event.target === event.currentTarget) onExitEnd?.() }

  return <>
    <div className={`company-detail-scrim${leaving ? ' is-leaving' : ''}`} onClick={onClose} onAnimationEnd={(event) => { if (leaving && event.target === event.currentTarget) onExitEnd?.() }}/>
    <aside className={`company-detail-panel absolute inset-y-0 right-0 z-30 flex w-[min(47rem,82vw)] flex-col border-l border-accent-dim bg-bg shadow-2xl 2xl:w-[min(52rem,78vw)]${leaving ? ' is-leaving' : ''}`} onAnimationEnd={onPanelAnimationEnd}>
    <div className="flex h-12 shrink-0 items-center border-b border-border bg-surface px-3"><div className="min-w-0"><div className="truncate text-sm font-semibold">{company.name}</div><div className="truncate text-2xs text-text-muted">{kindLabels[company.kind]} · {company.singaporeRole}</div></div><button type="button" className="hit-target ml-auto shrink-0 text-text-muted hover:text-text" onClick={onClose} aria-label="Close company detail"><X size={17} /></button></div>
    <div className="min-h-0 flex-1 overflow-auto p-3">
      <div className="mb-3 flex flex-wrap gap-1">{company.valueChainStages.map((stage) => <Chip key={stage} tone="accent">{stageLabels[stage]}</Chip>)} {company.deepProfile ? <Chip tone="up">Deep profile</Chip> : null} {reviewDue(company.lastVerifiedAt) ? <Chip tone="warn">Review due</Chip> : null}</div>
      <p className="mb-3 max-w-[70ch] text-sm leading-6 text-text">{company.summary}</p>
      <div className="grid grid-cols-1 gap-2 xl:grid-cols-2">
        <Panel title="Singapore capabilities" className="min-h-44"><div className="space-y-2 overflow-auto p-3"><p className="text-2xs text-text-muted">{company.singaporeRole}</p><div className="flex flex-wrap gap-1">{company.segments.map((value) => <Chip key={value}>{value}</Chip>)}</div><ul className="space-y-1 text-2xs text-text-muted">{company.capabilities.map((value) => <li key={value}>— {value}</li>)}</ul></div></Panel>
        <Panel title="Prospect evidence" className="min-h-44">{company.prospectTags.length ? <div className="space-y-3 overflow-auto p-3">{company.prospectTags.map((tag) => <div key={`${tag.family}-${tag.tag}`}><Chip tone={tag.family === 'mla150' ? 'accent' : 'warn'}>{tag.family === 'mla150' ? 'MLA 150' : 'Metrology'} · {tag.tag}</Chip><p className="mt-1 text-2xs leading-5 text-text-muted">{tag.evidence}</p></div>)}</div> : <Empty>No equipment-relevance evidence has been curated yet.</Empty>}</Panel>
      </div>
      <div className="mt-2 grid grid-cols-1 gap-2 xl:grid-cols-2">
        <Panel title={`Facilities (${facilities.length})`} className="min-h-40">{facilities.length ? <div className="space-y-3 overflow-auto p-3">{facilities.map((facility) => <div key={facility.id}><div className="text-xs font-medium">{facility.name}</div><div className="text-2xs text-text-muted">{facility.categories.map((category) => facilityCategoryLabels[category]).join(' · ')} · {facilityStatusLabels[facility.status]}</div><div className="mt-1 text-2xs text-text-muted">{facility.address}</div>{facility.targetOperationalAt ? <div className="mt-1 text-2xs text-warn">Target operation: {facility.targetOperationalAt}</div> : null}<div className="mt-1 text-2xs text-text-muted">{facility.activities.join(' · ')}</div><div className="mt-1 text-2xs text-text-dim">{facility.cleanroomEvidence}</div></div>)}</div> : <Empty>No facility record yet.</Empty>}</Panel>
        <Panel title={`Funding (${rounds.length})`} className="min-h-40">{rounds.length ? <div className="overflow-auto">{rounds.map((round) => <div key={round.id} className="border-b border-border p-3"><div className="flex justify-between text-xs"><span>{round.roundType}</span><span className="num text-warn">{money(round.amount, round.currency)}</span></div><div className="mt-1 text-2xs text-text-muted">{dateLabel(round.announcedDate)} · {round.investors.join(', ') || 'Investors not recorded'}</div></div>)}</div> : <Empty>No verified funding event.</Empty>}</Panel>
      </div>
      <Panel title="Shortlist & notes" className="mt-2 min-h-56"><div className="space-y-3 p-3"><div className="flex gap-2"><label className="flex items-center gap-2 text-2xs text-text-muted"><input type="checkbox" checked={shortlisted} onChange={(event) => markDirty(setShortlisted)(event.target.checked)} /> Shortlisted</label><select aria-label="Prospect priority" value={priority} onChange={(event) => markDirty(setPriority)(event.target.value as ProspectMutation['priority'])} className="h-7 border border-border-strong bg-surface-raised px-2 text-2xs"><option value="high">High priority</option><option value="medium">Medium priority</option><option value="low">Low priority</option></select><select aria-label="Relationship status" value={status} onChange={(event) => markDirty(setStatus)(event.target.value as ProspectMutation['status'])} className="h-7 border border-border-strong bg-surface-raised px-2 text-2xs"><option value="watching">Watching</option><option value="target">Target</option><option value="contacted">Contacted</option><option value="working-with">Working with</option><option value="parked">Parked</option><option value="not-fit">Not fit</option></select></div><textarea value={notes} onChange={(event) => markDirty(setNotes)(event.target.value)} placeholder="Qualification notes, public contact route, process questions…" className="h-24 w-full resize-none border border-border-strong bg-bg p-2 text-2xs outline-none focus:border-accent"/><div className="flex items-center justify-end gap-2">{saved ? <span className="text-2xs text-up">Saved</span> : null}<Button onClick={() => { onSave({ companyId: company.id, shortlisted, priority, status, notes }); setSaved(true) }}>{saved ? 'Saved prospect record' : 'Save prospect record'}</Button></div></div></Panel>
      <Panel title={`Sources (${cited.length})`} className="mt-2 min-h-36"><div className="divide-y divide-border overflow-auto">{cited.map((source) => source ? <button key={source.id} type="button" onClick={() => void api.openExternal(source.url)} className="flex w-full items-center gap-2 px-3 py-2 text-left text-2xs text-text-muted hover:bg-surface-hover hover:text-text"><ExternalLink size={12}/><span className="truncate">{source.title}</span><span className="ml-auto shrink-0 text-text-dim">{source.publisher}</span></button> : null)}</div></Panel>
      <div className="mt-3 flex items-center text-2xs text-text-dim"><span>Last verified {dateLabel(company.lastVerifiedAt)}</span>{company.website ? <button onClick={() => void api.openExternal(company.website)} className="ml-auto flex items-center gap-1 text-accent-bright hover:underline"><ExternalLink size={12}/> Official website</button> : null}</div>
    </div>
  </aside>
  </>
}
