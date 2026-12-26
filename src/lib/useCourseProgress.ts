import { useSyncExternalStore } from 'react'
import type { CourseView } from '@/data/courseView'

type Progress = { completed: string[]; temporary: boolean }
const empty: Progress = { completed: [], temporary: false }

// Each course keeps its own list on this device, under its own key.
function createStore({ course, playable }: CourseView) {
  const key = course.slug + ':completed:v1'
  const listeners = new Set<() => void>()
  let current: Progress | undefined

  function read(): Progress {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
      const valid = Array.isArray(data) ? data.filter(code => playable.some(lesson => lesson.code === code)) : []
      return { completed: [...new Set<string>(valid)], temporary: false }
    } catch {
      return { ...empty, temporary: true }
    }
  }

  function update(next: Progress) {
    current = next
    for (const listen of listeners) listen()
  }

  function sync(event: StorageEvent) {
    if (event.key === key || event.key === null) update(read())
  }

  return {
    snapshot: () => current ??= read(),
    subscribe(listener: () => void) {
      if (!listeners.size) window.addEventListener('storage', sync)
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
        if (!listeners.size) window.removeEventListener('storage', sync)
      }
    },
    // Watching a video or opening a link never records completion.
    save(completed: string[]) {
      try {
        if (completed.length) localStorage.setItem(key, JSON.stringify(completed))
        else localStorage.removeItem(key)
        update({ completed, temporary: false })
      } catch {
        update({ completed, temporary: true })
      }
    },
  }
}

const stores = new Map<string, ReturnType<typeof createStore>>()
function storeFor(view: CourseView) {
  const store = stores.get(view.course.slug) ?? createStore(view)
  stores.set(view.course.slug, store)
  return store
}

export function useCourseProgress(view: CourseView) {
  const { playable } = view
  const { subscribe, snapshot, save } = storeFor(view)
  const { completed, temporary } = useSyncExternalStore(subscribe, snapshot, () => empty)
  const last = playable.findIndex(lesson => lesson.code === completed.at(-1))
  const remaining = playable.filter(lesson => !completed.includes(lesson.code))
  const resume = playable.slice(last + 1).find(lesson => !completed.includes(lesson.code)) ?? remaining[0] ?? playable.at(-1)
  function toggle(code: string) {
    save(completed.includes(code) ? completed.filter(item => item !== code) : [...completed, code])
  }
  return { completed, temporary, resume, caughtUp: !remaining.length, toggle, reset: () => save([]) }
}
