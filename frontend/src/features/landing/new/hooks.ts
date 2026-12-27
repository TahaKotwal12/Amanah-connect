import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

export type Theme = 'light' | 'dark'
const STORAGE_KEY = 'amanah-new-theme'
const ATTRIBUTE = 'data-nl-theme'

function readSaved(): Theme | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'light' || saved === 'dark' ? saved : null
  } catch {
    return null // storage can be blocked: follow the system setting
  }
}

function systemTheme(): Theme {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/**
 * The theme of the redesigned home page. The attribute goes on <html> (so dialogs and toasts, which
 * render in <body>, follow it) and is taken off again, with the boot style from index.html, when the
 * page unmounts: nothing is left behind for the app, the login page or the old home page.
 */
export function useTheme(): { theme: Theme; toggle: () => void } {
  const [theme, setTheme] = useState<Theme>(() => readSaved() ?? systemTheme())

  useLayoutEffect(() => {
    document.documentElement.setAttribute(ATTRIBUTE, theme)
  }, [theme])

  useLayoutEffect(() => {
    const root = document.documentElement
    return () => {
      root.removeAttribute(ATTRIBUTE)
      document.getElementById('nl-boot')?.remove()
    }
  }, [])

  // Until the visitor chooses, keep following the system setting.
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!query) return
    const onChange = () => {
      if (readSaved() === null) setTheme(systemTheme())
    }
    query.addEventListener('change', onChange)
    return () => {
      query.removeEventListener('change', onChange)
    }
  }, [])

  const toggle = useCallback(() => {
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // Not saved, but the choice still applies for this visit.
      }
      return next
    })
  }, [])

  return { theme, toggle }
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

export type InViewState = 'idle' | 'armed' | 'in'

/**
 * 'idle' is the final, fully visible state and is what shows with no script, no IntersectionObserver,
 * reduced motion, or for anything already on screen at load. Only things still below the fold are
 * 'armed' (drawn in their starting pose), then 'in' once they scroll into view, once.
 */
export function useInViewOnce<T extends HTMLElement>(): [React.RefObject<T | null>, InViewState] {
  const ref = useRef<T | null>(null)
  const [state, setState] = useState<InViewState>('idle')

  useLayoutEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) return
    if (element.getBoundingClientRect().top < window.innerHeight * 0.92) return
    setState('armed')
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState('in')
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [])

  return [ref, state]
}
