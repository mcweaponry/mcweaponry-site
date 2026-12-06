// Pre-renders the page into dist/index.html after `vite build`.
//
// Without this the HTML is an empty <div id="app"> that JavaScript fills in,
// so search engines and link-preview bots that don't run JavaScript see no
// address, introduction or team. main.js then hydrates this markup instead of
// rendering it again.
//
// Run by `npm run build`; it expects the client build in dist/ and the server
// build (src/entry-server.js) in dist-ssr/.
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const htmlPath = `${root}dist/index.html`
const { renderApp } = await import(pathToFileURL(`${root}dist-ssr/entry-server.js`).href)

const { head, body } = renderApp()
const template = await readFile(htmlPath, 'utf8')

const placeholder = '<div id="app"></div>'
if (!template.includes(placeholder)) {
  throw new Error(`prerender: ${placeholder} not found in dist/index.html`)
}

// Function replacers so `$` sequences in the markup aren't treated as
// replacement patterns.
const html = template
  .replace('</head>', () => `${head}</head>`)
  .replace(placeholder, () => `<div id="app">${body}</div>`)

await writeFile(htmlPath, html)
console.log(`prerender: wrote ${(html.length / 1024).toFixed(1)} kB to dist/index.html`)
