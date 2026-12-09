import { useEffect, useMemo, useState } from 'react'
import { Building2, Crosshair, MapPin, Search, X } from 'lucide-react'
import type { GeoJsonObject } from 'geojson'
import { CircleMarker, GeoJSON, MapContainer, Pane, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet'
import type { Company, Facility, FacilityCategory, IndustryPayload } from '@shared/contract'
import { Button, Empty, MetricCard, Panel } from '@/components/ui'
import { facilityCategoryLabels, facilityStatusLabels } from '@/lib/format'
import singaporeOutline from '@/assets/singapore-outline.json'

type CategoryFilter = 'all' | FacilityCategory
type StatusFilter = 'all' | 'active' | 'pipeline'
type BasemapStatus = 'loading' | 'online' | 'partial' | 'offline'

interface FabLocation {
  facility: Facility
  company: Company
}

interface LocationGroup {
  key: string
  latitude: number
  longitude: number
  locations: FabLocation[]
}

const SINGAPORE_CENTER: [number, number] = [1.3521, 103.8198]
const SINGAPORE_BOUNDS: [[number, number], [number, number]] = [[1.19, 103.58], [1.49, 104.08]]
const ONEMAP_BOUNDS: [[number, number], [number, number]] = [[1.144, 103.536], [1.494, 104.502]]
const oneMapTiles = 'https://www.onemap.gov.sg/maps/tiles/Night/{z}/{x}/{y}.png'
const oneMapAttribution = '<img src="https://www.onemap.gov.sg/web-assets/images/logo/om_logo.png" class="fab-onemap-logo" alt="" /> <a href="https://www.onemap.gov.sg/" target="_blank" rel="noopener noreferrer">OneMap</a> &copy; contributors | <a href="https://www.sla.gov.sg/" target="_blank" rel="noopener noreferrer">Singapore Land Authority</a>'
const outlineAttribution = '<a href="https://data.gov.sg/datasets/d_2cc750190544007400b2cfd5d7f53209/view" target="_blank" rel="noopener noreferrer">URA Master Plan 2025</a>'
const basemapLabels: Record<BasemapStatus, string> = {
  loading: 'Loading OneMap tiles…',
  online: 'OneMap basemap',
  partial: 'OneMap tiles partially available · Singapore outline shown',
  offline: 'OneMap tiles unavailable · Singapore outline shown',
}
const categoryOrder: FacilityCategory[] = ['front-end-fab', 'wafer-materials', 'packaging-test', 'research-pilot']

const categoryColors: Record<FacilityCategory, string> = {
  'front-end-fab': '#22b8cf',
  'wafer-materials': '#8b9cf6',
  'packaging-test': '#43d49b',
  'research-pilot': '#f0b44d',
}

const isPipeline = (facility: Facility) => facility.status !== 'operational' && facility.status !== 'ramping'
const markerColor = (location: FabLocation) => categoryColors[location.facility.categories[0]]

export function fabLocations(payload: IndustryPayload): FabLocation[] {
  const companyById = new Map(payload.dataset.companies.map((company) => [company.id, company]))
  return payload.dataset.facilities.flatMap((facility) => {
    const company = companyById.get(facility.companyId)
    return company && facility.categories.length ? [{ facility, company }] : []
  }).sort((a, b) => b.company.lastVerifiedAt.localeCompare(a.company.lastVerifiedAt) || a.company.name.localeCompare(b.company.name) || a.facility.name.localeCompare(b.facility.name))
}

function groupLocations(locations: FabLocation[]): LocationGroup[] {
  const groups = new Map<string, FabLocation[]>()
  locations.forEach((location) => {
    const key = `${location.facility.latitude.toFixed(6)},${location.facility.longitude.toFixed(6)}`
    groups.set(key, [...(groups.get(key) ?? []), location])
  })
  return [...groups].map(([key, group]) => ({
    key,
    latitude: group[0].facility.latitude,
    longitude: group[0].facility.longitude,
    locations: group,
  }))
}

function MapViewport({ groups, selected }: { groups: LocationGroup[]; selected?: FabLocation }) {
  const map = useMap()

  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize({ debounceMoveend: true }))
    observer.observe(map.getContainer())
    return () => observer.disconnect()
  }, [map])

  useEffect(() => {
    if (selected) {
      map.flyTo([selected.facility.latitude, selected.facility.longitude], Math.max(map.getZoom(), 14), { duration: 0.55 })
      return
    }
    if (groups.length === 0) return
    if (groups.length === 1) map.setView([groups[0].latitude, groups[0].longitude], 14)
    else map.fitBounds(groups.map((group) => [group.latitude, group.longitude]), { padding: [48, 48], maxZoom: 13 })
  }, [groups, map, selected])

  return null
}

