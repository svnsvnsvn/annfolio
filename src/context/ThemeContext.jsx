import { createContext, useState, useEffect } from 'react'

const ThemeContext = createContext()
const CommandPaletteContext = createContext()

export { ThemeContext, CommandPaletteContext }

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    // Check localStorage on initial load, fallback to system preference
    if (typeof window !== 'undefined') {
      let savedTheme = localStorage.getItem('theme')
      if (!savedTheme) {
        savedTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      }
      return savedTheme
    }
    return 'light'
  })

  // cute mode (the homepage look) or simple mode (plain one-pager, my resume basically).
  // the blog is only on the cute side, so a link to a post always opens there. it doesn't change what somebody picked.
  const [mode, setMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const blog = /^\/blog(\/|$)/.test(window.location.pathname)
      return !blog && localStorage.getItem('viewMode') === 'simple' ? 'simple' : 'cute'
    }
    return 'cute'
  })

  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)

  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.add(theme)
    // Update localStorage whenever theme changes
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
  }

  const toggleMode = () => {
    const newMode = mode === 'cute' ? 'simple' : 'cute'
    setMode(newMode)
    localStorage.setItem('viewMode', newMode)
  }

  const toggleCommandPalette = () => {
    setCommandPaletteOpen(!commandPaletteOpen)
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, mode, toggleMode }}>
      <CommandPaletteContext.Provider value={{ commandPaletteOpen, setCommandPaletteOpen, toggleCommandPalette }}>
        {children}
      </CommandPaletteContext.Provider>
    </ThemeContext.Provider>
  )
}