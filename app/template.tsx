'use client'

import { motion } from 'framer-motion'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

const ROUTES = ['/', '/wallet', '/asset', '/settings']

// Helper to get index
const getRouteIndex = (path: string) => {
  // Find the matching route index
  // We check if the path starts with the route (for sub-pages)
  // But we need to be careful with '/' matching everything
  if (path === '/') return 0
  
  const index = ROUTES.findIndex(r => r !== '/' && path.startsWith(r))
  return index === -1 ? 0 : index
}

// Store previous index outside component to persist across unmounts (client-side navigation)
let previousIndex: number | null = null

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const currentIndex = getRouteIndex(pathname)
  
  // Determine direction
  // If previousIndex is null (first load), default to 0 (no slide or fade only)
  // If moving to higher index: Slide from Right (enter x: 100)
  // If moving to lower index: Slide from Left (enter x: -100)
  
  let direction = 0
  if (previousIndex !== null && previousIndex !== currentIndex) {
    direction = currentIndex > previousIndex ? 1 : -1
  }

  useEffect(() => {
    previousIndex = currentIndex
  }, [currentIndex])

  return (
    <motion.div
      initial={{ 
        x: direction === 0 ? 0 : direction * 20, // Reduced distance for "lighter" feel
        opacity: direction === 0 ? 0 : 0 
      }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ 
        type: "spring",
        stiffness: 260,
        damping: 20,
        mass: 0.5 // Lighter mass makes it feel "lighter"
      }}
      className="w-full h-full"
    >
      {children}
    </motion.div>
  )
}
