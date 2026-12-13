import { IDEAS, type Idea } from '@/data/ideas'
import { BOOKS } from '@/data/books'
import { DEMOS } from '@/data/demos'
import { SERVICES } from '@/data/services'
import { COURSES } from '@/data/courses'

type Resource = { path: string; title: string; detail: string; bookSlug?: string }
export interface Answer {
  text: string
  practice?: string
  links?: Resource[]
}

const books = BOOKS.map(book => ({ path: '/books/' + book.slug + '/', title: book.title, detail: book.audience, bookSlug: book.slug }))
const demos = DEMOS.map(demo => ({ path: '/demos/' + demo.slug + '/', title: demo.title, detail: demo.outcome, bookSlug: demo.bookSlug }))
const work = SERVICES.map(service => ({ path: '/work/' + service.slug + '/', title: service.title, detail: service.audience }))
const courses = COURSES.map(course => ({ path: '/courses/' + course.slug + '/', title: course.title, detail: course.tagline, bookSlug: course.bookSlug }))
const library: Resource[] = [...books, ...demos, ...work, ...courses]
const firstBook = books.find(item => item.path === '/books/ai-agents-in-action-second-edition/')!
const improving = books.find(item => item.path === '/books/self-improving-agents/')!
const lab = { title: 'Explore four ideas in 3D', path: '/#ideas', detail: 'Micheal’s work on learning agents.' }
const conceptLink = (idea: Idea) => ({ path: '/#' + idea.id, title: idea.title, detail: idea.summary })
const about = { title: 'About Micheal', path: '/#about', detail: 'Meet the author.' }
const contact = { title: 'Contact Micheal', path: '/#contact', detail: 'Get in touch.' }

export function pageResource(path: string) {
  return library.find(item => item.path === path || item.path === path + '/')
}

export function suggestions(path: string, idea?: Idea) {
  if (idea) return ['Explain this view', 'How do these ideas fit together?', 'Where can I learn more?', 'Which book should I start with?']
  if (pageResource(path)) return ['Who is this for?', 'What should I try next?', 'Show me the four ideas']
  if (path.startsWith('/demos')) return ['What can I play on my phone?', 'How do agents learn?', 'Show me the four ideas']
  if (path.startsWith('/courses')) return ['How does the film course work?', 'Which book goes with the course?', 'Show me the four ideas']
  if (path.startsWith('/work')) return ['Review or workshop?', 'How can I contact Micheal?', 'Show me the four ideas']
  return ['Which book should I start with?', 'Show me the four ideas', 'How can I work with Micheal?']
}

// Search only published site descriptions. Downweight terms that occur in
// many entries so a specific topic beats broad words like “agent”.
const words = (text: string) => new Set(text.toLowerCase().match(/[a-z0-9]+/g)?.filter(word =>
  word.length > 2 && !/^(how|can|you|the|and|for|why|what|which|who|about|are|with|where|that|from|should|this|would|have|tell|your|want|use|help|does|show|more|find|get|book|books|start|learn)$/.test(word)
).map(word => word.replace(/s$/, '')))

const index = library.map(resource => ({ resource, title: words(resource.title), all: words(resource.title + ' ' + resource.detail) }))
function search(query: string, section = '/') {
  const matches = [...words(query)].map(word => ({ word, weight: Math.log((index.length + 1) / (1 + index.filter(row => row.all.has(word)).length)) }))
  return index.filter(row => row.resource.path.startsWith(section)).map(row => ({ resource: row.resource, score: matches.reduce((score, { word, weight }) =>
    score + (row.title.has(word) ? 3 : row.all.has(word) ? 1 : 0) * weight, 0) }))
    .filter(match => match.score >= 3).sort((a, b) => b.score - a.score).slice(0, 3).map(match => match.resource)
}

