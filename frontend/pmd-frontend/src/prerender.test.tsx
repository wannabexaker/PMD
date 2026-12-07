import { describe, expect, it } from 'vitest'
import { renderPublicPages } from './prerender'

describe('renderPublicPages', () => {
  const pages = renderPublicPages()

  it('describes the app on the home page and links to the privacy policy', () => {
    expect(pages['index.html']).toContain('<h1>PMD</h1>')
    expect(pages['index.html']).toContain('PMD is a web app')
    expect(pages['index.html']).toContain('href="/privacy"')
  })

  it('carries the full legal texts, with a readable contact address and working links', () => {
    expect(pages['privacy.html']).toContain('Limited Use')
    expect(pages['privacy.html']).toContain('<!--email_off--><a href="mailto:')
    expect(pages['privacy.html']).toContain('href="/terms"')
    expect(pages['terms.html']).toContain('href="/privacy"')
    expect(pages['privacy.html'] + pages['terms.html']).not.toMatch(/href="\.{1,2}\//)
  })
})
