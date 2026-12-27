// The blog posts. They live in annfolio-private and get written on /desk, so the page asks for them once it's open.
import { useEffect, useState } from 'react'
import { links } from './data/site'

let asked = null
const load = () => {
  asked ||= fetch('/api/blog').then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status)))).then((d) => d.posts)
    .catch(() => { asked = null; return 'oops' })
  return asked
}

// call this after changing something in the drawer, so the blog asks again
export const forgetPosts = () => { asked = null }

// null while they're on their way, 'oops' if they didn't come, and the posts after that
export function usePosts() {
  const [posts, setPosts] = useState(null)
  useEffect(() => {
    let here = true
    load().then((p) => { if (here) setPosts(p) })
    return () => { here = false }
  }, [])
  return posts
}

export const postPic = (p) => (p.preview || (p.pic ? `/api/blog?pic=${encodeURIComponent(p.pic)}` : ''))

// every tag, the most used ones first
export const allTags = (posts) => {
  const count = {}
  posts.forEach((p) => (p.tags || []).forEach((t) => { count[t] = (count[t] || 0) + 1 }))
  return Object.keys(count).sort((a, b) => count[b] - count[a] || a.localeCompare(b))
}

// posts with every word you typed somewhere in the title, the post or its tags
const plain = (t) => t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '')
export const find = (posts, look) => {
  const words = plain(look).split(/\s+/).filter(Boolean)
  return posts.filter((p) => { const all = plain([p.title, p.words, ...(p.tags || [])].join(' ')); return words.every((w) => all.includes(w)) })
}
export const byMonth = (posts) => {
  const months = new Map()
  posts.forEach((p) => {
    const month = new Date(`${p.date}T12:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toLowerCase()
    months.set(month, [...(months.get(month) || []), p])
  })
  return [...months]
}

export const dotted = (date) => date.replaceAll('-', '.')
export const longDate = (date) => new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toLowerCase()
export const replyTo = (p) => `mailto:${links.email}?subject=${encodeURIComponent(`re: ${p.title}`)}`
export const monthOf = (date) => new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toLowerCase()

// the "new!" badge shows for two weeks after the newest post
export const isNew = (posts) => Array.isArray(posts) && posts.length > 0 && Math.abs(Date.now() - new Date(`${posts[0].date}T12:00:00`)) < 14 * 864e5