export function answerQuestion(question: string, path: string, idea?: Idea, step = 0): Answer {
  const q = question.toLowerCase().trim()
  const current = pageResource(path)
  if (/\b(live|real agent|real ai|privacy|what can you do|how do you work)\b/.test(q)) {
    return { text: 'I use the page you’re on and the view you’ve selected to find written explanations and related resources. This guide runs in your browser. It has no access to your private accounts.', links: [lab, about] }
  }
  if (idea && /\b(explain this|this view|this diagram|what am i seeing|what changed)\b/.test(q)) {
    return { text: idea.views[step].caption, practice: idea.practice, links: [{ ...idea.resource, detail: idea.summary }] }
  }
  if (/\b(fit together|connect these ideas|relate to each other)\b/.test(q)) {
    return {
      text: 'Instinctual learning explains where an agent’s starting skills come from. Its harness puts those skills to work. Metacognition helps the agent decide when to change course. Directed Intelligent Evolution takes that question up a level. Can we design and test a better harness for the next generation?',
      links: IDEAS.map(conceptLink),
    }
  }
  if (idea && /\b(try this|try it|learn more|next|experiment)\b/.test(q)) {
    const resource = pageResource(idea.resource.path)!
    return { text: resource.title + ' — ' + resource.detail, links: [resource, lab] }
  }
  const topic = IDEAS.find(i => q.includes(i.title.toLowerCase())) ??
    (/metacogni|think harder|reasoning effort/.test(q) ? IDEAS[2]
      : /directed.*evolution|evolv.*agent/.test(q) ? IDEAS[3]
      : /instinctual learning/.test(q) ? IDEAS[0]
      : /\bharness(es)?\b/.test(q) ? IDEAS[1] : undefined)
  if (topic) return { text: topic.summary, links: [conceptLink(topic), { ...topic.resource, detail: topic.summary }] }
  if (/\b(what (is|are) (an? )?(ai )?agents?|how do agents work)\b/.test(q)) {
    return { text: 'An AI agent works toward a goal by choosing actions, using tools and checking results. Explore the harness to see how these parts fit together.', links: [conceptLink(IDEAS[1]), firstBook] }
  }
  if (/\b(phone|mobile|tablet|iphone|android)\b/.test(q) && /\b(play|games?|demos?|works?|try)\b/.test(q)) {
    return { text: 'These games run on a phone, tablet or desktop. Open a game on its own page for the most space.', links: demos.filter((_, i) => DEMOS[i].kind === 'Browser') }
  }
  if (current?.bookSlug && /\b(next|companion|goes with|related|for this|based on)\b/.test(q)) {
    const links = library.filter(item => item !== current && item.bookSlug === current.bookSlug)
    if (links.length) return { text: links[0].title + ' — ' + links[0].detail, links }
  }
  if (/\bbooks?\b/.test(q) && /\b(film|filmmaking|course)\b/.test(q)) {
    return { text: 'Learn AI Filmmaking pairs the book with a free course. Follow the lessons to make your own short film.', links: [...books.filter(book => book.bookSlug === courses[0].bookSlug), courses[0]] }
  }
  if (/\bbooks?\b/.test(q)) {
    const matches = search(q, '/books/')
    if (matches.length) return { text: matches[0].title + ' — ' + matches[0].detail, links: matches }
  }
  if (/\b(hire|contact|email|talk|work with|consult|review|training|workshop|workshops|team)\b/.test(q)) {
    return { text: 'For help with an existing system, start with an architecture review. For hands-on practice with your team, explore a workshop.', links: [...work, contact] }
  }
  if (/\b(about micheal|who is micheal|author|who are you)\b/.test(q)) {
    return { text: 'Micheal is a Calgary-based author and software practitioner who builds and teaches AI agent systems.', links: [about, lab] }
  }
  if (/\b(film|filmmaking|video|course|courses|movie)\b/.test(q)) return { text: 'Follow the free Learn AI Filmmaking lessons to make a short film, from your first idea to the premiere. The course page links to released lessons and files.', links: courses }
  if (/\b(path|multi[- ]?agent|roadmap|curriculum)\b/.test(q)) {
    return { text: 'Start with tools and orchestration in AI Agents in Action. Try evaluating a change in The Selection Engine, then explore memory and adaptation in Self-Improving Agents.', links: [firstBook, demos[0], improving] }
  }
  if (/\b(memory|instinct|mistakes|feedback|self[- ]improving|learns?|improve)\b/.test(q) && /agent|memory|instinct|mistake|feedback|improv/.test(q)) {
    return { text: 'Explore how prior training and new experience shape an agent. In The Instinct Engine, you decide when an agent should trust a remembered answer.', links: [lab, demos[1], improving] }
  }
  if (current && /\b(this|it|for whom|who|next|related)\b/.test(q)) {
    const related = search(current.title + ' ' + current.detail).filter(item => item !== current)
    return { text: current.title + ' — ' + current.detail, links: [...related, lab] }
  }
  if (/\b(demos?|games?|play|show me the four ideas|agent lab|ideas)\b/.test(q)) return { text: 'Explore four ideas in 3D, or try a game to test your own decisions.', links: [lab, ...demos.slice(0, 2)] }
  if (/\b(beginner|first agent|start|starting|recommend|new to|books?)\b/.test(q)) {
    return { text: 'For a first agent in Python, start with AI Agents in Action, Second Edition. If you already have an agent and want to test whether changes help, read Self-Improving Agents next.', links: [firstBook, improving] }
  }
  const links = search(q)
  return links.length ? { text: links[0].title + ' — ' + links[0].detail, links }
    : { text: 'I couldn’t match that to this site. Try asking about one of the four ideas, a book, a course or a workshop.', links: [lab, contact] }
}
