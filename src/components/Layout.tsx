import { useEffect, useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import Navbar from './Navbar'
import Footer from './Footer'
import { getMetadata, getStructuredData } from '@/lib/metadata'
import { usePageHash } from '@/lib/usePageHash'
import { routeCommitted, useReveal, useRouteTransitions, useTilt } from '@/lib/motion'
import '@/collections.css'

export default function Layout({ children }: { children: ReactNode }) {
  const location = useLocation()
  const hash = usePageHash()
  const navigationType = useNavigationType()
  useReveal(location.pathname)
  useTilt()
  useRouteTransitions()
  const positions = useRef(new Map<string, { left: number; top: number }>())
  const previous = useRef<{ pathname: string; search: string; hash: string } | null>(null)
  useEffect(() => {
    const priorRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => { window.history.scrollRestoration = priorRestoration }
  }, [])
  useEffect(() => {
    const meta = getMetadata(location.pathname)
    document.title = meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
    for (const [property, value] of Object.entries({ 'og:title': meta.title, 'og:description': meta.description })) {
      document.querySelector(`meta[property="${property}"]`)?.setAttribute('content', value)
    }
    // Missing pages carry no canonical or og:url; restore both when leaving one.
    let canonical = document.querySelector('link[rel="canonical"]')
    let ogUrl = document.querySelector('meta[property="og:url"]')
    if (meta.canonical) {
      if (!canonical) { canonical = document.createElement('link'); canonical.setAttribute('rel', 'canonical'); document.head.appendChild(canonical) }
      if (!ogUrl) { ogUrl = document.createElement('meta'); ogUrl.setAttribute('property', 'og:url'); document.head.appendChild(ogUrl) }
      canonical.setAttribute('href', meta.canonical)
      ogUrl.setAttribute('content', meta.canonical)
    } else { canonical?.remove(); ogUrl?.remove() }
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', meta.title)
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', meta.description)
    let schema = document.getElementById('page-schema')
    if (!schema) {
      schema = document.createElement('script')
      schema.id = 'page-schema'
      schema.setAttribute('type', 'application/ld+json')
      document.head.appendChild(schema)
    }
    schema.textContent = JSON.stringify(getStructuredData(location.pathname))
    const robots = document.querySelector('meta[name="robots"]')
    if (meta.noindex && !robots) {
      const element = document.createElement('meta')
      element.name = 'robots'; element.content = 'noindex'; document.head.appendChild(element)
    } else if (!meta.noindex) robots?.remove()
  }, [location.pathname])

  useLayoutEffect(() => {
    // A page transition waits for the new page to render before it animates.
    routeCommitted()
    if (hash !== location.hash) return
    const prior = previous.current
    // Re-selecting a section should jump there again even when the hash is
    // unchanged. History traversal keeps its own scroll restoration.
    // A search filter can clear a jump link. Leave focus on the selected
    // filter instead of returning to the top of the same page.
    const filtering = prior?.pathname === location.pathname && prior.search !== location.search && !hash
    const followTarget = !filtering && (!prior || prior.pathname !== location.pathname || prior.hash !== hash
      || (navigationType !== 'POP' && Boolean(hash)))
    previous.current = { pathname: location.pathname, search: location.search, hash }
    // Pasting a new fragment into the address bar can reuse the browser's
    // default history key. Keep each destination's reading position separate.
    const positionKey = location.key + hash
    const saved = navigationType === 'POP' ? positions.current.get(positionKey) : undefined
    const remember = () => positions.current.set(positionKey, { left: window.scrollX, top: window.scrollY })
    const frame = requestAnimationFrame(() => {
      let id = hash.slice(1) || 'main'
      try { id = decodeURIComponent(id) } catch { /* Treat malformed fragments as literal IDs. */ }
      const target = document.getElementById(id)
      if (saved) window.scrollTo({ ...saved, behavior: 'instant' })
      else if (followTarget && hash && target) target.scrollIntoView()
      else if (followTarget && prior) window.scrollTo({ top: 0, behavior: 'instant' })
      if (followTarget && (prior || hash) && target) {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
        target.focus({ preventScroll: true })
      }
      remember()
      window.addEventListener('scroll', remember, { passive: true })
      document.addEventListener('click', remember, true)
    })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', remember)
      document.removeEventListener('click', remember, true)
    }
  }, [location.pathname, location.search, location.hash, hash, location.key, navigationType])

  return <>
    <a href="#main" className="skip-link">Skip to content</a>
    <Navbar />
    <main id="main" tabIndex={-1} className={/^\/(books|demos|films|courses|research|work)(\/|$)/.test(location.pathname) ? 'catalog' : undefined}>{children}</main>
    <Footer />
  </>
}
