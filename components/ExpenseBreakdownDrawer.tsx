'use client'

import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerClose } from '@/components/ui/drawer'
import { Button } from '@/components/ui/button'
import { useApp } from '@/context/AppContext'
import { X } from 'lucide-react'
import { useState, useMemo } from 'react'
import { TransactionDetailDrawer } from '@/components/TransactionDetailDrawer'
import { startOfDay, endOfDay, startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval, format, isToday, isYesterday } from 'date-fns'
import { cn } from '@/lib/utils'

interface ExpenseBreakdownDrawerProps {
  isOpen: boolean
  onClose: () => void
}

type TimeFilter = 'day' | 'month' | 'year' | 'all'

export function ExpenseBreakdownDrawer({ isOpen, onClose }: ExpenseBreakdownDrawerProps) {
  const { transactions, formatCurrency, privacyMode, categories } = useApp()
  const [selectedTransactionId, setSelectedTransactionId] = useState<number | null>(null)
  const [filter, setFilter] = useState<TimeFilter>('month')

  // Filter and Sort Transactions
  const filteredTransactions = useMemo(() => {
    const now = new Date()
    let start: Date | undefined, end: Date | undefined

    // 1. Filter by Type (Expense only)
    let result = transactions.filter(t => t.type === 'expense')

    // 2. Filter by Time
    if (filter !== 'all') {
      switch (filter) {
        case 'day':
          start = startOfDay(now)
          end = endOfDay(now)
          break
        case 'month':
          start = startOfMonth(now)
          end = endOfMonth(now)
          break
        case 'year':
          start = startOfYear(now)
          end = endOfYear(now)
          break
      }
      
      if (start && end) {
        result = result.filter(t => isWithinInterval(new Date(t.date), { start: start!, end: end! }))
      }
    }

    // 3. Sort by Date (Newest to Oldest)
    return result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [transactions, filter])

  // Group transactions by date
  const groupedTransactions = filteredTransactions.reduce((groups, transaction) => {
    const date = format(new Date(transaction.date), 'yyyy-MM-dd')
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(transaction)
    return groups
  }, {} as Record<string, typeof transactions>)

  const totalFilteredExpense = filteredTransactions.reduce((acc, curr) => acc + Math.abs(curr.amount), 0)

  return (
    <>
      <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DrawerContent className="h-[96vh] bg-[#F2F2F7] dark:bg-black rounded-t-[32px] mt-[4vh] flex flex-col">
          <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-gray-300 dark:bg-gray-700 mt-4 mb-4" />
          
          <div className="flex items-center justify-between px-6 pb-4 border-b border-gray-200/50 dark:border-gray-800/50">
            <DrawerTitle className="text-2xl font-bold text-black dark:text-white">Expense Breakdown</DrawerTitle>
            <DrawerClose asChild>
              <Button variant="ghost" size="icon" className="rounded-full hover:bg-black/5 dark:hover:bg-white/10">
                <X className="w-6 h-6" />
              </Button>
            </DrawerClose>
          </div>

          <div className="px-6 py-4">
            {/* Filter Tabs */}
            <div className="flex p-1 bg-gray-200 dark:bg-white/10 rounded-xl mb-6">
              {(['day', 'month', 'year', 'all'] as TimeFilter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "flex-1 py-2 text-sm font-medium rounded-lg transition-all capitalize",
                    filter === f 
                      ? "bg-white dark:bg-black text-black dark:text-white shadow-sm" 
                      : "text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* Total for Period */}
            <div className="text-center mb-6">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">Total Expense</p>
              <h2 className="text-4xl font-bold text-black dark:text-white" suppressHydrationWarning>
                {privacyMode ? '********' : formatCurrency(totalFilteredExpense)}
              </h2>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-6">
            {Object.entries(groupedTransactions).map(([date, dateTransactions]) => (
              <div key={date}>
                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 sticky top-0 z-30 py-2 backdrop-blur-md bg-[#F2F2F7]/80 dark:bg-black/80 w-fit px-2 rounded-lg">
                  {isToday(new Date(date)) ? 'Today' : 
                   isYesterday(new Date(date)) ? 'Yesterday' : 
                   format(new Date(date), 'dd MMM')}
                </h3>
                <div className="space-y-3">
                  {dateTransactions.map((transaction) => (
                    <div 
                      key={transaction.id} 
                      onClick={() => setSelectedTransactionId(transaction.id)}
                      className="group flex items-center justify-between p-4 rounded-[20px] bg-white dark:bg-[#1C1C1E] shadow-sm active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl shadow-inner bg-gray-100 dark:bg-white/10 text-black dark:text-white`}>
                          {categories.find(c => c.name === transaction.category)?.icon || '💸'}
                        </div>
                        <div>
                          <p className="font-semibold text-black dark:text-white text-base">{transaction.category}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{format(new Date(transaction.date), 'HH:mm')}</p>
                        </div>
                      </div>
                      <span className={`font-bold text-base text-black dark:text-white`} suppressHydrationWarning>
                        -{privacyMode ? '***' : formatCurrency(transaction.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            
            {filteredTransactions.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 opacity-50">
                <p className="text-lg font-medium">No expenses found</p>
              </div>
            )}
          </div>
        </DrawerContent>
      </Drawer>

      {/* Nested Drawer for Details */}
      <TransactionDetailDrawer 
        transactionId={selectedTransactionId} 
        onClose={() => setSelectedTransactionId(null)} 
      />
    </>
  )
}
