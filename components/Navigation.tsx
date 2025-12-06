'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Wallet, PieChart, User, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

export function Navigation() {
  const pathname = usePathname()

  const links = [
    { href: '/', label: 'Summary', icon: Home },
    { href: '/wallet', label: 'Wallet', icon: Wallet },
    { href: '/asset', label: 'Assets', icon: PieChart },
    { href: '/settings', label: 'Settings', icon: Settings },
  ]

  if (pathname === '/auth') return null

  return (
    <>
      {/* Mobile Bottom Navigation - iOS Style */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/85 dark:bg-[#1C1C1E]/85 backdrop-blur-xl border-t border-gray-200/50 dark:border-gray-800/50 md:hidden pb-safe transition-all duration-300 rounded-t-[30px] shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
        <div className="flex justify-around items-center h-[83px] pb-[20px]">
          {links.map((link) => {
            const Icon = link.icon
            const isActive = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => {
                  if (navigator.vibrate) {
                    navigator.vibrate(10)
                  }
                }}
                className={cn(
                  "flex flex-col items-center justify-center w-full h-full space-y-[4px] active:scale-95 transition-transform duration-100",
                  isActive ? "text-black dark:text-white" : "text-[#999999] dark:text-[#8E8E93]"
                )}
              >
                <Icon className={cn("h-[26px] w-[26px]", isActive && "fill-current")} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium tracking-tight">{link.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Desktop Header Navigation - macOS Style */}
      <header className="hidden md:flex fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50 h-14 items-center px-6 justify-between">
        <div className="text-lg font-semibold tracking-tight flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#FF5F57] border border-[#E0443E]/50" />
          <div className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123]/50" />
          <div className="w-3 h-3 rounded-full bg-[#28C93F] border border-[#1AAB29]/50" />
          <span className="ml-4 text-sm font-medium opacity-80">Expense Tracker</span>
        </div>
        <nav className="flex gap-1 bg-gray-100/50 dark:bg-gray-800/50 p-1 rounded-lg relative">
          {links.map((link) => {
            const Icon = link.icon
            const isActive = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors duration-200 z-10",
                  isActive 
                    ? "text-black dark:text-white" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-nav-tab"
                    className="absolute inset-0 bg-white dark:bg-[#636366] rounded-md shadow-sm -z-10"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            )
          })}
        </nav>
      </header>
    </>
  )
}
