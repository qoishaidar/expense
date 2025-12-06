'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'

const ROUTES = ['/', '/wallet', '/asset', '/settings']
const SWIPE_THRESHOLD = 30 // Reduced from 50 for lighter touch

export function SwipeHandler() {
  const pathname = usePathname()
  const router = useRouter()
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      // Ignore if the touch started on an element with 'swipe-ignore' class or inside a dialog/drawer
      if (
        (e.target as HTMLElement).closest('.swipe-ignore') ||
        (e.target as HTMLElement).closest('[role="dialog"]')
      ) {
        return
      }
      setTouchStart({ x: e.touches[0].clientX, y: e.touches[0].clientY })
    }

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStart) return

      const touchEndX = e.changedTouches[0].clientX
      const touchEndY = e.changedTouches[0].clientY

      const deltaX = touchStart.x - touchEndX
      const deltaY = touchStart.y - touchEndY

      // Check if the swipe is horizontal enough (more horizontal than vertical)
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > SWIPE_THRESHOLD) {
        const currentIndex = ROUTES.indexOf(pathname)
        if (currentIndex === -1) return

        if (deltaX > 0) {
          // Swipe Left -> Next Page
          if (currentIndex < ROUTES.length - 1) {
            if (navigator.vibrate) navigator.vibrate(10) // Haptic feedback
            router.push(ROUTES[currentIndex + 1])
          }
        } else {
          // Swipe Right -> Previous Page
          if (currentIndex > 0) {
            if (navigator.vibrate) navigator.vibrate(10) // Haptic feedback
            router.push(ROUTES[currentIndex - 1])
          }
        }
      }

      setTouchStart(null)
    }

    window.addEventListener('touchstart', handleTouchStart)
    window.addEventListener('touchend', handleTouchEnd)

    return () => {
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchend', handleTouchEnd)
    }
  }, [pathname, router, touchStart])

  return null
}