function FacilityBadges({ facility }: { facility: Facility }) {
  return <div className="mt-1 flex flex-wrap gap-1">
    {facility.categories.map((category) => <span key={category} className="border px-1 py-0.5 text-[9px]" style={{ borderColor: categoryColors[category], color: categoryColors[category] }}>{facilityCategoryLabels[category]}</span>)}
    <span className={`border px-1 py-0.5 text-[9px] ${isPipeline(facility) ? 'border-warn text-warn' : 'border-border-strong text-text-muted'}`}>{facilityStatusLabels[facility.status]}</span>
  </div>
}

export function FabMapPage({ payload, onCompany }: { payload: IndustryPayload; onCompany: (id: string) => void }) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [basemapStatus, setBasemapStatus] = useState<BasemapStatus>('loading')
  const locations = useMemo(() => fabLocations(payload), [payload])
  const filtered = useMemo(() => locations.filter((location) => {
    const matchesCategory = categoryFilter === 'all' || location.facility.categories.includes(categoryFilter)
    const pipeline = isPipeline(location.facility)
    const matchesStatus = statusFilter === 'all' || (statusFilter === 'pipeline' ? pipeline : !pipeline)
    const text = `${location.company.name} ${location.company.aliases.join(' ')} ${location.facility.name} ${location.facility.address} ${location.facility.activities.join(' ')} ${location.facility.categories.map((category) => facilityCategoryLabels[category]).join(' ')} ${facilityStatusLabels[location.facility.status]}`.toLowerCase()
    return matchesCategory && matchesStatus && (!query || text.includes(query.toLowerCase()))
  }), [categoryFilter, locations, query, statusFilter])
  const groups = useMemo(() => groupLocations(filtered), [filtered])
  const selected = locations.find((location) => location.facility.id === selectedId)
  const activeCount = locations.filter((location) => !isPipeline(location.facility)).length
  const pipelineCount = locations.length - activeCount
  const operatorCount = new Set(locations.map((location) => location.company.id)).size

  useEffect(() => {
    if (selectedId && !filtered.some((location) => location.facility.id === selectedId)) setSelectedId(null)
  }, [filtered, selectedId])

  return <div className="flex min-h-0 flex-1 flex-col gap-2 p-2">
    <div className="grid shrink-0 grid-cols-2 gap-2 2xl:grid-cols-4">
      <MetricCard label="Total sites" value={locations.length} detail="Reviewed Singapore production network" />
      <MetricCard label="Operational / ramping" value={activeCount} detail="Active manufacturing and research sites" tone="up" />
      <MetricCard label="Pipeline sites" value={pipelineCount} detail="Announced, in construction or in fit-out" tone="warn" />
      <MetricCard label="Distinct operators" value={operatorCount} detail="Organisations with mapped sites" />
    </div>
    <div className="grid min-h-0 flex-1 grid-cols-[20rem_1fr] gap-2 2xl:grid-cols-[24rem_1fr]">
      <Panel title={`Facility directory · ${filtered.length} shown`}>
        <div className="shrink-0 border-b border-border p-2">
          <label className="flex h-8 items-center border border-border-strong bg-bg px-2 focus-within:border-accent">
            <Search size={13} className="shrink-0 text-text-dim" />
            <input aria-label="Search facilities" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search site, operator, category, or activity…" className="h-full min-w-0 flex-1 bg-transparent px-2 text-xs outline-none" />
            {query ? <button type="button" aria-label="Clear facility search" onClick={() => setQuery('')} className="text-text-dim hover:text-text"><X size={13}/></button> : null}
          </label>
          <div className="mt-2 flex flex-wrap gap-1">
            <Button active={categoryFilter === 'all'} onClick={() => setCategoryFilter('all')}>All <span className="num text-text-dim">{locations.length}</span></Button>
            {categoryOrder.map((category) => <Button key={category} active={categoryFilter === category} onClick={() => setCategoryFilter(category)}>{facilityCategoryLabels[category]} <span className="num text-text-dim">{locations.filter((location) => location.facility.categories.includes(category)).length}</span></Button>)}
          </div>
          <div className="mt-1 flex gap-1">
            <Button active={statusFilter === 'all'} onClick={() => setStatusFilter('all')}>All statuses</Button>
            <Button active={statusFilter === 'active'} onClick={() => setStatusFilter('active')}>Operational / ramping <span className="num text-text-dim">{activeCount}</span></Button>
            <Button active={statusFilter === 'pipeline'} onClick={() => setStatusFilter('pipeline')}>Pipeline <span className="num text-text-dim">{pipelineCount}</span></Button>
          </div>
        </div>
        {filtered.length ? <div className="min-h-0 flex-1 divide-y divide-border overflow-auto">{filtered.map((location, index) => {
          const active = location.facility.id === selectedId
          return <div key={location.facility.id} className={`group flex items-stretch ${active ? 'bg-accent-dim/45' : 'hover:bg-surface-hover'}`}>
            <button type="button" onClick={() => setSelectedId(location.facility.id)} className="flex min-w-0 flex-1 items-start gap-2 p-2 text-left">
              <span className={`num mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px] ${isPipeline(location.facility) ? 'border-dashed' : ''}`} style={{ borderColor: markerColor(location), color: markerColor(location) }}>{index + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium">{location.company.name}</span>
                <span className="mt-0.5 block truncate text-[11px] text-text-dim">{location.facility.name}</span>
                <span className="mt-1 block text-[10px] leading-4 text-text-muted">{location.facility.address}</span>
                <FacilityBadges facility={location.facility}/>
              </span>
            </button>
            <button type="button" title={`Open ${location.company.name} profile`} aria-label={`Open ${location.company.name} profile`} onClick={() => onCompany(location.company.id)} className="w-9 shrink-0 border-l border-transparent text-text-dim hover:border-border hover:bg-surface-raised hover:text-accent-bright"><Building2 size={14} className="mx-auto"/></button>
          </div>
        })}</div> : <Empty>No facilities match these filters.</Empty>}
        {selected ? <div className="shrink-0 border-t border-accent bg-surface-raised p-3">
          <div className="flex items-start gap-2"><Crosshair size={14} className="mt-0.5 shrink-0 text-accent-bright"/><div className="min-w-0"><div className="text-xs font-semibold">{selected.company.name}</div><div className="mt-0.5 text-[11px] text-text-muted">{selected.facility.name}</div><FacilityBadges facility={selected.facility}/><div className="mt-2 text-[11px] leading-4 text-text-muted">{selected.facility.address}</div>{selected.facility.targetOperationalAt ? <div className="mt-1 text-[11px] text-warn">Target operation: {selected.facility.targetOperationalAt}</div> : null}<div className="mt-1 text-[11px] leading-4 text-text-muted">{selected.facility.activities.join(' · ')}</div><div className="mt-1 text-[10px] leading-4 text-text-dim">{selected.facility.cleanroomEvidence}</div></div></div>
          <button type="button" onClick={() => onCompany(selected.company.id)} className="mt-2 h-7 w-full border border-accent bg-accent-dim text-2xs text-accent-bright hover:bg-accent/20">Open company profile</button>
        </div> : null}
      </Panel>
      <Panel title="Singapore semiconductor production network" actions={<div className="flex items-center gap-3 text-[10px] text-text-dim">{categoryOrder.map((category) => <span key={category} className="inline-flex items-center gap-1"><span className="size-2 rounded-full" style={{ backgroundColor: categoryColors[category] }}/>{facilityCategoryLabels[category]}</span>)}<span className="inline-flex items-center gap-1"><span className="size-2 rounded-full border border-dashed border-warn"/>Pipeline</span></div>}>
        <div className="relative isolate min-h-0 flex-1 bg-bg">
          <MapContainer center={SINGAPORE_CENTER} zoom={11} minZoom={11} maxZoom={18} maxBounds={SINGAPORE_BOUNDS} maxBoundsViscosity={0.7} scrollWheelZoom className="absolute inset-0" zoomControl>
            <Pane name="fab-outline" style={{ zIndex: 190, pointerEvents: 'none' }}>
              <GeoJSON data={singaporeOutline as GeoJsonObject} pane="fab-outline" interactive={false} attribution={outlineAttribution}/>
            </Pane>
            <TileLayer url={oneMapTiles} bounds={ONEMAP_BOUNDS} attribution={oneMapAttribution} eventHandlers={{
              load: (event) => {
                const tiles: HTMLElement | undefined = event.target.getContainer()
                if (!tiles?.querySelector('.leaflet-tile-loaded')) setBasemapStatus('offline')
                else if (tiles.querySelector('.leaflet-tile:not(.leaflet-tile-loaded)')) setBasemapStatus('partial')
                else setBasemapStatus('online')
              },
            }}/>
            <MapViewport groups={groups} selected={selected}/>
            {groups.map((group) => {
              const primary = group.locations[0]
              const pipeline = group.locations.some((location) => isPipeline(location.facility))
              const color = markerColor(primary)
              return <CircleMarker key={group.key} center={[group.latitude, group.longitude]} radius={group.locations.length > 1 ? 11 : 8} pathOptions={{ color: pipeline ? color : '#d9e6ef', weight: pipeline ? 2 : 1, dashArray: pipeline ? '4 3' : undefined, fillColor: color, fillOpacity: pipeline ? 0.48 : 0.92 }} eventHandlers={{ click: () => setSelectedId(primary.facility.id) }}>
                <Tooltip direction="top" offset={[0, -4]} opacity={1}>
                  <div className="min-w-40"><strong>{group.locations.length > 1 ? `${group.locations.length} sites at this coordinate` : primary.company.name}</strong>{group.locations.map((location) => <div key={location.facility.id}>{location.facility.name} · {facilityStatusLabels[location.facility.status]}</div>)}</div>
                </Tooltip>
                <Popup>
                  <div className="fab-popup"><div className="fab-popup-kicker"><MapPin size={12}/>Reviewed Singapore facility</div>{group.locations.map((location) => <button type="button" key={location.facility.id} onClick={() => onCompany(location.company.id)}><strong>{location.company.name}</strong><span>{location.facility.name}</span><span>{facilityCategoryLabels[location.facility.categories[0]]} · {facilityStatusLabels[location.facility.status]}</span><span>{location.facility.address}</span>{location.facility.targetOperationalAt ? <span>Target operation: {location.facility.targetOperationalAt}</span> : null}<span>{location.facility.activities.slice(0, 3).join(' · ')}</span></button>)}</div>
                </Popup>
              </CircleMarker>
            })}
          </MapContainer>
          <div className="pointer-events-none absolute right-3 top-3 z-[500] border border-border-strong bg-bg/90 px-2 py-1.5 text-[10px] text-text-muted shadow-lg backdrop-blur-sm"><span className="text-text">{groups.length}</span> mapped coordinates · <span className="text-text">{filtered.length}</span> sites</div>
        </div>
        <div className="flex h-7 shrink-0 items-center gap-2 border-t border-border px-2 text-[10px] text-text-muted">
          <MapPin size={11}/>
          <span role="status">{basemapLabels[basemapStatus]}</span>
          <span className="ml-auto">Pins reflect address or campus precision</span>
        </div>
      </Panel>
    </div>
  </div>
}
