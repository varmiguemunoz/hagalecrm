import { useEffect, useState } from 'react'

const MAX_VIEWPORT_SHARE = 0.7

export function isTallerThanViewport(height: number, viewportHeight: number) {
  return height > viewportHeight * MAX_VIEWPORT_SHARE
}

export function useTallerThanViewport() {
  const [element, setElement] = useState<HTMLElement | null>(null)
  const [isTaller, setIsTaller] = useState(false)

  useEffect(() => {
    if (!element) return
    const check = () => setIsTaller(isTallerThanViewport(element.offsetHeight, window.innerHeight))
    const observer = new ResizeObserver(check)
    observer.observe(element)
    window.addEventListener('resize', check)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', check)
    }
  }, [element])

  return { attach: setElement, isTaller }
}
