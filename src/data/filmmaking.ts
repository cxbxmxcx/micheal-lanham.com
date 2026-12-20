import { COURSES, isReleased, lessonLinks, type CourseModule } from './courses'

export const filmCourse = COURSES[0]
export const coursePath = '/courses/' + filmCourse.slug + '/'
export const moduleId = (module: CourseModule) => module.code === 'M3' ? 'shot-design' : 'module-' + module.code.slice(1)
export const lessonPath = (code: string) => coursePath + '#lesson-' + code

// Reuse the same build-time check as the guide, even for a shared lesson link.
export const filmLessons = filmCourse.modules.flatMap(module => module.lessons.map(lesson => ({
  ...lesson, module, links: isReleased(lesson) ? lessonLinks(lesson) : {},
})))
export type FilmLesson = typeof filmLessons[number]
export const playable = filmLessons.filter(lesson => lesson.links.youtube)
export const latest = playable.at(-1)
export const upcoming = filmLessons.find(lesson => !isReleased(lesson))
export const orientation = playable.find(lesson => lesson.code === '0.2')

// Chapter offsets from the English captions for lesson 0.2, rounded down.
// https://github.com/cxbxmxcx/learn-ai-filmmaking-course/tree/main/lessons/m00-02-what-each-film-will-teach-you
export const films = [
  {
    title: 'No Quarter', image: '/courses/film-no-quarter.jpg', label: 'Key art', alt: 'Key art for No Quarter: sailors leap from a burning ship into a rough sea at dusk while a pirate ship under a skull flag fires its cannons through the smoke.',
    seconds: 46, module: filmCourse.modules[1], craft: 'Three shots', description: 'Cut three shots at sea to music. How long do you need to hold the shot of the sail?',
  },
  {
    title: 'Liability', image: '/courses/film-liability.jpg', label: 'Key art', alt: 'Key art for Liability: a weathered android watches astronauts run from a towering dust storm toward a tracked vehicle at a drilling rig, under a ringed planet.',
    seconds: 105, module: filmCourse.modules[2], craft: 'Story', description: 'Your narrator is an android with no expression. What can you put in the script to tell us how it feels?',
  },
  {
    title: 'Show and Tell', image: '/courses/film-show-and-tell.jpg', label: 'Key art', alt: 'Key art for Show and Tell: in a clay-animation classroom, a grinning green dinosaur bites a globe on the teacher’s desk while delighted children cheer and the teacher flails against the blackboard.',
    seconds: 154, module: filmCourse.modules[3], craft: 'Shot design', description: 'Keep the same clay dinosaur recognizable as it grows. Start with a character sheet.',
  },
  {
    title: 'Burnout', image: '/courses/film-burnout.jpg', label: 'Key art', alt: 'Key art for Burnout: a battered orange hatchback leaps a broken parking-garage barrier in the rain, above a skidding motorcycle and police cars, against a neon city skyline.',
    seconds: 197, module: filmCourse.modules[5], craft: 'Storyboards', description: 'Plan a car chase on paper. Check that the jump makes sense before you spend credits generating it.',
  },
  {
    title: 'Point Last Seen', image: '/courses/film-point-last-seen.jpg', label: 'Key art', alt: 'Key art for Point Last Seen: a long line of searchers in red jackets sweeps a dark rain-soaked birch forest with headlamps while a helicopter searchlight cuts through the trees.',
    seconds: 244, module: filmCourse.modules[8], craft: 'Sound', description: 'The search party can hear something in the forest. How long can you keep it off screen?',
  },
  {
    title: 'Seventh in Line', image: '/courses/film-seventh-in-line.jpg', label: 'Key art', alt: 'Key art for Seventh in Line: a laughing princess in a crooked crown flings her arms wide on a castle wall as a torrent of bees routs an army of besieging knights below.',
    seconds: 301, module: filmCourse.modules[9], craft: 'Effects', description: 'Build a swarm of bees twice. Generate the shot with a prompt, then composite it in Fusion.',
  },
  {
    title: 'The Traveler', image: '/courses/film-the-traveler.jpg', label: 'From the film', alt: 'A frame from The Traveler: a man with a leather satchel splashes through a jungle river, a tyrannosaur closing behind him through the ferns.',
    seconds: 352, module: filmCourse.modules[11], craft: 'Final cut', description: 'Compare the original short with the remake. Which changes came from the tools, and which came from a choice you made?',
  },
]
export const traveler = films[6]
export function moduleArt(module: CourseModule) {
  const subjects: Record<string,number> = { M0:6, M4:0, M6:3, M7:3, M10:0 }
  return films.find(film => film.module === module) ?? films[subjects[module.code]] ?? traveler
}

export function chapterTime(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}

export function chapterLink(seconds: number) {
  if (!orientation?.links.youtube) return
  const url = new URL(orientation.links.youtube)
  url.searchParams.set('t', seconds + 's')
  return url.href
}
