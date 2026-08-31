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
})
