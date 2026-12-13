import { useSyncExternalStore } from 'react'
import { useLocation } from 'react-router'

// Fragment links share a single prerendered page. React Router handles
// navigation. The server snapshot keeps the first client render in sync.
const subscribe = () => () => {}
export function usePageHash() {
  const { hash } = useLocation()
  return useSyncExternalStore(subscribe, () => hash, () => '')
}
