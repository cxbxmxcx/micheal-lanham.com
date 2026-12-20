import { useLayoutEffect, useRef, useState } from 'react'
import { posterUrl, previewUrl, type Clip } from '@/data/films'

export interface Screening { clip: Clip; series?: string }

export default function PreviewDialog({item, close}: {item: Screening; close: () => void}) {
  const {clip, series} = item
  const dialog = useRef<HTMLDialogElement>(null)
  const [failed, setFailed] = useState(false)
  useLayoutEffect(() => {
    const node = dialog.current!
    const trigger = document.activeElement
    const overflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    node.showModal()
    return () => {
      node.close()
      document.documentElement.style.overflow = overflow
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({preventScroll:true})
    }
  }, [])

  return <dialog ref={dialog} className="cinema-dialog" aria-labelledby="screen-title" onCancel={event=>{event.preventDefault();close()}}
    onClick={event=>{if (event.target === dialog.current) close()}}>
    <div className="cinema-screen">
      <div className="cinema-bar">
        <div>
          <p className="hx-tag">{series ?? 'Music video'}</p>
          <h2 id="screen-title">{clip.title}</h2>
        </div>
        <button type="button" onClick={close} aria-label="Close preview">×</button>
      </div>
      <video src={previewUrl(clip)} poster={posterUrl(clip.id, false)} controls autoPlay playsInline
        aria-label={clip.title+' preview'} aria-describedby="clip-summary" onError={()=>setFailed(true)}>
        <track src={'/films/'+clip.id+'.vtt'} kind="captions" srcLang="en" label="English" default />
      </video>
      <div className="cinema-caption">
        <p id="clip-summary">{clip.intro}</p>
        <p>{clip.seconds}s preview · English captions{clip.runtime && ' · Full '+(series ? 'episode ' : 'video ')+clip.runtime}</p>
        {clip.note && <p>{clip.note}</p>}
        {clip.credits && <a className="text-link" href={clip.credits} target="_blank" rel="noopener">Music credits ↗</a>}
        {failed && <p role="alert">This preview couldn’t play here. <a href={previewUrl(clip)} className="text-link">Open the MP4 ↗</a></p>}
        {clip.watchUrl && <a className="text-link" href={clip.watchUrl}>Watch the full {series ? 'episode' : 'video'} ↗</a>}
      </div>
    </div>
  </dialog>
}
