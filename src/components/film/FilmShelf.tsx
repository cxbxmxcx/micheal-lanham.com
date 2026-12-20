import { useRef } from 'react'
import { Link } from 'react-router'
import { chapterLink, chapterTime, coursePath, films, moduleId, orientation } from '@/data/filmmaking'
import { loadingProps, responsiveImage } from '@/lib/images'
import { PlayIcon } from './CourseLinks'

export default function FilmShelf() {
  const shelf = useRef<HTMLUListElement>(null)
  function move(direction: number) {
    const row = shelf.current!
    const [a,b] = row.children
    const step = b.getBoundingClientRect().left - a.getBoundingClientRect().left
    const end = row.scrollWidth - row.clientWidth
    const next = direction > 0 && row.scrollLeft >= end - 2 ? 0
      : direction < 0 && row.scrollLeft <= 2 ? end : row.scrollLeft + step * direction
    row.scrollTo({ left: next, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  return <section className="film-shelf" id="films" aria-labelledby="films-title">
    <div className="reel-head">
      <div>
        <p className="hx-tag">Behind the scenes</p>
        <h2 id="films-title">What each film teaches you</h2>
      </div>
      <div className="catalog-pager film-interactive">
        <button type="button" aria-label="Previous film" onClick={()=>move(-1)}>←</button>
        <button type="button" aria-label="Next film" onClick={()=>move(1)}>→</button>
      </div>
    </div>
    <p className="reel-intro">{orientation ? 'Choose a film to jump to its chapter in lesson 0.2 on YouTube, or open the module to try the technique yourself.' : 'Open a module to see where each technique fits into your film.'}</p>
    <ul ref={shelf} className="film-showcase" aria-label="Seven course films" tabIndex={0}>
      {films.map(film=>{
        const chapter = chapterLink(film.seconds)
        const time = chapterTime(film.seconds)
        const still = <img alt={film.alt} {...responsiveImage(film.image,'(max-width: 600px) 82vw, (max-width: 980px) 43vw, 410px')} {...loadingProps('lazy')} />
        return <li key={film.title}>
          {chapter ? <a className="film-frame" href={chapter} aria-label={'Watch '+film.title+' in lesson 0.2 at '+time+' on YouTube'}>
            {still}<span><PlayIcon />{time}</span>
          </a> : still}
          <p className="film-label">{film.label}</p>
          <h3>{film.title}</h3>
          <p>{film.description}</p>
          <Link className="text-link" to={coursePath+'#'+moduleId(film.module)}>Module {film.module.code.slice(1)} · {film.craft} <span aria-hidden="true">→</span></Link>
        </li>
      })}
    </ul>
  </section>
}
