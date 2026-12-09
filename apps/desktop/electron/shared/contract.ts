export type Freshness = 'fresh' | 'cached' | 'stale' | 'partial' | 'failed'

export interface EnvelopeMeta {
  source: string
  freshness: Freshness
  fetchedAt: number
  cacheAgeSeconds?: number
  failureReason?: string
}

export interface EnvelopeError {
  source: string
  operation: string
  reason: string
}

export interface Envelope<T> {
  data: T
  meta: EnvelopeMeta
  errors: EnvelopeError[]
}

export type OrganisationKind = 'mnc' | 'sg-company' | 'startup' | 'research' | 'university' | 'association' | 'government'
export type Lifecycle = 'startup' | 'scaleup' | 'established' | 'institution'
export type ValueChainStage = 'design-ip' | 'materials' | 'equipment' | 'wafer-fab' | 'packaging' | 'test-metrology' | 'services' | 'research-talent'
export type ProductFamily = 'mla150' | 'optical-surface-metrology'
export type FacilityCategory = 'front-end-fab' | 'wafer-materials' | 'packaging-test' | 'research-pilot'
export type FacilityStatus = 'operational' | 'ramping' | 'fit-out' | 'under-construction' | 'announced'
export type CoordinatePrecision = 'exact-address' | 'campus' | 'industrial-park'
export type MachineMarket = 'research-development' | 'industrial'
export type MachineCategory = 'maskless-aligner' | 'laser-lithography' | 'maskless-stepper' | 'nanolithography' | 'volume-pattern-generator' | 'mask-writer'

export interface ProspectTag {
  family: ProductFamily
  tag: string
  evidence: string
  sourceIds: string[]
  lastVerifiedAt: string
}

export interface Company {
  id: string
  name: string
  aliases: string[]
  kind: OrganisationKind
  lifecycle: Lifecycle
  headquartersCountry: string
  singaporeRole: string
  summary: string
  website: string
  foundedYear?: number
  valueChainStages: ValueChainStage[]
  segments: string[]
  capabilities: string[]
  facilityIds: string[]
  prospectTags: ProspectTag[]
  fundingRoundIds: string[]
  sourceIds: string[]
  lastVerifiedAt: string
  deepProfile: boolean
}

export interface Facility {
  id: string
  companyId: string
  name: string
  address: string
  latitude: number
  longitude: number
  categories: FacilityCategory[]
  status: FacilityStatus
  statusAsOf: string
  targetOperationalAt?: string
  coordinatePrecision: CoordinatePrecision
  siteType: string
  activities: string[]
  cleanroomEvidence: string
  waferSizes: string[]
  role: 'research' | 'production' | 'mixed' | 'commercial'
  equipmentSignals: string[]
  sourceIds: string[]
}

export interface FundingRound {
  id: string
  companyId: string
  announcedDate: string
  roundType: string
  amount: number | null
  currency: string
  reportedUsd: number | null
  investors: string[]
  sourceIds: string[]
}

export interface IndustryMetric {
  id: string
  label: string
  value: string
  context: string
  asOf: string
  sourceIds: string[]
}

export interface SourceRecord {
  id: string
  title: string
  publisher: string
  url: string
  publishedAt: string
  accessedAt: string
  primary: boolean
}

export interface Supplier {
  id: string
  name: string
  headquarters: string
  website: string
  summary: string
  specialties: string[]
  machineIds: string[]
  sourceIds: string[]
  lastVerifiedAt: string
}

export interface SupplierMachine {
  id: string
  supplierId: string
  name: string
  category: MachineCategory
  market: MachineMarket
  tagline: string
  summary: string
  applications: string[]
  highlights: Array<{ label: string; value: string }>
  productUrl: string
  sourceIds: string[]
  lastVerifiedAt: string
}

export interface NewsFeedConfig {
  id: string
  name: string
  url: string
  themes: string[]
}

export interface IndustryDataset {
  version: number
  generatedAt: string
  companies: Company[]
  facilities: Facility[]
  fundingRounds: FundingRound[]
  metrics: IndustryMetric[]
  sources: SourceRecord[]
  newsFeeds: NewsFeedConfig[]
  suppliers: Supplier[]
  supplierMachines: SupplierMachine[]
}

