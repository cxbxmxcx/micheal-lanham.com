// The Tool Desk: the current tools and prices for the Learn AI Filmmaking
// course, on one page so the lessons never go stale. Lessons 0.1, 0.3 and
// 11.4 send learners here. To update a price: edit this file, set `checked`
// (and its two labels), and add a line to CHANGELOG. Figures come from
// Runway's pricing page and Blackmagic Design's Studio page; "In the lessons"
// figures are the November 2026 prices the lessons name on screen.

export const TOOL_DESK = {
  path: '/courses/learn-ai-filmmaking/tool-desk/',
  coursePath: '/courses/learn-ai-filmmaking/',
  /** The day every "Now" figure on this page was last checked. */
  checked: '2026-12-04',
  checkedLabel: '4 December 2026',
  checkedShort: '4 Dec 2026',
}

/** What the course needs, from lesson 0.3 (Set up your AI studio). */
export const START = [
  'An AI assistant: Claude or ChatGPT. Both have a free plan, and the free plans work for the course.',
  'A Runway account. The free plan gives 125 credits, once — enough to try the tools, not enough for a film. Subscribe to Standard when you’re ready to shoot.',
  'DaVinci Resolve, free from Blackmagic Design. The free version edits and finishes up to Ultra HD at sixty frames a second — more than this course needs.',
  'The course cost sheet, from lesson 0.3’s files on the course page.',
]

export interface ToolDeskPlan {
  plan: string
  monthly: string
  /** Per month, billed yearly. */
  yearly: string
  credits: string
  note?: string
}

export const RUNWAY_PLANS: ToolDeskPlan[] = [
  { plan: 'Free', monthly: '$0', yearly: '—', credits: '125 credits, once', note: 'They don’t expire. A taster, not a film.' },
  { plan: 'Standard', monthly: '$15', yearly: '$12', credits: '625 a month', note: 'The course’s plan: $15 ÷ 625 = $0.024 a credit, billed monthly.' },
  { plan: 'Pro', monthly: '$35', yearly: '$28', credits: '2,250 a month' },
  { plan: 'Max', monthly: '$95', yearly: '$76', credits: '9,500 a month', note: 'Up to one month of unused credits rolls over.' },
]

export const PLAN_NOTES = [
  'Standard and Pro monthly credits don’t roll over — they reset at each billing date, so don’t subscribe until you’re ready to shoot, and plan to use them this month.',
  'The pricing page may show the yearly price first. Switch the toggle to Monthly before you compare.',
  'Bought top-up credits never expire (minimum 1,000; offered on Pro and up).',
]

export interface ToolDeskModel {
  model: string
  /** Credits per second of video made, as checked on TOOL_DESK.checked. */
  now: string
  /** The November 2026 rate the lessons name. */
  lessons: string
  use: string
  /** A short warning shown under the model's name, e.g. a price rise. */
  flag?: string
}

export const VIDEO_MODELS: ToolDeskModel[] = [
  { model: 'Gen-4.5', now: '12', lessons: '12', use: 'Module 1’s first film, Burnout’s budget pick and No Quarter’s takes.' },
  { model: 'Seedance 2.5', now: '20 at 480p · 30 at 720p · 68 at 1080p', lessons: '30 at 720p · 68 at 1080p', use: 'Runway’s default model. Big slow movement, multi-shot runs and dialogue in the shot.' },
  { model: 'Seedance 2.5 Flash', now: '13 at 480p · 20 at 720p', lessons: '20 at 720p', use: 'The cheaper tier: hands and body action shots.' },
  { model: 'Kling 4.0', now: '15.7 at 720p · 23.5 at 1080p', lessons: '12 at 720p', use: 'Quiet shots, car shots and spoken lines; the only model that takes a first frame and references at once.', flag: 'Price rose: 12 → 15.7 at 720p' },
  { model: 'Kling 4.0 Flash', now: '9.4 at 720p (no end frame)', lessons: 'Not in the lessons', use: '—' },
  { model: 'Kling 3.0 Pro', now: 'Not re-checked', lessons: '12 at 1080p', use: 'Lesson 6.1’s storm comparison.' },
  { model: 'Veo 3.1', now: 'Not re-checked', lessons: '20 at 720p; takes of 4, 6 or 8 s only', use: 'Lesson 6.1’s model comparison.' },
  { model: 'Gen-4 / Gen-4 Turbo', now: '12 / 5', lessons: '—', use: 'Image to video.' },
  { model: 'Aleph 2.0', now: '28 (140 credits per 5 s)', lessons: '28', use: 'Lesson 9.7’s content repair: change one named thing, keep the rest.' },
]

