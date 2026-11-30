import { readFile } from 'node:fs/promises'

const read = async (name) => JSON.parse(await readFile(new URL(`../data/${name}`, import.meta.url), 'utf8'))
const [companies, facilities, rounds, metrics, sources, feeds, supplierData] = await Promise.all(['companies.json', 'facilities.json', 'funding-rounds.json', 'industry-metrics.json', 'sources.json', 'news-feeds.json', 'suppliers.json'].map(read))
const { suppliers, machines } = supplierData
const errors = []
const unique = (rows, label) => {
  const seen = new Set()
  for (const row of rows) { if (!row.id) errors.push(`${label}: missing id`); else if (seen.has(row.id)) errors.push(`${label}: duplicate id ${row.id}`); seen.add(row.id) }
  return seen
}
const companyIds = unique(companies, 'companies')
const facilityIds = unique(facilities, 'facilities')
const roundIds = unique(rounds, 'funding rounds')
unique(metrics, 'metrics')
const sourceIds = unique(sources, 'sources')
unique(feeds, 'news feeds')
const supplierIds = unique(suppliers, 'suppliers')
const machineIds = unique(machines, 'supplier machines')
const sourcesById = new Map(sources.map((source) => [source.id, source]))
const facilityCategories = new Set(['front-end-fab', 'wafer-materials', 'packaging-test', 'research-pilot'])
const facilityStatuses = new Set(['operational', 'ramping', 'fit-out', 'under-construction', 'announced'])
const coordinatePrecisions = new Set(['exact-address', 'campus', 'industrial-park'])
const postalCodeByPin = new Map()
const reviewedDate = /^\d{4}-\d{2}-\d{2}$/
const targetDate = /^\d{4}(?:-\d{2}(?:-\d{2})?)?$/
const requireSources = (row, label) => { if (!row.sourceIds?.length) errors.push(`${label} ${row.id}: no sources`); for (const id of row.sourceIds ?? []) if (!sourceIds.has(id)) errors.push(`${label} ${row.id}: unknown source ${id}`) }
for (const company of companies) {
  requireSources(company, 'company')
  if (!company.name || !company.summary || !company.lastVerifiedAt || Number.isNaN(Date.parse(company.lastVerifiedAt))) errors.push(`company ${company.id}: missing core reviewed fields`)
  for (const id of company.facilityIds) {
    if (!facilityIds.has(id)) errors.push(`company ${company.id}: unknown facility ${id}`)
    else if (facilities.find((facility) => facility.id === id)?.companyId !== company.id) errors.push(`company ${company.id}: facility ${id} belongs to another company`)
  }
  for (const id of company.fundingRoundIds) if (!roundIds.has(id)) errors.push(`company ${company.id}: unknown funding round ${id}`)
  for (const tag of company.prospectTags) { if (!tag.evidence || !tag.sourceIds?.length) errors.push(`company ${company.id}: prospect tag lacks evidence`); for (const id of tag.sourceIds ?? []) if (!sourceIds.has(id)) errors.push(`company ${company.id}: tag source ${id} missing`) }
}
for (const facility of facilities) {
  requireSources(facility, 'facility')
  const company = companies.find((candidate) => candidate.id === facility.companyId)
  if (!companyIds.has(facility.companyId)) errors.push(`facility ${facility.id}: unknown company`)
  else if (!company.facilityIds.includes(facility.id)) errors.push(`facility ${facility.id}: missing from company ${facility.companyId}`)
  if (!facility.name || !facility.siteType || !facility.role || !facility.activities?.length || !facility.cleanroomEvidence) errors.push(`facility ${facility.id}: missing site-level narrative fields`)
  if (!facility.categories?.length) errors.push(`facility ${facility.id}: no qualifying category`)
  for (const category of facility.categories ?? []) if (!facilityCategories.has(category)) errors.push(`facility ${facility.id}: invalid category ${category}`)
  if (!facilityStatuses.has(facility.status)) errors.push(`facility ${facility.id}: invalid status ${facility.status}`)
  if (!reviewedDate.test(facility.statusAsOf ?? '') || Number.isNaN(Date.parse(facility.statusAsOf))) errors.push(`facility ${facility.id}: malformed statusAsOf`)
  if (facility.targetOperationalAt !== undefined && !targetDate.test(facility.targetOperationalAt)) errors.push(`facility ${facility.id}: malformed targetOperationalAt`)
  if (!coordinatePrecisions.has(facility.coordinatePrecision)) errors.push(`facility ${facility.id}: invalid coordinate precision ${facility.coordinatePrecision}`)
  const postalCode = facility.address?.match(/\bSingapore\s+(\d{6})\b/)?.[1]
  if (!postalCode) errors.push(`facility ${facility.id}: placeholder or unverified Singapore address`)
  const { latitude, longitude } = facility
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < 1.1 || latitude > 1.5 || longitude < 103.5 || longitude > 104.1) {
    errors.push(`facility ${facility.id}: coordinates outside Singapore`)
  } else if (postalCode && facility.coordinatePrecision !== 'industrial-park') {
    const pin = `${latitude.toFixed(6)},${longitude.toFixed(6)}`
    const previousPostalCode = postalCodeByPin.get(pin)
    if (previousPostalCode && previousPostalCode !== postalCode) errors.push(`facility ${facility.id}: pin shared by distinct postal codes ${previousPostalCode} and ${postalCode}`)
    postalCodeByPin.set(pin, postalCode)
  }
  if (!(facility.sourceIds ?? []).some((id) => sourcesById.get(id)?.primary === true)) errors.push(`facility ${facility.id}: missing primary evidence`)
}
for (const round of rounds) { requireSources(round, 'round'); if (!companyIds.has(round.companyId)) errors.push(`round ${round.id}: unknown company`); if (round.amount !== null && round.amount <= 0) errors.push(`round ${round.id}: invalid amount`) }
for (const metric of metrics) requireSources(metric, 'metric')
for (const source of sources) {
  try { const url = new URL(source.url); if (!['https:', 'http:'].includes(url.protocol)) throw new Error() } catch { errors.push(`source ${source.id}: unsafe URL`) }
  if (!reviewedDate.test(source.accessedAt ?? '') || Number.isNaN(Date.parse(source.accessedAt))) errors.push(`source ${source.id}: malformed access date`)
  if (source.publishedAt && (!reviewedDate.test(source.publishedAt) || Number.isNaN(Date.parse(source.publishedAt)))) errors.push(`source ${source.id}: malformed publication date`)
}
for (const feed of feeds) { try { new URL(feed.url) } catch { errors.push(`feed ${feed.id}: invalid URL`) } }
for (const supplier of suppliers) {
  requireSources(supplier, 'supplier')
  if (!supplier.name || !supplier.summary || !supplier.specialties?.length || !reviewedDate.test(supplier.lastVerifiedAt ?? '')) errors.push(`supplier ${supplier.id}: missing core reviewed fields`)
  try { new URL(supplier.website) } catch { errors.push(`supplier ${supplier.id}: invalid website`) }
  for (const id of supplier.machineIds ?? []) {
    const machine = machines.find((entry) => entry.id === id)
    if (!machineIds.has(id)) errors.push(`supplier ${supplier.id}: unknown machine ${id}`)
    else if (machine.supplierId !== supplier.id) errors.push(`supplier ${supplier.id}: machine ${id} belongs to another supplier`)
  }
}
for (const machine of machines) {
  requireSources(machine, 'supplier machine')
  if (!supplierIds.has(machine.supplierId)) errors.push(`supplier machine ${machine.id}: unknown supplier`)
  if (!machine.name || !machine.summary || !machine.applications?.length || !machine.highlights?.length || !reviewedDate.test(machine.lastVerifiedAt ?? '')) errors.push(`supplier machine ${machine.id}: missing core reviewed fields`)
  try { new URL(machine.productUrl) } catch { errors.push(`supplier machine ${machine.id}: invalid product URL`) }
}
if (companies.length < 120) errors.push(`expected at least 120 companies, found ${companies.length}`)
if (companies.filter((company) => company.deepProfile).length < 30) errors.push('expected at least 30 deep profiles')
if (errors.length) { console.error(errors.join('\n')); process.exit(1) }
console.log(`Validated ${companies.length} organisations, ${facilities.length} facilities, ${rounds.length} funding rounds, ${suppliers.length} suppliers, ${machines.length} machines, ${sources.length} sources and ${feeds.length} feeds.`)