export interface DatasetSummary {
  organisations: number
  startups: number
  deepProspects: number
  fundingRounds: number
  facilities: number
  dueForReview: number
  byStage: Array<{ stage: ValueChainStage; count: number }>
  byKind: Array<{ kind: OrganisationKind; count: number }>
}

export interface IndustryPayload {
  dataset: IndustryDataset
  summary: DatasetSummary
}

export interface NewsArticle {
  id: string
  title: string
  url: string
  publisher: string
  publishedAt: number
  summary: string
  companyIds: string[]
  themes: string[]
  feedId: string
}

export interface FeedStatus {
  id: string
  name: string
  freshness: 'fresh' | 'stale' | 'failed'
  articleCount: number
  reason: string
  fetchedAt: number
}

export interface NewsPayload {
  articles: NewsArticle[]
  feeds: FeedStatus[]
}

export type ProspectPriority = 'high' | 'medium' | 'low'
export type ProspectStatus = 'watching' | 'target' | 'contacted' | 'working-with' | 'parked' | 'not-fit'

export interface ProspectAnnotation {
  companyId: string
  shortlisted: boolean
  priority: ProspectPriority
  status: ProspectStatus
  notes: string
  updatedAt: string
}

export type ProspectMutation = Omit<ProspectAnnotation, 'updatedAt'>
export type WindowAction = 'minimize' | 'maximize' | 'close'

export type AppInfo = {
  version: string
  packaged: boolean
}

export type UpdatePreference = {
  autoCheck: boolean
}

export type UpdateStatus =
  | { state: 'idle' }
  | { state: 'unavailable'; reason: string }
  | { state: 'checking' }
  | { state: 'up-to-date'; version: string }
  | { state: 'available'; version: string }
  | { state: 'downloading'; percent: number; version: string }
  | { state: 'ready'; version: string }
  | { state: 'error'; message: string }

export interface DesktopApi {
  industry(): Promise<Envelope<IndustryPayload>>
  news(force?: boolean): Promise<Envelope<NewsPayload>>
  annotations(): Promise<Envelope<ProspectAnnotation[]>>
  mutateAnnotation(mutation: ProspectMutation): Promise<Envelope<ProspectAnnotation[]>>
  exportShortlist(format: 'csv' | 'markdown'): Promise<string | null>
  resetNewsCache(): Promise<Envelope<{ cleared: boolean }>>
  appInfo(): Promise<Envelope<AppInfo>>
  updatePreference(): Promise<Envelope<UpdatePreference>>
  setUpdatePreference(value: UpdatePreference): Promise<Envelope<UpdatePreference>>
  updateStatus(): Promise<Envelope<UpdateStatus>>
  checkForUpdates(): Promise<Envelope<UpdateStatus>>
  installUpdate(): Promise<Envelope<UpdateStatus>>
  openExternal(url: string): Promise<void>
  windowControl(action: WindowAction): Promise<void>
}

export const CHANNELS = {
  industry: 'industry:dataset',
  news: 'industry:news',
  annotations: 'prospects:read',
  annotationMutate: 'prospects:mutate',
  exportShortlist: 'prospects:export',
  resetNewsCache: 'news:reset',
  appInfo: 'app:info',
  updatePreference: 'updates:preference',
  setUpdatePreference: 'updates:preference:set',
  updateStatus: 'updates:status',
  checkForUpdates: 'updates:check',
  installUpdate: 'updates:install',
  openExternal: 'shell:open-external',
  windowControl: 'window:control',
} as const

export const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'ecosystem', label: 'Ecosystem' },
  { id: 'fab-map', label: 'Fab Map' },
  { id: 'companies', label: 'Companies' },
  { id: 'suppliers', label: 'Suppliers' },
  { id: 'funding', label: 'Funding' },
  { id: 'signals', label: 'Signals' },
  { id: 'shortlist', label: 'Shortlist' },
  { id: 'settings', label: 'Settings' },
] as const
