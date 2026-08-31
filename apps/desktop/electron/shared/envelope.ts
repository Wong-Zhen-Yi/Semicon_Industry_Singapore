import type { Envelope } from './contract.js'

export function ok<T>(data: T, source: string): Envelope<T> {
  return { data, meta: { source, freshness: 'fresh', fetchedAt: Date.now() }, errors: [] }
}

export function failed<T>(data: T, source: string, reason: string): Envelope<T> {
  return {
    data,
    meta: { source, freshness: 'failed', fetchedAt: Date.now(), failureReason: reason },
    errors: [{ source, operation: 'load', reason }],
  }
}
