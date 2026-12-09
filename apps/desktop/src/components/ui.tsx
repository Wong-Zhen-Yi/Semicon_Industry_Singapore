import type { ReactNode } from 'react'

export function Panel({ title, actions, children, className = '', warning }: { title: ReactNode; actions?: ReactNode; children: ReactNode; className?: string; warning?: string }) {
  return <section className={`flex min-h-0 flex-col overflow-hidden border border-border bg-surface ${className}`}>
    <header className="flex h-9 shrink-0 items-center gap-2 border-b border-border bg-surface-raised px-2">
      <h2 className="truncate text-2xs font-semibold tracking-[.12em] text-text uppercase">{title}</h2>
      {warning ? <span title={warning} className="size-2 rounded-full bg-down" /> : null}
      <div className="ml-auto flex items-center gap-1">{actions}</div>
    </header>
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
  </section>
}

export function Button({ children, onClick, active = false, disabled = false, title }: { children: ReactNode; onClick?: () => void; active?: boolean; disabled?: boolean; title?: string }) {
  return <button type="button" title={title} disabled={disabled} onClick={onClick} className={`h-7 border px-2 text-2xs transition-colors disabled:opacity-40 ${active ? 'border-accent bg-accent-dim text-text' : 'border-border-strong bg-surface-raised text-text-muted hover:bg-surface-hover hover:text-text'}`}>{children}</button>
}

export function Chip({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'accent' | 'warn' | 'up' }) {
  const tones = { neutral: 'border-border-strong text-text-muted', accent: 'border-accent-dim bg-accent-dim/30 text-accent-bright', warn: 'border-warn/50 bg-warn/10 text-warn', up: 'border-up/40 bg-up/10 text-up' }
  return <span className={`inline-flex items-center border px-1.5 py-0.5 text-[11px] ${tones[tone]}`}>{children}</span>
}

export function MetricCard({ label, value, detail, tone = 'accent', onClick, title }: { label: string; value: string | number; detail: string; tone?: 'accent' | 'warn' | 'up'; onClick?: () => void; title?: string }) {
  const colors = { accent: 'text-accent-bright', warn: 'text-warn', up: 'text-up' }
  const body = <><div className="text-[11px] tracking-[.12em] text-text-muted uppercase">{label}</div><div className={`num mt-1 text-xl font-semibold 2xl:text-2xl ${colors[tone]}`}>{value}</div><div className="mt-1 text-2xs text-text-dim">{detail}</div></>
  if (onClick) return <button type="button" title={title} onClick={onClick} className="border border-border bg-surface px-3 py-2.5 text-left transition-colors hover:border-accent hover:bg-surface-hover 2xl:py-3">{body}</button>
  return <div className="border border-border bg-surface px-3 py-2.5 2xl:py-3">{body}</div>
}

export function Empty({ children, title }: { children: ReactNode; title?: string }) {
  return <div className="flex flex-1 flex-col items-center justify-center gap-2 px-8 py-10 text-center">
    {title ? <div className="text-xs font-medium text-text">{title}</div> : null}
    <div className="max-w-sm text-2xs leading-5 text-text-muted">{children}</div>
  </div>
}
