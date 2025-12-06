'use client'

import { useState, useEffect } from 'react'
import { useApp } from '@/context/AppContext'
import { supabase } from '@/lib/supabase/client'
import { ArrowLeft, Trash2, Plus, Coins, Moon, Sun, FileText, Download } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useTheme } from "next-themes"
import { SwipeableCategoryItem } from '@/components/SwipeableCategoryItem'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

import { motion } from 'framer-motion'
import { useReactToPrint } from 'react-to-print'
import { useRef } from 'react'
import { TransactionInvoice } from '@/components/TransactionInvoice'
import { startOfMonth, endOfMonth, isWithinInterval } from 'date-fns'

export default function SettingsPage() {
  const router = useRouter()
  const { currency, setCurrency } = useApp()
  const { setTheme, theme } = useTheme()
  const [userEmail, setUserEmail] = useState<string>('')
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false)
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().getMonth().toString())
  const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString())
  
  const componentRef = useRef<HTMLDivElement>(null)
  const { transactions, formatCurrency } = useApp()

  const filteredTransactions = transactions.filter(t => {
    const date = new Date(t.date)
    return date.getMonth() === parseInt(selectedMonth) && date.getFullYear() === parseInt(selectedYear)
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `Transaction_History_${parseInt(selectedMonth) + 1}_${selectedYear}`,
  })

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user?.email) {
        setUserEmail(user.email)
      }
    }
    getUser()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/auth')
  }

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="min-h-screen bg-white dark:bg-black pb-24"
    >
      {/* Header */}
      <header className="pt-6 px-6 pb-2 sticky top-0 z-40 bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50 transition-all">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-black dark:text-white">Settings</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{userEmail || 'Guest User'}</p>
          </div>
          <button 
            onClick={() => setIsLogoutDialogOpen(true)}
            className="relative group"
          >
            <div className="w-10 h-10 rounded-full bg-black dark:bg-white flex items-center justify-center text-white dark:text-black font-bold text-sm shadow-lg ring-2 ring-white dark:ring-black transition-transform group-active:scale-95">
              QH
            </div>
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-black"></div>
          </button>
        </div>
      </header>

      <div className="px-5 mt-6 space-y-8 max-w-2xl mx-auto">
        {/* Preferences Group */}
        <div className="space-y-4">
            <h2 className="text-lg font-bold text-black dark:text-white">Preferences</h2>
            <div className="p-6 rounded-[32px] bg-white/40 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-sm space-y-6">
                {/* Currency Row */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                            <Coins className="w-5 h-5" />
                        </div>
                        <span className="font-medium text-black dark:text-white">Currency</span>
                    </div>
                    <Select value={currency} onValueChange={setCurrency}>
                        <SelectTrigger className="w-[100px] rounded-xl bg-white/50 dark:bg-black/50 border-0">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent align="end" className="rounded-xl border-0 shadow-xl bg-white/80 dark:bg-black/80 backdrop-blur-xl">
                            {['USD', 'EUR', 'GBP', 'IDR', 'JPY'].map((curr) => (
                                <SelectItem key={curr} value={curr} className="cursor-pointer rounded-lg focus:bg-white/10">
                                    {curr}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Appearance Row */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500">
                            {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                        </div>
                        <span className="font-medium text-black dark:text-white">Appearance</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <Switch 
                            checked={theme === 'dark'}
                            onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                        />
                    </div>
                </div>
            </div>
        </div>

        {/* Categories Group */}
        <div className="space-y-4">
            <h2 className="text-lg font-bold text-black dark:text-white">Categories</h2>
            <div className="p-6 rounded-[32px] bg-white/40 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-sm">
                <button 
                    onClick={() => router.push('/settings/categories')}
                    className="w-full flex items-center justify-between group"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500 group-hover:bg-orange-500/20 transition-colors">
                            <div className="text-lg">🏷️</div>
                        </div>
                        <span className="font-medium text-black dark:text-white">Manage Categories</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-gray-400 group-hover:text-black dark:group-hover:text-white transition-colors">
                        <ArrowLeft className="w-4 h-4 rotate-180" />
                    </div>
                </button>
            </div>
        </div>

        {/* Data & Export Group */}
        <div className="space-y-4">
            <h2 className="text-lg font-bold text-black dark:text-white">Data & Export</h2>
            <div className="p-6 rounded-[32px] bg-white/40 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-sm">
                <button 
                    onClick={() => setIsExportDialogOpen(true)}
                    className="w-full flex items-center justify-between group"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 group-hover:bg-red-500/20 transition-colors">
                            <FileText className="w-5 h-5" />
                        </div>
                        <span className="font-medium text-black dark:text-white">Export to PDF</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-gray-400 group-hover:text-black dark:group-hover:text-white transition-colors">
                        <Download className="w-4 h-4" />
                    </div>
                </button>
            </div>
        </div>


      </div>

      {/* Logout Confirmation Dialog */}
      <Dialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen}>
        <DialogContent className="glass-card sm:max-w-[425px] rounded-3xl border-0 shadow-2xl bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-center">Log Out?</DialogTitle>
          </DialogHeader>
          <div className="py-4 text-center text-gray-500 dark:text-gray-400">
            Are you sure you want to log out of your account?
          </div>
          <DialogFooter className="flex-col gap-3 sm:flex-row">
            <Button 
              variant="outline" 
              onClick={() => setIsLogoutDialogOpen(false)} 
              className="w-full rounded-xl h-12 text-lg font-semibold border-2 border-gray-200 dark:border-gray-800"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleLogout} 
              className="w-full bg-red-500 hover:bg-red-600 text-white rounded-xl h-12 text-lg font-semibold shadow-lg shadow-red-500/20"
            >
              Log Out
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Export Dialog */}
      <Dialog open={isExportDialogOpen} onOpenChange={setIsExportDialogOpen}>
        <DialogContent className="glass-card sm:max-w-[425px] rounded-3xl border-0 shadow-2xl bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Export Transaction History</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Select Month</label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-full rounded-xl bg-white/50 dark:bg-black/50 border-0 h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-0 shadow-xl bg-white/80 dark:bg-black/80 backdrop-blur-xl max-h-[200px]">
                  {Array.from({ length: 12 }, (_, i) => (
                    <SelectItem key={i} value={i.toString()} className="cursor-pointer rounded-lg focus:bg-white/10">
                      {new Date(0, i).toLocaleString('default', { month: 'long' })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Select Year</label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger className="w-full rounded-xl bg-white/50 dark:bg-black/50 border-0 h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-0 shadow-xl bg-white/80 dark:bg-black/80 backdrop-blur-xl">
                  {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                    <SelectItem key={year} value={year.toString()} className="cursor-pointer rounded-lg focus:bg-white/10">
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => handlePrint()} className="w-full bg-black hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-200 text-white dark:text-black rounded-xl h-12 text-lg font-semibold shadow-lg">
              Print / Save as PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Hidden Invoice Component for Printing */}
      <div style={{ display: 'none' }}>
        <TransactionInvoice 
          ref={componentRef}
          transactions={filteredTransactions}
          period={{ month: parseInt(selectedMonth), year: parseInt(selectedYear) }}
          currency={currency}
          userEmail={userEmail}
          formatCurrency={formatCurrency}
        />
      </div>
    </motion.div>
  )
}
