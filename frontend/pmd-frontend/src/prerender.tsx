import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import { LandingPage } from './components/LandingPage'
import { Logo } from './components/Logo'
import { PrivacyPage } from './components/legal/PrivacyPage'
import { TermsPage } from './components/legal/TermsPage'

const PAGES: Record<string, { path: string; element: ReactElement }> = {
  'index.html': { path: '/', element: <LandingPage /> },
  'privacy.html': { path: '/privacy', element: <PrivacyPage /> },
  'terms.html': { path: '/terms', element: <TermsPage /> },
}

/**
 * Static HTML of the public pages, keyed by output file. Used only at build time (prerender.mjs):
 * some readers, Google's OAuth branding check among them, do not run JavaScript. In a browser
 * the app replaces this markup as soon as it starts.
 */
export function renderPublicPages(): Record<string, string> {
  return Object.fromEntries(
    Object.entries(PAGES).map(([file, { path, element }]) => {
      const html = renderToStaticMarkup(
        <StaticRouter location={path}>
          <div className="prerendered">
            <header className="topbar">
              <div className="topbar-inner">
                <span className="brand">
                  <Logo size={26} />
                </span>
              </div>
            </header>
            <main className="container">{element}</main>
          </div>
        </StaticRouter>
      )
      // Keeps Cloudflare's email obfuscation, if it is ever in front, from hiding the contact address.
      return [file, html.replace(/<a href="mailto:[^"]*">.*?<\/a>/g, '<!--email_off-->$&<!--/email_off-->')]
    })
  )
}
