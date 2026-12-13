import { useState, useSyncExternalStore } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { BOOKS, TOPICS, TOPIC_PHRASES, PUBLISHED_BOOKS, type Book } from '@/data/books'
import { newestFirst } from '@/lib/shelf'
import BookPreview from '@/components/BookPreview'
import { BookStage, Pager } from '@/components/helix/CollectionHero'
import { listPriority } from '@/lib/images'

const subscribe = () => () => {}
// Published and early-access books lead; titles still in development follow in a compact strip.
const LIBRARY = newestFirst(BOOKS.filter(book => book.status !== 'In development'))
const COMING = BOOKS.filter(book => book.status === 'In development')
const EARLY = LIBRARY.filter(book => book.status === 'Early access')

function FeaturedBooks({ books }: { books: Book[] }) {
  const { search } = useLocation()
  const [index, select] = useState(0)
  const book = books[index]
  if (!book) return null
  const count = books.length
  return <section className="catalog-hero book-feature" aria-label="Featured books">
    <div className="catalog-copy">
      <p className="hx-tag">{PUBLISHED_BOOKS.length} published books{EARLY.length > 0 && ' · ' + EARLY.length + ' in early access'}</p>
      <h1>Find your next <em>book.</em></h1>
      <div className="catalog-row">
        <Pager name="book" index={index} total={count} select={select} />
        <p>{book.publisher} · {book.year ?? book.status}</p>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <p className="featured-book-title">{book.title}</p>
        <p className="catalog-lede">{book.subtitle}</p>
      </div>
      <div className="hx-actions">
        <Link className="hx-primary" to={'/books/' + book.slug + '/'}>View book <span aria-hidden="true">→</span></Link>
        <Link to={{ search, hash: '#titles' }}>Browse by topic <span aria-hidden="true">↓</span></Link>
      </div>
    </div>
    <BookStage key={book.slug} book={book}
      previous={count > 2 ? books[(index + count - 1) % count] : undefined}
      next={count > 2 ? books[(index + 1) % count] : undefined} />
  </section>
}

export default function BookLibrary() {
  const [params, setParams] = useSearchParams()
  // Static hosting serves the same HTML for every query string. Match that
  // HTML for hydration, then apply the shared link's filter in the browser.
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false)
  const topic = hydrated ? TOPICS.find(value => value === params.get('topic')) ?? 'All topics' : 'All topics'
  const matches = (book: (typeof BOOKS)[number]) => topic === 'All topics' || book.topic === topic
  const books = LIBRARY.filter(matches)
  const coming = COMING.filter(matches)
  return <div className="hx-wrap pb-20">
    <FeaturedBooks key={topic} books={books} />
    <div id="titles" className="catalog-heading"><h2 className="hx-tag">Browse by topic</h2></div>
    <div className="filter-row mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter books by topic">
      {TOPICS.map(value => <button key={value} className="filter-chip" aria-pressed={value === topic} onClick={() => setParams(value === 'All topics' ? {} : { topic: value }, { preventScrollReset: true })}>{value}</button>)}
    </div>
    <p role="status" className="mb-6 text-sm text-muted">{books.length} {books.length === 1 ? 'book' : 'books'}{topic === 'All topics' ? ' across all topics' : ` in ${TOPIC_PHRASES[topic]}`}</p>
    <div className="library-grid grid gap-6 md:grid-cols-2 lg:grid-cols-3">{books.map((book, index) => <BookPreview key={book.slug} book={book} heading="h2" priority={listPriority(index)} />)}</div>
    {coming.length > 0 && <section className="coming-next" aria-labelledby="coming-next-title">
      <h2 id="coming-next-title" className="kicker">Coming next</h2>
      <ul>{coming.map(book => <li key={book.slug}><Link to={`/books/${book.slug}/`}>
        <span className="coming-meta">{book.publisher} · In development</span>
        <strong>{book.title}</strong>
        <span className="coming-sub">{book.subtitle}</span>
      </Link></li>)}</ul>
    </section>}
    <p className="mt-10 max-w-3xl text-sm leading-relaxed text-muted">Early access means chapters are available through the Manning Early Access Program (MEAP) while a book is being written. Other development titles do not yet have a public release date. Earlier books remain useful references; their tooling reflects the edition’s publication date.</p>
  </div>
}
