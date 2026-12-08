import { useEffect, useSyncExternalStore } from 'react'

// React 19 / App Router upgrade: replaced the old useState + useEffect localStorage reader
// with `useSyncExternalStore` so SSR hydration never mismatches and OS/tab theme changes stay in sync.
const systemQuery = '(prefers-color-scheme: dark)'
const preferenceChanged = 'portfolio-theme-change'
let sessionPreference

function readTheme() {
  let saved = sessionPreference
  if (!saved) {
    try {
      saved = window.localStorage.getItem('theme')
    } catch {
      // Private browsing or browser settings may block storage.
    }
  }
  if (saved === 'dark' || saved === 'light') return saved
  return window.matchMedia(systemQuery).matches ? 'dark' : 'light'
}

function subscribe(onChange) {
  const system = window.matchMedia(systemQuery)
  system.addEventListener('change', onChange)
  window.addEventListener('storage', onChange)
  window.addEventListener(preferenceChanged, onChange)
  return () => {
    system.removeEventListener('change', onChange)
    window.removeEventListener('storage', onChange)
    window.removeEventListener(preferenceChanged, onChange)
  }
}

function setMode(mode) {
  try {
    window.localStorage.setItem('theme', mode)
    sessionPreference = undefined
  } catch {
    sessionPreference = mode
  }
  window.dispatchEvent(new Event(preferenceChanged))
}

export default function useThemeSwitcher() {
  // A fixed server snapshot keeps the navbar's first render safe to hydrate.
  const mode = useSyncExternalStore(subscribe, readTheme, () => '')

  useEffect(() => {
    if (mode) document.documentElement.classList.toggle('dark', mode === 'dark')
  }, [mode])

  return [mode, setMode]
}
