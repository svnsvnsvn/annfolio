// Every page of the site is the same app, so without help search engines think they're all one page
// and pick a random project to show for it. This writes each page its own html file with its own
// title, description and address. /ann is the resume link: same site, but the preview says Ann Ubaka.
import { works, wip, notes } from '../src/data/site.js'
import { workNoscript } from './plain-text.js'

const SITE = 'https://svn7svn.com'
const ANN = { title: 'Ann Ubaka', site: 'Ann Ubaka', desc: 'MSCS candidate at Purdue. ML and security at MITRE.' }

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// the first sentence or two, up to about what a search result shows
function short(text) {
  const parts = text.split(/(?<=[.!?]) /)
  let out = parts[0]
  for (const p of parts.slice(1)) {
    if (out.length + p.length > 155) break
    out += ' ' + p
  }
  return out
}

export default function pages() {
  return {
    name: 'pages',
    enforce: 'post',
    generateBundle(_, bundle) {
      const index = bundle['index.html']
      if (!index) this.error('pages: index.html is missing from the build')
      const base = String(index.source)

      const fill = ({ title, desc, site, path, hidden, work }) => {
        let html = base
        const swap = (find, put) => {
          if (!find.test(html)) this.error(`pages: nothing in index.html matches ${find}`)
          html = html.replace(find, put)
        }
        const set = (find, text) => swap(find, (_m, a, b) => a + esc(text) + b)
        if (title) {
          set(/(<title>).*?(<\/title>)/, title)
          set(/(<meta property="og:title" content=").*?(")/, title)
        }
        if (desc) {
          set(/(<meta name="description" content=").*?(")/, desc)
          set(/(<meta property="og:description" content=").*?(")/, desc)
        }
        if (site) set(/(<meta property="og:site_name" content=").*?(")/, site)
        if (path) {
          set(/(<meta property="og:url" content=").*?(")/, SITE + path)
          set(/(<link rel="canonical" href=").*?(")/, SITE + path)
        }
        if (hidden) swap(/<link rel="canonical".*?>/, '<meta name="robots" content="noindex" />')
        if (work) swap(/<noscript>.*?<\/noscript>/s, () => workNoscript())
        return html
      }
      const write = (fileName, page) => this.emitFile({ type: 'asset', fileName, source: fill(page) })

      const list = [
        ['/about', 'about me', 'a little about me, seven.'],
        ['/works', 'works', 'things i\'ve made.'],
        ['/research', 'research', 'the research i\'ve worked on.'],
        ['/life', 'life outside of work', 'what i\'m watching, playing and listening to.'],
        ['/contact', 'say hi', 'come say hi.'],
        ['/credits', 'credits', 'the people whose things i used.'],
        ...works.map((w) => [`/works/${w.slug}`, w.name, short(w.desc)]),
        ...(wip.notes ? [] : [['/blog', 'blog', 'posts from seven.'], ...notes.map((n) => [`/blog/${n.slug}`, n.t || n.simpleTitle, n.simpleSub])])
      ]
      for (const [path, name, desc] of list) write(`${path.slice(1)}/index.html`, { title: `${name} ♡ svn7svn`, desc, path })

      // the resume side. a project has one real address, so the /ann copy of it points there
      write('ann.html', { ...ANN, path: '/ann', work: true })
      for (const w of works) {
        write(`ann/works/${w.slug}/index.html`, { title: `${w.name} ♡ Ann Ubaka`, desc: short(w.desc), site: ANN.site, path: `/works/${w.slug}`, work: true })
      }

      // anything else still opens the site, but stays out of search
      write('lost.html', { hidden: true })

      const urls = ['/', '/ann', ...list.map(([path]) => path)]
      this.emitFile({
        type: 'asset', fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`
      })
    }
  }
}
