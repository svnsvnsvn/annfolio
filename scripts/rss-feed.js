// Builds /feed.xml (RSS 2.0) from the notes in src/data/site.js, so people can
// follow new notes in a reader app. Runs on every `vite build` (so on every
// Vercel deploy) and is also served by `npm run dev` at /feed.xml.
import { notes, wip } from '../src/data/site.js'

const SITE = 'https://svn7svn.com'
const TITLE = 'svn7svn notes'
const ABOUT = "Seven's notes from her little corner of the web."

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&apos;')

// notes are dated 'YYYY.MM.DD'; feeds want an RFC 822 date. noon UTC keeps the day right in any time zone.
const toDate = (d) => {
  const [y, m, day] = d.split('.').map(Number)
  return new Date(Date.UTC(y, m - 1, day, 12))
}

export function buildFeed(list = notes, underConstruction = wip.notes) {
  // while notes are marked under construction the feed is valid but empty, so nothing sample leaks out
  const items = underConstruction ? [] : list
  const newest = items.length ? toDate(items[0].d) : new Date()
  const body = items.map((n) => {
    const url = `${SITE}/notes/${n.slug}`
    const html = [
      n.pic ? `<p><img src="${SITE}${n.pic.src}" alt="${esc(n.pic.alt)}" /></p>` : '',
      ...n.body.map((p) => `<p>${esc(p)}</p>`)
    ].join('')
    return `    <item>
      <title>${esc(n.t)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${toDate(n.d).toUTCString()}</pubDate>
      <description>${esc(html)}</description>
    </item>`
  }).join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${TITLE}</title>
    <link>${SITE}/notes</link>
    <description>${esc(ABOUT)}</description>
    <language>en</language>
    <lastBuildDate>${newest.toUTCString()}</lastBuildDate>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />
${body}
  </channel>
</rss>
`
}

// vite plugin: writes feed.xml into the build output, and serves it while developing
export default function rssFeed() {
  return {
    name: 'svn7svn-rss-feed',
    configureServer(server) {
      server.middlewares.use('/feed.xml', async (_req, res) => {
        // re-read site.js so edits to notes show up without restarting
        const mod = await server.ssrLoadModule('/src/data/site.js')
        res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8')
        res.end(buildFeed(mod.notes, mod.wip.notes))
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'feed.xml', source: buildFeed() })
    }
  }
}
