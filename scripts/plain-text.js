// The work side of the site as plain text, built from src/data/site.js on every deploy.
// It goes to /llms.txt, and into a <noscript> block on the /ann pages
// for readers that don't run JavaScript. The homepage gets a short hello instead.
import { simpleSections, research, works, links } from '../src/data/site.js'

const SITE = 'https://svn7svn.com'
const INTRO = 'MSCS candidate at Purdue. ML and security at MITRE. Builds machine learning systems and keeps them secure.'

const section = (title) => {
  const found = simpleSections.find((s) => s.title === title)
  if (!found) throw new Error(`plain-text: no ${title} section in site.js`)
  return found.rows.map((r) => ({ name: r.a, text: `${r.b}. ${r.when[0].toUpperCase()}${r.when.slice(1)}.` }))
}

const sections = () => [
  ['Work', section('work')],
  ['Education', section('education')],
  ['Fellowships and leadership', section('fellowships + leadership')],
  ['Research', research.map((r) => ({
    name: r.title, url: r.paper || r.link, text: `${r.when}. ${r.desc}`
  }))],
  // the entry for this site itself is part of the personal side
  ['Projects', works.filter((w) => w.slug !== 'svn7svn').map((w) => ({
    name: w.name, url: `${SITE}/ann/works/${w.slug}`, text: `${w.desc} Built with ${w.used}.`, code: w.github, more: w.devpost
  }))],
  ['Links', [{ name: 'GitHub', url: links.github }, { name: 'LinkedIn', url: links.linkedin }]]
]

export function buildText() {
  const line = (r) => {
    const name = r.url ? `[${r.name}](${r.url})` : r.name
    const extra = (r.code ? ` [Code](${r.code})` : '') + (r.more ? ` [Devpost](${r.more})` : '')
    return `- ${name}${r.text ? `: ${r.text}` : ''}${extra}`
  }
  return `# Ann Ubaka

> ${INTRO}

This is the plain text version of ${SITE}/ann, covering work, research and projects.

${sections().map(([title, rows]) => `## ${title}\n\n${rows.map(line).join('\n')}`).join('\n\n')}
`
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function workNoscript() {
  const item = (r) => {
    const name = r.url ? `<a href="${esc(r.url)}">${esc(r.name)}</a>` : esc(r.name)
    return `<li>${name}${r.text ? `: ${esc(r.text)}` : ''}${r.code ? ` <a href="${esc(r.code)}">Code</a>` : ''}</li>`
  }
  return `<noscript><h1>Ann Ubaka</h1><p>${INTRO}</p>${sections().map(([title, rows]) => `<h2>${title}</h2><ul>${rows.map(item).join('')}</ul>`).join('')}</noscript>`
}

const hello = '<noscript><h1>svn7svn</h1><p>hi hi, welcome! this site needs JavaScript to run. <a href="/ann">the plain version is over here</a>.</p></noscript>'

export default function plainText() {
  return {
    name: 'plain-text',
    transformIndexHtml(html) {
      return html
        .replace('</head>', () => '  <link rel="alternate" type="text/plain" title="Plain text version" href="/llms.txt" />\n  </head>')
        .replace('<div id="root"></div>', (root) => `${root}\n    ${hello}`)
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: buildText() })
    }
  }
}
