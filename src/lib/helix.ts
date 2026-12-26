import { IDEAS, type Idea } from '@/data/ideas'
import { BOOKS, PUBLISHED_BOOKS } from '@/data/books'
import { DEMOS } from '@/data/demos'
import { SERVICES } from '@/data/services'
import { COURSES } from '@/data/courses'
import { musicVideos, series, upcomingMusic } from '@/data/films'
import { EMAIL } from '@/data/contact'
import { TOOL_DESK } from '@/data/tool-desk'
import { type Intent } from '@/data/guideTopics'
import { memory, predict, type Prediction } from './guide/brain'
import { filmAnswer, lessonAnswer } from './guide/lessons'
import { terms } from './guide/rank'

type Resource = { path: string; title: string; detail: string; bookSlug?: string }
type Destination = Pick<Resource, 'path' | 'title'>
type Reply = { text: string; links: Destination[]; practice?: string; lesson?: string; options?: Intent[] }
export type Answer = Reply & { route: Prediction; reason: string; question: string }
const books: Resource[] = BOOKS.map(book => ({ path: '/books/' + book.slug + '/', title: book.title, detail: book.audience, bookSlug: book.slug }))
const demos: Resource[] = DEMOS.map(demo => ({ path: '/demos/' + demo.slug + '/', title: demo.title, detail: demo.outcome, bookSlug: demo.bookSlug }))
const work: Resource[] = SERVICES.map(service => ({ path: '/work/' + service.slug + '/', title: service.title, detail: service.audience }))
const [course, agentsCourse] = COURSES.map(item => ({ path: '/courses/' + item.slug + '/', title: item.title, detail: item.tagline, bookSlug: item.bookSlug }))
const library: Resource[] = [...books, ...demos, ...work, course, agentsCourse]
const book = (slug: string) => books.find(b => b.bookSlug === slug)!
const catalogue = { title: 'Browse the books', path: '/books/' }
const newest = PUBLISHED_BOOKS.reduce((a,b) => Number(b.year) > Number(a.year) ? b : a)
const first = book('ai-agents-in-action-second-edition')
const improving = book('self-improving-agents')
const lab = { title: 'Explore four ideas in 3D', path: '/#ideas' }
const research = { title: 'Research & ideas', path: '/research/' }
const concept = (idea: Idea) => ({ path: '/#' + idea.id, title: idea.title })
const about = { title: 'About Micheal', path: '/#about' }
const contact = { title: 'Contact Micheal', path: '/#contact' }
const reasons = {
  course: 'I checked the course schedule and the links available when this site was built.',
  page: 'I used the description and related work listed for the page you’re reading.',
  idea: 'I used the selected 3D view and its accompanying teaching note.',
  memory: 'I used your correction for this question. The model itself hasn’t changed.',
  catalog: 'I matched the subject to a title or description in the catalogue.',
}

export function pageResource(path: string) {
  return library.find(item => item.path === path || item.path === path + '/')
}

export function suggestions(path: string, idea?: Idea) {
  if (path.startsWith('/films')) return ['Which music videos can I watch?', 'Which series can I preview?', 'What’s in production?', 'How do I make my own short film?']
  if (idea) return ['Explain this view', 'How do these ideas fit together?', 'Where can I learn more?', 'Which book should I start with?']
  if (path.startsWith(agentsCourse.path)) return ['Which lessons are live?', 'Where can I download the files?', 'Which book goes with the course?', 'How do agents learn?']
  if (path.startsWith('/courses')) return ['Which lessons are live?', 'Where can I download the files?', 'Which film teaches sound?', 'Which book goes with the course?']
  if (pageResource(path)) return ['Who is this for?', 'What should I try next?', 'Show me the four ideas']
  if (path.startsWith('/demos')) return ['What can I play on my phone?', 'How do agents learn?', 'Show me the four ideas']
  if (path.startsWith('/work')) return ['Review or workshop?', 'How can I contact Micheal?', 'Show me the four ideas']
  return ['I know Python. Where do I begin?', 'How can I tell if my agent is getting better?', 'Which lessons are live?', 'How can I work with Micheal?']
}

// Resource retrieval also handles rare names that have few examples in the model.
function search(q: string, section = '/') {
  const words = new Set(terms(q).filter(w => !['book','learn','tell','start','demo','agent','what','first','read','help','get','more','show'].includes(w)))
  return library.filter(r => r.path.startsWith(section)).map(r => {
    const title = terms(r.title)
    const detail = terms(r.detail)
    const score = [...words].reduce((sum,w) => sum + (title.includes(w) ? 3 : detail.includes(w) ? 1 : 0), 0)
    return { r, score }
  }).filter(item => item.score >= 3).sort((a,b) => b.score-a.score).map(row=>row.r).slice(0,3)
}

