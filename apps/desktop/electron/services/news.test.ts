import { describe, expect, it } from 'vitest'
import { getDataset } from './dataset'
import { matchCompanies, matchThemes, parseRss } from './news'

describe('live news discovery', () => {
  it('matches reviewed aliases and commercial themes', () => {
    const dataset = getDataset()
    expect(matchCompanies('GlobalFoundries expands Singapore fab', '', dataset.companies)).toContain('globalfoundries')
    expect(matchThemes('New cleanroom for advanced packaging', 'Adds optical inspection', [])).toEqual(expect.arrayContaining(['expansion', 'packaging', 'metrology']))
  })

  it('parses safe RSS items and rejects unsafe links', () => {
    const dataset = getDataset()
    const feed = dataset.newsFeeds[0]
    const xml = `<rss><channel><item><title>Micron expands Singapore cleanroom</title><link>https://example.com/a</link><description>New metrology capacity</description><pubDate>Sun, 30 Aug 2026 00:00:00 GMT</pubDate><source>Example</source></item><item><title>Unsafe</title><link>javascript:alert(1)</link></item></channel></rss>`
    const articles = parseRss(xml, feed, dataset)
    expect(articles).toHaveLength(1)
    expect(articles[0].companyIds).toContain('micron-semiconductor')
    expect(articles[0].themes).toEqual(expect.arrayContaining(['expansion', 'metrology']))
  })

  it('strips escaped HTML from RSS descriptions', () => {
    const dataset = getDataset()
    const feed = dataset.newsFeeds[0]
    const xml = `<rss><channel><item><title>Onto Innovation update</title><link>https://example.com/onto</link><description>&lt;a href="https://news.example/x"&gt;Onto Innovation&lt;/a&gt; adds metrology capacity&amp;nbsp;&amp;nbsp;in Singapore</description><pubDate>Sun, 30 Aug 2026 00:00:00 GMT</pubDate></item></channel></rss>`
    const [article] = parseRss(xml, feed, dataset)
    expect(article.summary).toBe('Onto Innovation adds metrology capacity in Singapore')
    expect(article.summary).not.toMatch(/&lt;|&gt;|&nbsp;|<a /)
  })
})
