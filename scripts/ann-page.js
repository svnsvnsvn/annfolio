// Writes ann.html next to index.html: the same site, but when svn7svn.com/ann is pasted
// into an email or application the preview says Ann Ubaka. vercel.json points /ann at it.
const swaps = [
  [/<title>.*?<\/title>/, '<title>Ann Ubaka</title>'],
  [/(<meta name="description" content=").*?(")/, '$1MSCS candidate at Purdue. ML and security at MITRE.$2'],
  [/(<meta property="og:site_name" content=").*?(")/, '$1Ann Ubaka$2'],
  [/(<meta property="og:title" content=").*?(")/, '$1Ann Ubaka$2'],
  [/(<meta property="og:description" content=").*?(")/, '$1MSCS candidate at Purdue. ML and security at MITRE.$2'],
  [/(<meta property="og:url" content=").*?(")/, '$1https://svn7svn.com/ann$2']
]

export default function annPage() {
  return {
    name: 'ann-page',
    enforce: 'post',
    generateBundle(_, bundle) {
      const page = bundle['index.html']
      if (!page) this.error('ann-page: index.html is missing from the build')
      let html = String(page.source)
      for (const [find, put] of swaps) {
        if (!find.test(html)) this.error(`ann-page: nothing in index.html matches ${find}`)
        html = html.replace(find, put)
      }
      this.emitFile({ type: 'asset', fileName: 'ann.html', source: html })
    }
  }
}
