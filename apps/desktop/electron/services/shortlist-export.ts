import type { Company, ProspectAnnotation } from '../shared/contract.js'

type ExportRow = ProspectAnnotation & { company: string; relationship: 'Shortlisted prospect' | 'Working with' }

function exportRows(companies: Company[], annotations: ProspectAnnotation[]): ExportRow[] {
  const companyById = new Map(companies.map((company) => [company.id, company.name]))
  return annotations
    .filter((annotation) => annotation.status === 'working-with' || annotation.shortlisted)
    .map((annotation) => ({
      ...annotation,
      company: companyById.get(annotation.companyId) ?? annotation.companyId,
      relationship: annotation.status === 'working-with' ? 'Working with' : 'Shortlisted prospect',
    }))
}

export function exportShortlistText(format: 'csv' | 'markdown', companies: Company[], annotations: ProspectAnnotation[]): string {
  const rows = exportRows(companies, annotations)
  if (format === 'markdown') {
    return [
      '# Singapore Semiconductor Prospects & Active Relationships',
      '',
      '| Company | Relationship | Priority | Status | Notes | Updated |',
      '| --- | --- | --- | --- | --- | --- |',
      ...rows.map((row) => `| ${row.company} | ${row.relationship} | ${row.priority} | ${row.status} | ${row.notes.replace(/\|/g, '\\|')} | ${row.updatedAt.slice(0, 10)} |`),
    ].join('\n')
  }
  const quote = (value: string) => `"${value.replace(/"/g, '""')}"`
  return [
    'Company,Relationship,Priority,Status,Notes,Updated',
    ...rows.map((row) => [row.company, row.relationship, row.priority, row.status, row.notes, row.updatedAt].map((value) => quote(String(value))).join(',')),
  ].join('\n')
}
