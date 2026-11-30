import companies from '../../../../data/companies.json'
import facilities from '../../../../data/facilities.json'
import fundingRounds from '../../../../data/funding-rounds.json'
import metrics from '../../../../data/industry-metrics.json'
import sources from '../../../../data/sources.json'
import newsFeeds from '../../../../data/news-feeds.json'
import suppliers from '../../../../data/suppliers.json'
import type { Company, DatasetSummary, IndustryDataset, IndustryPayload, OrganisationKind, ValueChainStage } from '../shared/contract.js'

const dataset: IndustryDataset = {
  version: 1,
  generatedAt: '2026-11-30',
  companies: companies as Company[],
  facilities: facilities as IndustryDataset['facilities'],
  fundingRounds: fundingRounds as IndustryDataset['fundingRounds'],
  metrics: metrics as IndustryDataset['metrics'],
  sources: sources as IndustryDataset['sources'],
  newsFeeds: newsFeeds as IndustryDataset['newsFeeds'],
  suppliers: suppliers.suppliers as IndustryDataset['suppliers'],
  supplierMachines: suppliers.machines as IndustryDataset['supplierMachines'],
}

function countBy<T extends string>(values: T[]): Array<{ key: T; count: number }> {
  const counts = new Map<T, number>()
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)
  return [...counts.entries()].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count)
}

export function buildSummary(companiesInput: Company[] = dataset.companies, now = Date.now()): DatasetSummary {
  const dueCutoff = now - 90 * 86_400_000
  const stages = countBy(companiesInput.flatMap((company) => company.valueChainStages))
  const kinds = countBy(companiesInput.map((company) => company.kind))
  return {
    organisations: companiesInput.length,
    startups: companiesInput.filter((company) => company.lifecycle === 'startup' || company.lifecycle === 'scaleup').length,
    deepProspects: companiesInput.filter((company) => company.deepProfile).length,
    fundingRounds: dataset.fundingRounds.length,
    facilities: dataset.facilities.length,
    dueForReview: companiesInput.filter((company) => company.deepProfile && Date.parse(company.lastVerifiedAt) < dueCutoff).length,
    byStage: stages.map(({ key, count }) => ({ stage: key as ValueChainStage, count })),
    byKind: kinds.map(({ key, count }) => ({ kind: key as OrganisationKind, count })),
  }
}

export function getIndustry(): IndustryPayload {
  return { dataset, summary: buildSummary() }
}

export function getDataset(): IndustryDataset { return dataset }
