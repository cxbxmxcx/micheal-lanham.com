import { Link } from 'react-router'
import { featurePath, highlights, posterUrl, previewTime } from '@/data/films'
import { PlayIcon } from '@/components/film/CourseLinks'

export default function FilmSpotlight() {
  return <section id="films" className="cinema-home section-space" aria-labelledby="home-films-title">
    <div className="container-x" data-reveal="up">
      <div className="cinema-heading">
        <div>
          <p className="hx-tag">Directed by Micheal Lanham</p>
          <h2 id="home-films-title">AI films &amp; <em>music videos.</em></h2>
        </div>
        <Link className="text-link" to="/films/">Explore all films <span aria-hidden="true">→</span></Link>
      </div>
      <div className="cinema-latest">
        {highlights.map(({show,number,clip}) =>
          <Link key={clip.id} to={featurePath(clip.id)}>
            <div className="cinema-still">
              <img loading="lazy" alt="" src={posterUrl(clip.id)} width="672" height="378" />
              <span><PlayIcon />{previewTime(clip)}</span>
            </div>
            <p>{show ? show.title+' · Ep. '+number : 'Music video'}</p>
            <h3>{clip.title} <span aria-hidden="true">↗</span></h3>
          </Link>
        )}
      </div>
    </div>
  </section>
}
