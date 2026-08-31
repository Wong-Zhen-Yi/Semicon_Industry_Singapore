import { readFile } from 'node:fs/promises'

const read = async (name) => JSON.parse(await readFile(new URL(`../data/${name}`, import.meta.url), 'utf8'))
const [companies, facilities, rounds, metrics, sources, feeds] = await Promise.all(['companies.json', 'facilities.json', 'funding-rounds.json', 'industry-metrics.json', 'sources.json', 'news-feeds.json'].map(read))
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
const requireSources = (row, label) => { if (!row.sourceIds?.length) errors.push(`${label} ${row.id}: no sources`); for (const id of row.sourceIds ?? []) if (!sourceIds.has(id)) errors.push(`${label} ${row.id}: unknown source ${id}`) }
for (const company of companies) {
  requireSources(company, 'company')
  if (!company.name || !company.summary || !company.lastVerifiedAt || Number.isNaN(Date.parse(company.lastVerifiedAt))) errors.push(`company ${company.id}: missing core reviewed fields`)
  for (const id of company.facilityIds) if (!facilityIds.has(id)) errors.push(`company ${company.id}: unknown facility ${id}`)
  for (const id of company.fundingRoundIds) if (!roundIds.has(id)) errors.push(`company ${company.id}: unknown funding round ${id}`)
  for (const tag of company.prospectTags) { if (!tag.evidence || !tag.sourceIds?.length) errors.push(`company ${company.id}: prospect tag lacks evidence`); for (const id of tag.sourceIds ?? []) if (!sourceIds.has(id)) errors.push(`company ${company.id}: tag source ${id} missing`) }
}
for (const facility of facilities) { requireSources(facility, 'facility'); if (!companyIds.has(facility.companyId)) errors.push(`facility ${facility.id}: unknown company`); if (facility.latitude < 1.1 || facility.latitude > 1.5 || facility.longitude < 103.5 || facility.longitude > 104.1) errors.push(`facility ${facility.id}: coordinates outside Singapore`) }
for (const round of rounds) { requireSources(round, 'round'); if (!companyIds.has(round.companyId)) errors.push(`round ${round.id}: unknown company`); if (round.amount !== null && round.amount <= 0) errors.push(`round ${round.id}: invalid amount`) }
for (const metric of metrics) requireSources(metric, 'metric')
for (const source of sources) { try { const url = new URL(source.url); if (!['https:', 'http:'].includes(url.protocol)) throw new Error() } catch { errors.push(`source ${source.id}: unsafe URL`) } }
for (const feed of feeds) { try { new URL(feed.url) } catch { errors.push(`feed ${feed.id}: invalid URL`) } }
if (companies.length < 120) errors.push(`expected at least 120 companies, found ${companies.length}`)
if (companies.filter((company) => company.deepProfile).length < 30) errors.push('expected at least 30 deep profiles')
if (errors.length) { console.error(errors.join('\n')); process.exit(1) }
console.log(`Validated ${companies.length} organisations, ${facilities.length} facilities, ${rounds.length} funding rounds, ${sources.length} sources and ${feeds.length} feeds.`)
