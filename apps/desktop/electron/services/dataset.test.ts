import { describe, expect, it } from 'vitest'
import { buildSummary, getDataset } from './dataset'

describe('reviewed dataset', () => {
  it('reconciles dashboard counts to the source collections', () => {
    const dataset = getDataset()
    const summary = buildSummary(dataset.companies, Date.parse('2026-08-31'))
    expect(summary.organisations).toBe(dataset.companies.length)
    expect(summary.deepProspects).toBe(dataset.companies.filter((company) => company.deepProfile).length)
    expect(summary.startups).toBe(dataset.companies.filter((company) => ['startup', 'scaleup'].includes(company.lifecycle)).length)
    expect(summary.byStage.reduce((sum, entry) => sum + entry.count, 0)).toBe(dataset.companies.reduce((sum, company) => sum + company.valueChainStages.length, 0))
  })

  it('keeps all prospect tags evidence-backed', () => {
    const tags = getDataset().companies.flatMap((company) => company.prospectTags)
    expect(tags.length).toBeGreaterThan(30)
    expect(tags.every((tag) => tag.evidence.length > 20 && tag.sourceIds.length > 0)).toBe(true)
  })
})
