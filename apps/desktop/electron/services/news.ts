import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { Company, FeedStatus, IndustryDataset, NewsArticle, NewsFeedConfig, NewsPayload } from '../shared/contract.js'
import { getDataset } from './dataset.js'

const TTL_MS = 30 * 60_000
const MAX_STALE_MS = 24 * 60 * 60_000
const TIMEOUT_MS = 8_000
let memory: { payload: NewsPayload; storedAt: number } | null = null
let inFlight: Promise<NewsPayload> | null = null

function cachePath(): string {
  const appData = process.env.APPDATA ?? join(process.env.USERPROFILE ?? '', 'AppData', 'Roaming')
  return join(appData, 'SingaporeSemiconductorTerminal', 'news-cache.json')
}

function clean(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function tag(block: string, name: string): string {
  const match = new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)<\\/${name}>`, 'i').exec(block)
  return clean(match?.[1] ?? '')
}

function safeUrl(value: string): string {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.toString() : '' } catch { return '' }
}

export function matchCompanies(title: string, summary: string, companies: Company[]): string[] {
  const haystack = `${title} ${summary}`.toLowerCase()
  return companies.filter((company) => [company.name, ...company.aliases].some((alias) => alias.length >= 4 && haystack.includes(alias.toLowerCase()))).map((company) => company.id).slice(0, 8)
}

const THEME_RULES: Record<string, string[]> = {
  lithography: ['lithography', 'maskless', 'photoresist', 'direct write'],
  metrology: ['metrology', 'inspection', 'profilometry', 'film thickness', 'defect review'],
  expansion: ['new fab', 'expansion', 'capacity', 'cleanroom', 'facility', 'investment'],
  mems: ['mems', 'sensor'],
  photonics: ['photonics', 'optoelectronics', 'optical chip'],
  packaging: ['advanced packaging', 'chiplet', 'hybrid bonding', 'fan-out'],
}

export function matchThemes(title: string, summary: string, configured: string[]): string[] {
  const text = `${title} ${summary}`.toLowerCase()
  const detected = Object.entries(THEME_RULES).filter(([, words]) => words.some((word) => text.includes(word))).map(([theme]) => theme)
  return [...new Set([...configured.filter((theme) => text.includes(theme.toLowerCase())), ...detected])]
}

export function parseRss(xml: string, feed: NewsFeedConfig, dataset: IndustryDataset): NewsArticle[] {
  const articles: NewsArticle[] = []
  for (const match of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)) {
    const block = match[1] ?? ''
    const title = tag(block, 'title')
    const summary = tag(block, 'description')
    const url = safeUrl(tag(block, 'link') || tag(block, 'guid'))
    if (!title || !url) continue
    const publishedAt = Date.parse(tag(block, 'pubDate') || tag(block, 'date')) || Date.now()
    const source = tag(block, 'source')
    articles.push({
      id: `${feed.id}:${Buffer.from(url).toString('base64url').slice(0, 24)}`,
      title,
      url,
      publisher: source || feed.name,
      publishedAt,
      summary,
      companyIds: matchCompanies(title, summary, dataset.companies),
      themes: matchThemes(title, summary, feed.themes),
      feedId: feed.id,
    })
  }
  return articles
}

async function loadPersisted(): Promise<{ payload: NewsPayload; storedAt: number } | null> {
  try {
    const parsed = JSON.parse(await readFile(cachePath(), 'utf8')) as { payload?: NewsPayload; storedAt?: number }
    return parsed.payload && typeof parsed.storedAt === 'number' ? { payload: parsed.payload, storedAt: parsed.storedAt } : null
  } catch { return null }
}

async function savePersisted(value: { payload: NewsPayload; storedAt: number }): Promise<void> {
  const target = cachePath()
  await mkdir(dirname(target), { recursive: true })
  const temporary = `${target}.${process.pid}.tmp`
  await writeFile(temporary, JSON.stringify(value), 'utf8')
  await rename(temporary, target)
}

async function fetchFeed(feed: NewsFeedConfig, dataset: IndustryDataset): Promise<{ articles: NewsArticle[]; status: FeedStatus }> {
  try {
    const response = await fetch(feed.url, { headers: { 'User-Agent': 'SingaporeSemiconductorTerminal/0.1 research-reader', Accept: 'application/rss+xml, application/xml, text/xml' }, signal: AbortSignal.timeout(TIMEOUT_MS) })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const articles = parseRss(await response.text(), feed, dataset)
    return { articles, status: { id: feed.id, name: feed.name, freshness: 'fresh', articleCount: articles.length, reason: '', fetchedAt: Date.now() } }
  } catch (error) {
    return { articles: [], status: { id: feed.id, name: feed.name, freshness: 'failed', articleCount: 0, reason: error instanceof Error ? error.message : String(error), fetchedAt: Date.now() } }
  }
}

async function refresh(): Promise<NewsPayload> {
  const dataset = getDataset()
  const outcomes = await Promise.all(dataset.newsFeeds.map((feed) => fetchFeed(feed, dataset)))
  const seen = new Set<string>()
  const articles = outcomes.flatMap((outcome) => outcome.articles).filter((article) => {
    const key = `${article.title.toLowerCase()}|${article.url}`
    if (seen.has(key)) return false
    seen.add(key); return true
  }).sort((a, b) => b.publishedAt - a.publishedAt).slice(0, 120)
  const payload = { articles, feeds: outcomes.map((outcome) => outcome.status) }
  if (!articles.length) throw new Error('Every news feed failed or returned no articles.')
  memory = { payload, storedAt: Date.now() }
  await savePersisted(memory)
  return payload
}

export async function getNews(force = false): Promise<{ payload: NewsPayload; stale: boolean; reason: string }> {
  if (!memory) memory = await loadPersisted()
  if (!force && memory && Date.now() - memory.storedAt < TTL_MS) return { payload: memory.payload, stale: false, reason: '' }
  try {
    if (!inFlight) inFlight = refresh().finally(() => { inFlight = null })
    return { payload: await inFlight, stale: false, reason: '' }
  } catch (error) {
    if (memory && Date.now() - memory.storedAt <= MAX_STALE_MS) {
      const feeds = memory.payload.feeds.map((feed) => ({ ...feed, freshness: 'stale' as const, reason: 'Live refresh failed; serving the last successful snapshot.' }))
      return { payload: { ...memory.payload, feeds }, stale: true, reason: error instanceof Error ? error.message : String(error) }
    }
    throw error
  }
}

export function resetNewsCache(): void { memory = null }