export const MODEL_NOTES = [
  'Lesson 1.2 paid 45 credits a second for Seedance 2.5. That was an earlier price, from 6 November 2026; by the later lessons it was 30 at 720p.',
  'Lesson 6.1’s rule still holds: check the model, the resolution and the sound — each one changes the price. And you pay for the seconds made, not the seconds kept.',
]

export const PICTURES = [
  'The course makes its stills — look books, character sheets, storyboards — with GPT Image on a ChatGPT plan, so they cost no Runway credits. (OpenAI has deprecated GPT Image 2 on Runway itself, with a sunset of 10 February 2027; the course never used it there.)',
  'The Traveler’s storyboard frames were made with Nano Banana Pro.',
]

export const SOUND = [
  'Sound effects: Runway’s sound effects model. The lessons say one credit a second, up to thirty seconds (not re-checked on 4 Dec).',
  'Voices: ElevenLabs Eleven v4, through Runway’s Audio tool — about one credit a line. Runway’s own Text to Speech is 1 credit per 50 characters.',
  'Music: Lyria 3 Clip, 4 credits a song (the lessons: 4 credits for about thirty seconds); Lyria 3 Pro, 8 credits a song.',
  'Rights warning from lesson 11.1: Eleven Music’s own terms leave film out of every plan below its top licence. Check the licence before you score a film with it.',
]

export const EDITING = [
  'DaVinci Resolve 21 is free, and the free version does everything in the course by hand: editing, sound, Fusion composites and the colour grade.',
  'DaVinci Resolve Studio 21 is $295, one-time (US list price, before tax). It’s optional. Studio-only: the scripting API an AI assistant connects through (Studio-only since 21.1), Super Scale, Magic Mask and Smart Reframe.',
  'Fusion composites cost no Runway credits at all.',
]

/** What a film costs, as the course states it. */
export const COSTS = [
  'Generation credits for your own 45–60 second film run from about $25–45 on the budget path (cheaper models at 12 credits a second, a simple voice-over, stills on a ChatGPT plan) to about $100–170 on the standard path (better models where the shot needs them, sound generated with the video, retakes and a reserve).',
  'The first film in an hour is far smaller: about 180–225 credits, roughly $4.30–5.40 on Standard. The course’s cost sheets add a 25% reserve for retakes.',
]

export interface ToolDeskSpend {
  what: string
  spend: string
}

/** Real spends the course states on screen. */
export const SPENDS: ToolDeskSpend[] = [
  { what: 'The first film in an hour (Module 1), music included', spend: '185 credits' },
  { what: 'Show and Tell, the clay-animation comedy (Module 6)', spend: '1,873 credits ≈ $45 — about three months of Standard credits' },
  { what: 'Burnout, the car chase — 52 takes (Module 6)', spend: '2,932 credits — more than four months of Standard credits' },
]

export interface ToolDeskEntry {
  date: string
  text: string
}

export const CHANGELOG: ToolDeskEntry[] = [
  { date: '4 Dec 2026', text: 'Page opened. Kling 4.0 at 720p rose from 12 to 15.7 credits a second since the lessons were recorded.' },
]

export const SOURCES = [
  { name: 'Runway’s pricing page', url: 'https://runway.com/pricing' },
  { name: 'Blackmagic Design’s DaVinci Resolve Studio page', url: 'https://www.blackmagicdesign.com/products/davinciresolve/studio' },
]
