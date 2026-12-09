import type { FacilityCategory, FacilityStatus, ProspectAnnotation } from '@shared/contract'

export const stageLabels: Record<string, string> = {
  'design-ip': 'Design & IP', materials: 'Materials', equipment: 'Equipment', 'wafer-fab': 'Wafer Fab', packaging: 'Packaging', 'test-metrology': 'Test & Metrology', services: 'Services', 'research-talent': 'Research & Talent',
}
export const kindLabels: Record<string, string> = { mnc: 'MNC', 'sg-company': 'Singapore company', startup: 'Startup', research: 'Research institute', university: 'University', association: 'Association', government: 'Government' }
export const facilityCategoryLabels: Record<FacilityCategory, string> = { 'front-end-fab': 'Front-end fab', 'wafer-materials': 'Wafer materials', 'packaging-test': 'Packaging & test', 'research-pilot': 'Research / pilot' }
export const facilityStatusLabels: Record<FacilityStatus, string> = { operational: 'Operational', ramping: 'Ramping', 'fit-out': 'Fit-out', 'under-construction': 'Under construction', announced: 'Announced' }
export const prospectStatusLabels: Record<ProspectAnnotation['status'], string> = { watching: 'Watching', target: 'Target', contacted: 'Contacted', 'working-with': 'Working with', parked: 'Parked', 'not-fit': 'Not fit' }
export const prospectPriorityLabels: Record<ProspectAnnotation['priority'], string> = { high: 'High', medium: 'Medium', low: 'Low' }
export function dateLabel(value: string | number): string { const date = new Date(value); return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-SG', { day: '2-digit', month: 'short', year: 'numeric' }) }
export function money(value: number | null, currency: string): string { return value === null ? 'Undisclosed' : new Intl.NumberFormat('en-SG', { style: 'currency', currency, notation: value >= 1_000_000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(value) }
export function reviewDue(value: string): boolean { return Date.parse(value) < Date.now() - 90 * 86_400_000 }
