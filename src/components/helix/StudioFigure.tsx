import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Subject, Viewer } from './viewer'

interface Props {
  subject: Subject
  title: string
  step: number
  active?: boolean
  children: ReactNode
  action?: ReactNode
  pins?: string[]
}

export default function StudioFigure({ subject, title, step, active = true, children, pins, action }: Props) {
  const [mode, setMode] = useState<'waiting' | 'still' | 'loading' | 'live' | 'failed'>('waiting')
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const lines = useRef<SVGSVGElement>(null)
  const viewer = useRef<Viewer | null>(null)
  const live = mode === 'live'
  const enabled = live || mode === 'loading'

  useEffect(() => {
    if (!active || !frame.current || mode !== 'waiting' || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setMode('loading')
    }, { threshold: .12 })
    observer.observe(frame.current)
    return () => observer.disconnect()
  }, [active, mode])

  useEffect(() => {
    if (!enabled || !active) return
    let cancelled = false
    const failed = () => { if (!cancelled) setMode('failed') }
    import('./viewer').then(({ mountViewer }) => {
      if (cancelled || !canvas.current) return
      viewer.current = mountViewer(canvas.current, subject, lines.current, failed)
      return viewer.current.ready.then(() => { if (!cancelled) setMode('live') })
    }).catch(failed)
    return () => {
      cancelled = true
      viewer.current?.dispose()
      viewer.current = null
    }
  }, [enabled, active, subject])

  useEffect(() => { if (live) viewer.current?.showStep(step) }, [live, step])

  return <figure className="hx-figure" aria-label={title}>
    <div className="hx-frame" ref={frame}>
      {enabled && <canvas aria-hidden="true" ref={canvas} className={live ? 'ready' : ''} />}
      {enabled && pins && <svg aria-hidden="true" ref={lines} viewBox="0 0 700 500" className={live ? '' : 'hx-hidden'}>
        <path /><path /><circle r="3.5" /><circle r="3.5" />
      </svg>}
      <div className={'hx-fallback' + (live ? ' is-live' : '')} aria-hidden={pins && live ? true : undefined}>
        {children}
      </div>
      {pins?.map((pin, index) => <span key={index} className={'hx-pin pin-' + index}>{pin}</span>)}
    </div>
    {active && <figcaption className="hx-controls">
      {action}
      {live && <>
        <button type="button" aria-label="Rotate left" onClick={() => viewer.current?.turn(-.5)}>↶</button>
        <button type="button" aria-label="Rotate right" onClick={() => viewer.current?.turn(.5)}>↷</button>
        <button type="button" onClick={() => viewer.current?.reset()}>Reset view</button>
      </>}
      {mode === 'failed' && <span>3D unavailable</span>}
      <button type="button" onClick={() => setMode(enabled ? 'still' : 'loading')}>
        {live ? 'Still image' : enabled ? 'Cancel 3D' : mode === 'failed' ? 'Retry 3D' : 'View in 3D'}
      </button>
    </figcaption>}
  </figure>
}
