import type { DesktopApi } from '@shared/contract'

declare global { interface Window { api: DesktopApi } }
export const api = window.api
export const queryKeys = {
  industry: ['industry'] as const,
  news: ['news'] as const,
  annotations: ['annotations'] as const,
  appInfo: ['appInfo'] as const,
  updatePreference: ['updatePreference'] as const,
  updateStatus: ['updateStatus'] as const,
}
