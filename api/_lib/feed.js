// The blog as RSS 2.0, so people can follow it in a reader app.
import { links } from '../../src/data/site.js'
import { readPost } from '../../src/markdown.js'

const SITE = 'https://svn7svn.com'

const esc = (s) => String(s)
  // a few invisible characters aren't allowed in xml at all
  // eslint-disable-next-line no-control-regex
  .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&apos;')

// readers are on their own site, so links to my pages need the whole address
const tag = (name, props, kids) => {
  // feed readers throw the fun stuff away, so it's only the words over there
  if (name === 'look') return { html: props.names.includes('highlight') ? `<mark>${flat(kids)}</mark>` : flat(kids) }
  const more = props.href ? ` href="${esc(props.href.startsWith('/') ? SITE + props.href : props.href)}"` : props.start ? ` start="${props.start}"` : ''
  return { html: kids ? `<${name}${more}>${flat(kids)}</${name}>` : `<${name} />` }
}
const flat = (kids) => kids.map((k) => k.html ?? esc(k)).join('')

// feeds want an old fashioned date. noon UTC keeps the day right in almost every time zone.
const when = (date) => new Date(`${date}T12:00:00Z`).toUTCString()

export function feed(posts) {
  const items = posts.map((p) => {
    const url = `${SITE}/blog/${p.slug}`
    const html = [
      p.pic ? `<p><img src="${SITE}/api/blog?pic=${encodeURIComponent(p.pic)}" alt="${esc(p.alt)}" /></p>` : '',
      flat(readPost(p.words, tag)),
      `<p><a href="mailto:${links.email}?subject=${encodeURIComponent(`re: ${p.title}`)}">reply by email</a></p>`
    ].join('')
    return `    <item>
      <title>${esc(p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${when(p.date)}</pubDate>
${(p.tags || []).map((t) => `      <category>${esc(t)}</category>\n`).join('')}      <description>${esc(html)}</description>
    </item>
`
  }).join('')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>svn7svn</title>
    <link>${SITE}/blog</link>
    <description>a totally cool and awesome website</description>
    <language>en</language>
${posts.length ? `    <lastBuildDate>${when(posts[0].date)}</lastBuildDate>\n` : ''}    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />
${items}  </channel>
</rss>
`
}
