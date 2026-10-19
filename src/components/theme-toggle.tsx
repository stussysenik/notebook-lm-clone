'use client'

import { useEffect, useState } from 'react'

// the whole store is one boolean on documentElement; localStorage persists, system preference is the default dark
export function ThemeToggle() {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'))
  }, [])

  function toggle() {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
  }

  return (
    <button
      onClick={toggle}
      aria-label="toggle theme"
      className="border border-line px-2 py-0.5 text-xs text-muted hover:border-foreground"
    >
      {dark ? 'light' : 'dark'}
    </button>
  )
}
