// The blog posts. They live in annfolio-private and get written on /desk, so the page asks for them once it's open.
import { useEffect, useState } from 'react'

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

export const dotted = (date) => date.replaceAll('-', '.')
export const monthOf = (date) => new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toLowerCase()

// the "new!" badge shows for two weeks after the newest post
export const isNew = (posts) => Array.isArray(posts) && posts.length > 0 && Math.abs(Date.now() - new Date(`${posts[0].date}T12:00:00`)) < 14 * 864e5
