// How the private page talks to /api/desk
export async function ask(what, more = {}) {
  let res
  try {
    res = await fetch('/api/desk', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ do: what, ...more }) })
  } catch {
    throw new Error("couldn't get through. check your internet and try again.")
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error || "that didn't work. try again."), { status: res.status })
  return data
}

// phone pictures are huge, so they get shrunk first. drawing it again also
// leaves behind anything hidden in the photo, like where it was taken.
export async function shrink(file) {
  const img = await createImageBitmap(file)
  const k = Math.min(1, 720 / Math.min(img.width, img.height), 2000 / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * k)
  c.height = Math.round(img.height * k)
  const pen = c.getContext('2d')
  pen.fillStyle = '#fff'
  pen.fillRect(0, 0, c.width, c.height)
  pen.drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.86)
}
