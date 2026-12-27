import { lazy, useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import './theme.css'
import { DeferredSection } from '../DeferredSection'
import { CONTACT_ID, DEMO_ID } from '../nav'
import { GoldThread } from './GoldThread'
import { useTheme } from './hooks'
import { NewAbout } from './NewAbout'
import { NewFeatures } from './NewFeatures'
import { NewFinalCta } from './NewFinalCta'
import { NewFooter } from './NewFooter'
import { NewHeader } from './NewHeader'
import { NewHero } from './NewHero'
import { NewHow } from './NewHow'
import { NewSecurity } from './NewSecurity'
import { NewSolutions } from './NewSolutions'
import { NewTrust } from './NewTrust'
import { NewValues } from './NewValues'
import { NewWho } from './NewWho'

// The parts with their own libraries (the query, the accordion, the forms) load as the visitor nears them.
const NewPricing = lazy(() => import('./NewPricing'))
const NewFaq = lazy(() => import('./NewFaq'))
const NewDemo = lazy(() => import('./NewDemo'))
const NewContact = lazy(() => import('./NewContact'))

const TITLE = 'Amanah Connect | Community management with trust'

/**
 * Brings /new#section into view and keeps it there while the sections above it, which load as the
 * visitor nears them, settle to their real height. Any scroll, key or touch by the visitor ends it.
 */
function useAnchorScroll(root: React.RefObject<HTMLElement | null>) {
  const { hash, key } = useLocation()
  useEffect(() => {
    if (!hash) return
    const target = () => document.getElementById(decodeURIComponent(hash.slice(1)))
    let active = true
    const stop = () => {
      active = false
    }
    const go = () => {
      if (active) target()?.scrollIntoView()
    }
    const frame = requestAnimationFrame(go)
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(go)
    if (root.current) observer?.observe(root.current)
    const timer = window.setTimeout(() => {
      stop()
      observer?.disconnect()
    }, 2500)
    for (const type of ['wheel', 'touchstart', 'keydown', 'mousedown'] as const) {
      window.addEventListener(type, stop, { passive: true, once: true })
    }
    return () => {
      stop()
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      observer?.disconnect()
      for (const type of ['wheel', 'touchstart', 'keydown', 'mousedown'] as const) {
        window.removeEventListener(type, stop)
      }
    }
  }, [hash, key, root])
}

/**
 * The redesigned home page, at /new while both versions exist. It is lazy-loaded, marked noindex,
 * and its theme exists only while it is on screen.
 */
export default function NewLandingPage() {
  const { theme, toggle } = useTheme()
  const page = useRef<HTMLDivElement>(null)
  useAnchorScroll(page)

  return (
    <div className="min-h-screen bg-nl-bg font-sans text-nl-text">
      <title>{TITLE}</title>
      <meta name="robots" content="noindex" />
      <NewHeader theme={theme} onToggleTheme={toggle} />
      <main id="main" tabIndex={-1} className="outline-none">
        <div ref={page} className="relative">
          <NewHero />
          <NewTrust />
          <NewAbout />
          <NewSolutions />
          <NewWho />
          <NewFeatures />
          <NewValues />
          <NewHow />
          <NewSecurity />
          <DeferredSection id="pricing" minHeight={640}>
            <NewPricing />
          </DeferredSection>
          <DeferredSection id="faq" minHeight={720}>
            <NewFaq />
          </DeferredSection>
          <DeferredSection id={DEMO_ID} minHeight={760}>
            <NewDemo />
          </DeferredSection>
          <DeferredSection id={CONTACT_ID} minHeight={420}>
            <NewContact />
          </DeferredSection>
          <GoldThread container={page} />
        </div>
        <NewFinalCta />
      </main>
      <NewFooter />
    </div>
  )
}
