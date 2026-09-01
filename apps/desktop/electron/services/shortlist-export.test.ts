import { describe, expect, it } from 'vitest'
import type { ProspectAnnotation } from '../shared/contract.js'
import { getDataset } from './dataset.js'
import { exportShortlistText } from './shortlist-export.js'

describe('exportShortlistText', () => {
  it('exports prospects and active relationships once with relationship labels', () => {
    const companies = getDataset().companies.slice(0, 4)
    const annotations: ProspectAnnotation[] = [
      { companyId: companies[0].id, shortlisted: true, priority: 'high', status: 'target', notes: 'Prospect', updatedAt: '2026-08-01T00:00:00.000Z' },
      { companyId: companies[1].id, shortlisted: false, priority: 'medium', status: 'working-with', notes: 'Customer', updatedAt: '2026-08-02T00:00:00.000Z' },
      { companyId: companies[2].id, shortlisted: true, priority: 'low', status: 'working-with', notes: 'No duplicate', updatedAt: '2026-08-03T00:00:00.000Z' },
      { companyId: companies[3].id, shortlisted: false, priority: 'medium', status: 'watching', notes: 'Hidden', updatedAt: '2026-08-04T00:00:00.000Z' },
    ]

    const csv = exportShortlistText('csv', companies, annotations)
    const markdown = exportShortlistText('markdown', companies, annotations)

    expect(csv.split('\n')).toHaveLength(4)
    expect(csv).toContain('Company,Relationship,Priority,Status,Notes,Updated')
    expect(csv).toContain(`"${companies[0].name}","Shortlisted prospect"`)
    expect(csv).toContain(`"${companies[1].name}","Working with"`)
    expect(csv.match(new RegExp(companies[2].name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'))).toHaveLength(1)
    expect(csv).not.toContain(companies[3].name)
    expect(markdown).toContain(`| ${companies[0].name} | Shortlisted prospect |`)
    expect(markdown).toContain(`| ${companies[1].name} | Working with |`)
    expect(markdown).not.toContain(companies[3].name)
  })
})
