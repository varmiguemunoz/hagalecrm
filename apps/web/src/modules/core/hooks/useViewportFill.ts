import { useLayoutEffect, useState } from 'react'

const BOTTOM_GAP_PX = 32
const MIN_HEIGHT_PX = 384

export function useViewportFill() {
  const [element, setElement] = useState<HTMLElement | null>(null)
  const [height, setHeight] = useState<number>()

  useLayoutEffect(() => {
    if (!element) return
    const measure = () => {
      const top = element.getBoundingClientRect().top + window.scrollY
      setHeight(Math.max(MIN_HEIGHT_PX, window.innerHeight - top - BOTTOM_GAP_PX))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [element])

  return { attach: setElement, height }
}