function respond(route: Prediction, current?: Resource, number?: string): Reply {
  const i = ['instinct','harness','monitor','evolve'].indexOf(route.intent)
  if (i >= 0) {
    const topic = IDEAS[i]
    return { text:topic.summary, links:[concept(topic), {title:'Try the experiment', path:'/research/#'+topic.id}, topic.resource] }
  }
  switch (route.intent) {
    case 'start': return {text:'Build your first Python agent with AI Agents in Action. Give it one tool and check when it decides to use it.',links:[first,improving]}
    case 'library': return {text:'Micheal has published '+PUBLISHED_BOOKS.length+' books. Filter the catalogue by topic or publisher, or start with one of the agent books.',links:[catalogue,first,improving]}
    case 'newestBook': return {text:'The latest published book is '+newest.title+' ('+newest.year+'). Self-Improving Agents is available in early access.',links:[book(newest.slug),improving,catalogue]}
    case 'pythonGame': return {text:'Start with a small game in Python. In this book, you’ll use ChatGPT to help build and refine it.',links:[book('python-game-development-chatgpt'),{title:'Game development books',path:'/books/?topic=Games%20%26%20AR'}]}
    case 'evaluate': return {text:'Save a few tasks your agent gets wrong and some it already gets right. Try the change on a fresh set of tasks. Which errors went away, and did any new ones appear?',links:[improving,demos[0],{title:'See how this guide is tested',path:'/research/#evidence'}]}
    case 'agent': return {text:'An AI agent works toward a goal by choosing actions, using tools and checking the result. The harness determines which tools it can use and what it sees next.',links:[concept(IDEAS[1]),first,agentsCourse]}
    case 'path': return {text:'Build a first agent in Python, then try measuring a change in The Selection Engine. Use Self-Improving Agents to explore memory and adaptation.',links:[first,demos[0],improving]}
    case 'ideas': return {text:'Where did a skill come from? What makes it usable? When should an agent reconsider it? How do we tell if a change helped? Try the four models to follow each question.',links:[lab,research]}
    case 'research': return {text:'The guide can remember a different choice for the same question until you reload. To improve it for everyone, we test new examples against a separate set of questions. You can run that experiment here.',links:[research,{title:'Inspect the evaluation',path:'/research/#evidence'}]}
    case 'games': return {text:'Try a game to test a decision yourself. The Selection Engine shows how the way we measure progress changes what we get.',links:[{title:'All six demos',path:'/demos/'},...demos.slice(0,2)]}
    case 'mobile': return {text:'These games run on a phone, tablet or desktop. Open a game on its own page for the most room.',links:demos.filter((_,j)=>DEMOS[j].kind==='Browser')}
    case 'movie': return {text:'Follow the free Learn AI Filmmaking lessons to make a short film, from your first idea to the premiere. The course page links to released lessons and files.',links:[course,{title:'Shot design lessons',path:course.path+'#shot-design'}]}
    case 'filmBook': return {text:'The free course accompanies Learn AI Filmmaking. The book is in development with BPB.',links:[book(course.bookSlug),course]}
    case 'latest': case 'files': return lessonAnswer(route.intent,number,current?.path)
    case 'filmCost': return {text:'The lessons are free. Your cost depends on the tools and how many shots you generate. The Tool Desk lists dated price checks and a short film budget.',links:[{title:'Tool Desk',path:TOOL_DESK.path},course]}
    case 'hiring': return {text:'For help with an existing system, start with an architecture review. For hands-on practice with your team, explore a workshop. Fees depend on scope.',links:[...work,contact]}
    case 'review': case 'workshop': {
      const index = route.intent === 'review' ? 0 : 1
      return {text:SERVICES[index].format+' '+SERVICES[index].schedule,links:[work[index],contact]}
    }
    case 'contact': return {text:'Email Micheal at '+EMAIL+' with the question you’re working on. For a review, include the current stage of the project and a target date.',links:[contact,...work]}
    case 'bio': return {text:'Micheal Lanham is a Calgary-based author and software developer. He started using neural networks in games around 2000. Today he teaches developers and teams how to build AI agents and test whether they improve.',links:[about,catalogue,research]}
    case 'code': {
      const sources = BOOKS.filter(item => item.code)
      const specific = sources.find(item => item.slug === current?.bookSlug)
      const repository = (item:typeof BOOKS[number]) => ({title:item.title+' on GitHub', path:item.code!})
      if (specific) return { text:'The companion repository contains the code for '+specific.title+'.', links:[repository(specific),book(specific.slug)] }
      const missing = current?.bookSlug ? 'This site has no code link for '+current.title+'. ' : ''
      return {text:missing+'These books have companion repositories on GitHub.',links:sources.map(repository)}
    }
    case 'privacy': return {text:'A small language model in your browser matches questions to topics. The guide looks up the linked material. Your questions stay on this device. Refreshing the page clears your choices.',links:[research,about]}
    case 'clarify': return {text:'I found two close matches. Which one did you mean?',links:[],options:route.matches.slice(0,2).map(m=>m.intent)}
    default: return {text:'I couldn’t match that to this site. Try a book, a lesson number or one of the four ideas.',links:[lab,contact]}
  }
}

