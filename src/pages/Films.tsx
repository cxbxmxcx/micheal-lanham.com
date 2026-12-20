import { useLayoutEffect, useState, useSyncExternalStore, type MouseEvent } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { highlights, musicVideos, upcomingMusic, series, posterUrl, previewUrl, previewTime } from '@/data/films'
import { usePageHash } from '@/lib/usePageHash'
import { PlayIcon } from '@/components/film/CourseLinks'
import PreviewDialog, { type Screening } from '@/components/film/PreviewDialog'
import FilmShelf from '@/components/film/FilmShelf'

const subscribe = () => () => {}
type Play = (event: MouseEvent<HTMLAnchorElement>, item: Screening) => void

function Spotlight({play}: {play: Play}) {
  const [params, setParams] = useSearchParams()
  const id = useSyncExternalStore(subscribe, () => params.get('feature'), () => null)
  const {show, number, clip, pitch} = highlights.find(h => h.clip.id === id) ?? highlights[0]
  return <section className="cinema-feature" aria-label="Featured previews">
    <div className="cinema-bill">
      <img key={clip.id} className="cinema-backdrop" alt="" src={posterUrl(clip.id,false)}
        srcSet={posterUrl(clip.id)+' 672w, '+posterUrl(clip.id,false)+' 1680w'} sizes="(max-width: 760px) 100vw, 73vw" fetchPriority="high" />
      <div className="cinema-bill-copy">
        <h1 className="hx-tag">AI films by Micheal Lanham</h1>
        <div aria-live="polite" aria-atomic="true">
          <h2>{clip.title}</h2>
          <p className="cinema-credit">{show ? show.title+' · Episode '+number : 'Music video · '+clip.runtime}</p>
          <p className="cinema-pitch">{pitch ?? clip.intro}</p>
        </div>
        <div className="cinema-actions">
          <a className="btn-primary" href={previewUrl(clip)} onClick={e=>play(e,{clip,series:show?.title})}>
            <PlayIcon /> Play preview <span>{previewTime(clip)}</span>
          </a>
          <Link className="text-link" to={{search:params.toString(),hash:'#'+(show?.slug ?? 'music-videos')}}>
            {show ? 'View series' : 'Music videos'} <span aria-hidden="true">↓</span>
          </Link>
        </div>
      </div>
    </div>
    <div className="cinema-tabs" role="group" aria-label="Choose a featured preview">
      {highlights.map(h=><button key={h.clip.id} type="button" aria-pressed={h.clip===clip}
        onClick={()=>setParams({feature:h.clip.id},{replace:true,preventScrollReset:true})}>
        <img src={posterUrl(h.clip.id)} alt="" width="168" height="94" />
        <span><small>{h.show?.title ?? 'Music video'}</small><strong>{h.clip.title}</strong></span>
      </button>)}
    </div>
  </section>
}

function MusicVideos({play}: {play: Play}) {
  return <section className="cinema-block" id="music-videos" aria-labelledby="music-title">
    <div className="cinema-heading">
      <h2 id="music-title">Music <em>videos</em></h2>
      <Link className="text-link" to="#series">Short series <span aria-hidden="true">↓</span></Link>
    </div>
    <div className="cinema-tracks">
      {musicVideos.map(clip=><article id={clip.id} key={clip.id}>
        <a href={previewUrl(clip)} onClick={e=>play(e,{clip})}>
          <div className="cinema-still">
            <img src={posterUrl(clip.still ?? clip.id)} width="1008" height="567" loading="lazy" alt="" />
            <span><PlayIcon />Play {previewTime(clip)}</span>
          </div>
          <p className="hx-tag">{clip.tag}</p>
          <h3>{clip.title}</h3>
        </a>
        <p>{clip.intro}</p>
      </article>)}
    </div>
    <article id={upcomingMusic.id} className="cinema-next">
      <h3>{upcomingMusic.title}</h3>
      <div className="cinema-waves" aria-hidden="true">
        <svg viewBox="0 0 760 76" preserveAspectRatio="none">
          {Array.from({length:9},(_,i)=><path key={i} d={`M0 49 Q105 ${39-i*2} 200 45 T370 42 C490 ${20+i*9} 475 ${2+i*5} 545 ${9+i*4} S650 ${70-i*6} 760 36`} />)}
        </svg>
      </div>
      <p className="hx-tag">{upcomingMusic.status}</p>
    </article>
  </section>
}

function Series({play}: {play: Play}) {
  const hash = usePageHash()
  const {key} = useLocation()
  useLayoutEffect(()=>{
    const target = series.find(show => hash === '#'+show.slug)
    if (target) {
      const list = document.getElementById(target.slug)?.querySelector('details')
      if (list) list.open = true
    }
  },[hash,key])

  return <section className="cinema-block" id="series" aria-labelledby="series-title">
    <div className="cinema-heading">
      <h2 id="series-title">Short <em>series</em></h2>
      <Link className="text-link" to="#course-films">Course films <span aria-hidden="true">↓</span></Link>
    </div>
    <div className="cinema-series">
      {series.map(show=><article key={show.slug} id={show.slug}>
        <img className="cinema-cover" src={posterUrl(show.cover)} width="864" height="486" loading="lazy" alt="" />
        <div className="cinema-series-info">
          <p className="hx-tag">{show.genre}</p>
          <h3>{show.title}</h3>
          <p>{show.intro}</p>
          {show.inProduction ? <p className="cinema-pending">In production · {show.inProduction}</p>
            : <details>
              <summary>{show.episodes.length === 1 ? 'Preview episode 1' : 'Browse '+show.episodes.length+' episodes'}</summary>
              <ol>
                {show.episodes.map((clip,index)=><li key={clip.id}>
                  <a href={previewUrl(clip)} onClick={e=>play(e,{clip,series:show.title})}>
                    <div className="cinema-still"><img loading="lazy" width="384" height="216" src={posterUrl(clip.id)} alt=""/><span><PlayIcon />{previewTime(clip)}</span></div>
                    <div>
                      <small>Ep. {index+1} · {clip.runtime}</small>
                      <h4>{clip.title}</h4>
                      <p>{clip.intro}</p>
                    </div>
                  </a>
                </li>)}
              </ol>
            </details>}
        </div>
      </article>)}
    </div>
  </section>
}

export default function Films() {
  const [screen,setScreen] = useState<Screening>()
  // Keep usable MP4 links for open-in-new-tab and for the static site.
  const play: Play = (event, item) => {
    if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey || event.button !== 0 || !window.HTMLDialogElement) return
    event.preventDefault()
    setScreen(item)
  }
  return <div className="cinema hx-wrap">
    <Spotlight play={play} />
    <MusicVideos play={play} />
    <Series play={play} />
    <div className="film-page" id="course-films">
      <FilmShelf />
      <Link className="text-link" to="/courses/">Take the free filmmaking course <span aria-hidden="true">→</span></Link>
    </div>
    {screen && <PreviewDialog item={screen} close={()=>setScreen(undefined)} />}
  </div>
}
