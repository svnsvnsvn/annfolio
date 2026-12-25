import { useState } from 'react'
import Box from '../../components/room/Box'
import Crumb from '../../components/room/Crumb'
import Kao from '../../components/room/Kao'
import { contactOpen, links } from '../../data/site'

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xanozzro'

export function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [state, setState] = useState('idle') // idle, sending, sent, error

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setState('sending')
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...form, _subject: `Portfolio Contact from ${form.name}`, _gotcha: '' })
      })
      if (!res.ok) throw new Error('send failed')
      setState('sent')
      setForm({ name: '', email: '', message: '' })
    } catch {
      setState('error')
    }
  }

  if (!contactOpen) {
    return (
      <p style={{ marginTop: 6 }}>
        my message box is taking a little break <Kao>(˘･_･˘)</Kao> for now you can email me at{' '}
        <a href={`mailto:${links.email}`}>{links.email}</a>
      </p>
    )
  }
  if (state === 'sent') {
    return (
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 8 }}>
        <img className="px" src="/toro_gifs/bits-8bits-6.gif" alt="happy Toro" style={{ width: 48, imageRendering: 'pixelated' }} />
        <p>thank you! your message is on its way <Kao>(˶ᵔ ᵕ ᵔ˶)</Kao></p>
      </div>
    )
  }
  return (
    <form className="form" onSubmit={submit} style={{ maxWidth: 380 }}>
      <label htmlFor="name">your name</label>
      <input id="name" name="name" value={form.name} onChange={change} required />
      <label htmlFor="email">your email</label>
      <input id="email" name="email" type="email" value={form.email} onChange={change} required />
      <label htmlFor="message">message</label>
      <textarea id="message" name="message" value={form.message} onChange={change} required />
      <button type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'sending…' : 'send'}</button>
      {state === 'error' && <p className="sm" style={{ marginTop: 6 }}>that didn&apos;t send. please try again in a moment.</p>}
    </form>
  )
}

function Contact() {
  return (
    <Box level={1} title="say hi">
      <Crumb trail={[{ label: 'say hi' }]} />
      <h2 className="post-t">{contactOpen ? 'leave me a message' : 'say hi'}</h2>
      <ContactForm />
    </Box>
  )
}

export default Contact