type Context = { path: string; choices?: typeof memory; idea?: Idea; step?: number; prior?: Answer }
export async function answerQuestion(question: string, {path, idea, step = 0, prior, choices = memory}: Context): Promise<Answer> {
  const q = question.trim().toLowerCase()
  const current = pageResource(path)
  const tool = (reply: Reply, reason: string, intent: Intent = 'ideas'): Answer =>
    ({...reply,question,reason,route:{method:'tool',matches:[],intent}})
  const lookup = (intent: Intent, reason: string, resource = current) => tool(respond({ method:'tool',matches:[],intent },resource),reason,intent)
  if (/^(?:what(?: is|’s|'s) |define |explain )?(?:ai|artificial intelligence)[?!.]*$/.test(q)) {
    return tool({text:'Artificial intelligence lets computers do things like recognize patterns, make predictions and choose actions. In The Perceptron Game, adjust the weights of one neuron to fit three training examples.',links:[pageResource('/demos/perceptron/')!,catalogue]},reasons.catalog,'games')
  }
  if (/^(?:who are you|what do you do|who built this (?:site|website))[?.!]*$/.test(q)) {
    return lookup('bio','I used the author biography on this site.')
  }
  if (idea && /explain this|this view|this diagram|what am i seeing|what changed/.test(q)) {
    return tool({ text:idea.views[step].caption, practice:idea.practice, links:[idea.resource] }, reasons.idea)
  }
  if (/fit together|connect these ideas|relate to each other/.test(q)) {
    return tool({text:'Instinctual learning explains where starting skills come from. The harness puts those skills to work. Metacognition helps an agent decide when to change course. Directed Intelligent Evolution asks whether we can design and test a better harness for the next generation.',links:IDEAS.map(concept)},'I connected the four teaching notes in the order of the models.')
  }
  if (idea && /try this|try it|learn more|what next|experiment/.test(q)) {
    const resource = pageResource(idea.resource.path)!
    return tool({text:resource.detail,links:[resource,{title:'Try the experiment',path:'/research/#'+idea.id}]},reasons.idea)
  }
  const code = q.match(/(?:^|\s)(\d{1,2}\.\d{1,2})\b/)?.[1]
  const download = /\b(file|files|download|downloads|assets|captions|templates|materials)\b/.test(q)
  const follow = prior?.lesson && (download || /\b(watch|play|that one|the video|its link)\b/.test(q)) && !/\b(newest|latest|today)\b/.test(q)
  if ((code && (/lesson|watch|module|video|class|course/.test(q) || download || path.startsWith('/courses') || !!prior?.lesson)) || follow) {
    const kind = download ? 'files' : 'latest'
    return tool(lessonAnswer(kind, code ?? prior?.lesson, path),reasons.course,kind)
  }
  if (path.startsWith('/courses') && !path.startsWith(agentsCourse.path) && !download && !/\b(cost|price|book|latest|tools?)\b/.test(q)) {
    const film = filmAnswer(q)
    if (film) return tool(film, 'I matched the film or technique to its chapter in lesson 0.2 and the course syllabus.', 'movie')
  }
  const musicQuery = /\bmusic videos?\b/.test(q)
  if (path.startsWith('/films') || musicQuery || /\b(short films|film previews|ai films|alice chase|treasure island hijinx)\b/.test(q)) {
    const reason = 'I checked the film and music video descriptions and previews.'
    const musicLink = (video: {title: string; id: string}) => ({title:video.title, path:'/films/#'+video.id})
    const inProduction = 'Micheal’s next music video, '+upcomingMusic.title+', is in production.'
    const names = q.split(/[^a-z]+/)
    const video = musicVideos.find(clip=>names.includes(clip.id))
    if (video) return tool({text:[video.intro,video.note].filter(Boolean).join(' '),links:[musicLink(video)]},reason,'movie')
    if (names.includes(upcomingMusic.id)) return tool({text:inProduction,links:[musicLink(upcomingMusic)]},reason,'movie')
    if (musicQuery || /\b(music|soundtracks?)\b/.test(q)) {
      return tool({
        text:'Play Running and Riding, or see the illustrated storyboard for Rolling. '+inProduction,
        links:[...musicVideos,upcomingMusic].map(musicLink),
      },reason,'movie')
    }
    const clean = (s: string) => s.toLowerCase().replace(/[’']/g,'')
    const query = clean(q)
    const show = series.find(s=>query.includes(clean(s.title)) || s.episodes.some(clip=>query.includes(clean(clip.title))))
    if (show) {
      const episode = show.episodes.find(clip=>query.includes(clean(clip.title)))
      return tool({text:episode?.intro ?? show.intro,links:[{title:show.title,path:'/films/#'+show.slug}]},reason,'movie')
    }
    if (/in production|in the works|working on/.test(q)) {
      const projects = series.filter(s=>s.inProduction)
      return tool({
        text:[inProduction,...projects.map(s=>'Micheal is working on “'+s.inProduction+'” for '+s.title+'. '+s.intro)].join(' '),
        links:[musicLink(upcomingMusic),...projects.map(s=>({title:s.title,path:'/films/#'+s.slug}))],
      },reason,'movie')
    }
    if (/make my own|learn filmmaking/.test(q)) return lookup('movie',reason)
    if (/series|episodes?|previews?|short films|ai films/.test(q)) {
      return tool({text:'Watch captioned previews from three series. Don’t Tell the Dog is in production.',links:series.filter(s=>s.episodes.length).map(s=>({title:s.title,path:'/films/#'+s.slug}))},reason,'movie')
    }
  }
  const relatedTo = current ?? (prior && pageResource(prior.links[0]?.path ?? ''))
  const exact = [...library].sort((a,b)=>b.title.length-a.title.length).find(item=>q.includes(item.title.toLowerCase()))
  if (/\b(github|code|repo|repository)\b/.test(q) && (exact || /\b(github|source code|companion code|repo|repository)\b/.test(q) && relatedTo?.bookSlug)) {
    const requested = exact?.bookSlug === 'ai-agents-in-action' && !/first edition|1st edition/.test(q) ? first : exact
    return lookup('code','I checked the companion links listed with the book.',requested ?? relatedTo)
  }
  if (relatedTo && /who is this for|for whom|^what should i try next|what next|^what about (this|it)|companion|goes with|related (book|game)/.test(q)) {
    const links = library.filter(item=> item!==relatedTo && item.bookSlug && item.bookSlug===relatedTo.bookSlug)
    const audience = /who|whom/.test(q)
    return tool({ text:audience || !links.length ? relatedTo.detail : links[0].detail, links:links.length ? links : [relatedTo,lab] },reasons.page)
  }
  if (exact && !/\b(code|github|files|download|lesson|lessons|live|price|cost)\b/.test(q) && !choices.get(q)) {
    return tool({text:exact.detail,links:[exact]},reasons.catalog)
  }
  const route = await predict(q,choices)
  if (route.method !== 'memory') {
    const byTitle = search(q, /\bbooks?\b/.test(q) ? '/books/' : '/')
    if (byTitle.length && (route.intent === 'unknown' || route.intent === 'clarify' || /\bbooks?\b/.test(q) && !/python|start|first|film|course|agent|wrote|author|latest|newest/.test(q))) {
      return tool({text:byTitle[0].title+' — '+byTitle[0].detail,links:byTitle},reasons.catalog)
    }
  }
  const answer = respond(route,current)
  const reason = route.method === 'memory' ? reasons.memory
    : ['latest','files'].includes(route.intent) ? reasons.course
    : route.intent === 'clarify' ? 'The two closest topics were too close to choose reliably.'
    : route.intent === 'unknown' ? 'The wording didn’t support a reliable answer from this catalogue.'
    : 'I compared your question with examples for each topic, then looked up the corresponding site material.'
  return {...answer,question,route,reason}
}
