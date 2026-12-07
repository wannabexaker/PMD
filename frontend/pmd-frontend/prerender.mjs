// Runs after `vite build`. Writes the public pages as static HTML and keeps the empty shell as
// app.html, which vercel.json and nginx.conf serve for every other route.
import fs from 'node:fs/promises'
import { createServer } from 'vite'

const dist = new URL('./dist/', import.meta.url)
const shell = await fs.readFile(new URL('index.html', dist), 'utf8')
const ROOT = '<div id="root"></div>'
if (!shell.includes(ROOT)) throw new Error('prerender: #root not found in dist/index.html')

const vite = await createServer({
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false },
})
try {
  const { renderPublicPages } = await vite.ssrLoadModule('/src/prerender.tsx')
  await fs.writeFile(new URL('app.html', dist), shell)
  for (const [file, html] of Object.entries(renderPublicPages())) {
    const page = shell
      .replace(/\s*<noscript>[\s\S]*?<\/noscript>/, '')
      .replace(ROOT, () => `<div id="root">${html}</div>`)
    await fs.writeFile(new URL(file, dist), page)
    console.log(`prerendered ${file}`)
  }
} finally {
  await vite.close()
}
