import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { EMAIL } from '@/data/contact'
import { useCopyEmail } from '@/lib/useCopyEmail'
import { usePageHash } from '@/lib/usePageHash'
import { IDEAS } from '@/data/ideas'
import SiteGuide from './helix/SiteGuide'

const LINKS = [
  { label: 'Ideas', to: '/#ideas' },
  { label: 'Research', to: '/research/' },
  { label: 'Books', to: '/books/' },
  { label: 'Courses', to: '/courses/' },
  { label: 'Films', to: '/films/' },
  { label: 'Demos', to: '/demos/' },
  { label: 'About', to: '/#about' },
  { label: 'Contact', to: '/#contact' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { copy: copyEmail, message: copyMessage, reset: resetCopy } = useCopyEmail()
  const toggle = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const restoreFocus = useRef(true)
  const location = useLocation()
  const hash = usePageHash()
  const section = IDEAS.some(idea => '#' + idea.id === hash) ? '#ideas' : hash
  const current = (to: string) => to.includes('#')
    ? location.pathname + section === to ? 'location' : undefined
    : location.pathname.startsWith(to) ? 'page' : undefined

  useEffect(() => {
    if (!open) return
    const menu = dialog.current!
    const trigger = toggle.current
    const main = document.querySelector('main')!
    const footer = document.querySelector('footer')!
    const header = document.querySelector('header')!
    main.inert = footer.inert = header.inert = true
    const priorOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    menu.querySelector<HTMLButtonElement>('button')?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
      if (event.key !== 'Tab') return
      const items = [...menu.querySelectorAll<HTMLElement>('a[href], button')]
      const first = items[0], last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    const onHistory = () => {
      restoreFocus.current = false
      setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    window.addEventListener('popstate', onHistory)
    return () => {
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('popstate', onHistory)
      document.documentElement.style.overflow = priorOverflow
      main.inert = footer.inert = header.inert = false
      if (restoreFocus.current) trigger?.focus()
    }
  }, [open])

  const followLink = () => {
    restoreFocus.current = false
    setOpen(false)
    requestAnimationFrame(() => document.getElementById(window.location.hash.slice(1) || 'main')?.focus())
  }

  return <>
    <header className="site-header hx-header">
      <nav aria-label="Main navigation" className="hx-wrap flex h-20 items-center justify-between gap-3">
        <Link to="/" className="hx-brand" aria-label="Micheal Lanham — home">
          <img src="/helix/orbit.svg" width="52" height="38" alt="" />
          Micheal Lanham
        </Link>
        <div className="hx-links hidden items-center lg:flex">
          {LINKS.filter(link => link.label !== 'Contact').map(link => <Link key={link.to} to={link.to} aria-current={current(link.to)} className="nav-link">{link.label}</Link>)}
        </div>
        {location.pathname !== '/' && <SiteGuide key={location.pathname} />}
        <Link to="/work/" aria-current={current('/work/')} className={location.pathname === '/' ? 'hx-work hx-home-work' : 'hx-work hidden lg:inline-flex'}>Work with me <span aria-hidden="true">↗</span></Link>
        <a href="#footer" className="hx-static">Menu ↓</a>
        <button ref={toggle} type="button" className="menu-toggle lg:hidden" aria-label="Open menu" aria-expanded={open} aria-controls={open ? 'site-menu' : undefined} onClick={() => { restoreFocus.current = true; resetCopy(); setOpen(true) }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" /></svg>
        </button>
      </nav>
    </header>
    {open && <div ref={dialog} id="site-menu" role="dialog" aria-modal="true" aria-label="Site menu" className="mobile-menu">
      <div className="menu-top">
        <span className="menu-brand"><img src="/helix/orbit.svg" width="40" height="30" alt="" />Micheal Lanham</span>
        <button type="button" className="menu-close" onClick={() => setOpen(false)}>Close menu <span aria-hidden="true">×</span></button>
      </div>
      <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
        <Link to="/" onClick={followLink}>Home</Link>
        {LINKS.map(link => <Link key={link.to} to={link.to} aria-current={current(link.to)} onClick={followLink}>{link.label}</Link>)}
        <Link to="/work/" aria-current={current('/work/')} onClick={followLink} className="btn-primary menu-cta">Work with me</Link>
      </nav>
      <div className="menu-contact">
        <p>Prefer email?</p>
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <button type="button" className="btn-secondary" onClick={copyEmail}>Copy email address</button>
        <p role="status" className="min-h-6 text-teal">{copyMessage}</p>
      </div>
    </div>}
  </>
}
