
'use client'

import { useState, useMemo, useEffect } from 'react'
import { useApp } from '@/context/AppContext'
import { supabase } from '@/lib/supabase/client'
import { Eye, EyeOff, ArrowUpRight, ArrowDownLeft, TrendingUp, TrendingDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell, Label } from 'recharts'
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"


import { motion } from 'framer-motion'
import { TransactionDetailDrawer } from '@/components/TransactionDetailDrawer'
import { AllTransactionsDrawer } from '@/components/AllTransactionsDrawer'
import { ExpenseBreakdownDrawer } from '@/components/ExpenseBreakdownDrawer'
import { startOfDay, endOfDay, startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval, format, isToday, isYesterday, subDays, eachDayOfInterval } from 'date-fns'

export default function Home() {
  const { transactions, wallets, assets, formatCurrency, privacyMode, togglePrivacyMode, categories } = useApp()
  const [selectedTransactionId, setSelectedTransactionId] = useState<number | null>(null)
  const [isAllTransactionsOpen, setIsAllTransactionsOpen] = useState(false)
  const [isExpenseBreakdownOpen, setIsExpenseBreakdownOpen] = useState(false)

  const totalWalletBalance = wallets.reduce((acc, curr) => acc + curr.balance, 0)
  const totalAssetValue = assets.reduce((acc, curr) => acc + curr.value, 0)
  const totalBalance = totalWalletBalance + totalAssetValue
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0)
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + Math.abs(curr.amount), 0)

  // Calculate Category Data for Pie Chart
  const categoryTotals = useMemo(() => {
    return transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, curr) => {
        const existing = acc.find(item => item.name === curr.category)
        if (existing) {
          existing.value += Math.abs(curr.amount)
        } else {
          acc.push({ name: curr.category, value: Math.abs(curr.amount), fill: '' })
        }
        return acc
      }, [] as { name: string, value: number, fill: string }[])
      .sort((a, b) => b.value - a.value)
  }, [transactions])

  // Define Chart Config dynamically based on categories
  const chartConfig = useMemo(() => {
    const config: ChartConfig = {
      value: { label: "Amount" },
    }
    
    // Monochrome palettes
    const LIGHT_COLORS = [
      '#000000', // Black
      '#333333', // Dark Gray
      '#555555', // Medium Dark Gray
      '#777777', // Medium Gray
      '#999999', // Light Medium Gray
      '#BBBBBB', // Light Gray
    ]

    const DARK_COLORS = [
      '#FFFFFF', // White
      '#E5E5E5', // Off White
      '#CCCCCC', // Light Gray
      '#AAAAAA', // Medium Light Gray
      '#888888', // Medium Gray
      '#666666', // Dark Gray
    ]
    
    categoryTotals.forEach((cat, index) => {
      const lightColor = LIGHT_COLORS[index % LIGHT_COLORS.length]
      const darkColor = DARK_COLORS[index % DARK_COLORS.length]
      
      config[cat.name] = {
        label: cat.name,
        theme: {
          light: lightColor,
          dark: darkColor,
        }
      }
      cat.fill = `var(--color-${cat.name})`
    })
    return config
  }, [categoryTotals])

  const pieData = categoryTotals.length > 0 ? categoryTotals : [{ name: 'No Data', value: 1, fill: '#E5E7EB' }]

  // Calculate Bar Chart Data (Last 7 Days)
  const barData = useMemo(() => {
    const end = endOfDay(new Date())
    const start = startOfDay(subDays(new Date(), 6))
    const days = eachDayOfInterval({ start, end })

    return days.map(day => {
      const dayStart = startOfDay(day)
      const dayEnd = endOfDay(day)
      
      const dayTransactions = transactions.filter(t => 
        isWithinInterval(new Date(t.date), { start: dayStart, end: dayEnd })
      )

      const income = dayTransactions
        .filter(t => t.type === 'income')
        .reduce((acc, curr) => acc + curr.amount, 0)
      
      const expense = dayTransactions
        .filter(t => t.type === 'expense')
        .reduce((acc, curr) => acc + Math.abs(curr.amount), 0)

      return {
        name: format(day, 'EEE'), // Mon, Tue, etc.
        income,
        expense
      }
    })
  }, [transactions])

  // Group transactions by date
  const groupedTransactions = transactions.reduce((groups, transaction) => {
    const date = format(new Date(transaction.date), 'yyyy-MM-dd')
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(transaction)
    return groups
  }, {} as Record<string, typeof transactions>)

  const [userName, setUserName] = useState<string>('User')

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user?.user_metadata?.full_name) {
        setUserName(user.user_metadata.full_name)
      } else if (user?.email) {
        setUserName(user.email.split('@')[0])
      }
    }
    getUser()
  }, [])

  // ... (rest of the component)

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="min-h-screen bg-white dark:bg-black pb-24"
    >
      {/* Header */}
      <header className="pt-6 px-6 pb-2 sticky top-0 z-40 bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50 transition-all">
        <div className="flex justify-between items-start">
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-black dark:text-white">Dashboard</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Welcome back, {userName}</p>
          </div>
          

        </div>
      </header>

      {/* Bento Grid Summary */}
      <div className="px-6 mt-6 grid grid-cols-1 gap-4">
        {/* Main Card: Total Balance & Summary */}
        <div className="relative overflow-hidden rounded-[32px] p-6 sm:p-8 bg-black dark:bg-white text-white dark:text-black shadow-xl shadow-black/5 dark:shadow-white/5">
          <div className="flex flex-col gap-6 sm:gap-8 relative z-10">
            <div>
              <p className="text-sm font-medium opacity-70 mb-2">Total Balance</p>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight" suppressHydrationWarning>
                  {privacyMode ? '********' : formatCurrency(totalBalance)}
                </h1>
                <button onClick={togglePrivacyMode} className="opacity-50 hover:opacity-100 transition-opacity">
                  {privacyMode ? <EyeOff className="w-5 h-5 sm:w-6 sm:h-6" /> : <Eye className="w-5 h-5 sm:w-6 sm:h-6" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:gap-8 pt-6 sm:pt-8 border-t border-white/10 dark:border-black/10">
              <div>
                <div className="flex items-center gap-2 mb-2 opacity-70">
                  <div className="w-6 h-6 rounded-full bg-white/20 dark:bg-black/10 flex items-center justify-center">
                    <ArrowDownLeft className="w-3 h-3" />
                  </div>
                  <p className="text-sm font-medium">Income</p>
                </div>
                <p className="text-lg sm:text-2xl font-bold tracking-tight" suppressHydrationWarning>
                  {privacyMode ? '****' : formatCurrency(totalIncome)}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2 opacity-70">
                  <div className="w-6 h-6 rounded-full bg-white/20 dark:bg-black/10 flex items-center justify-center">
                    <ArrowUpRight className="w-3 h-3" />
                  </div>
                  <p className="text-sm font-medium">Expense</p>
                </div>
                <p className="text-lg sm:text-2xl font-bold tracking-tight" suppressHydrationWarning>
                  {privacyMode ? '****' : formatCurrency(totalExpense)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 mt-6 space-y-8">
        {/* Charts Section */}
        <div className="space-y-6">
            {/* Income vs Expense Bar Chart */}
            <div className="p-6 rounded-[32px] bg-white/40 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-sm">
            <h2 className="text-lg font-bold mb-6 text-black dark:text-white">Income & Expense</h2>
            <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                    <defs>
                    <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#000000" stopOpacity={0.8}/>
                        <stop offset="100%" stopColor="#000000" stopOpacity={0.3}/>
                    </linearGradient>
                    <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#666666" stopOpacity={0.8}/>
                        <stop offset="100%" stopColor="#666666" stopOpacity={0.3}/>
                    </linearGradient>
                    </defs>
                    <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#9CA3AF', fontSize: 12 }} 
                    dy={10}
                    />
                    <Bar dataKey="income" fill="url(#incomeGradient)" radius={[6, 6, 6, 6]} barSize={12} className="dark:fill-white" />
                    <Bar dataKey="expense" fill="url(#expenseGradient)" radius={[6, 6, 6, 6]} barSize={12} className="dark:fill-gray-500" />
                </BarChart>
                </ResponsiveContainer>
            </div>
            </div>

            {/* Expense Categories Donut Chart */}
            <Card 
              onClick={() => setIsExpenseBreakdownOpen(true)}
              className="flex flex-col bg-white/40 dark:bg-black/40 backdrop-blur-xl border-white/20 dark:border-white/10 shadow-sm rounded-[32px] overflow-hidden cursor-pointer active:scale-[0.99] transition-transform"
            >
            <CardHeader className="items-center pb-0">
                <CardTitle className="text-black dark:text-white">Expense Breakdown</CardTitle>
                <CardDescription className="text-2xl font-bold text-black dark:text-white" suppressHydrationWarning>
                  {privacyMode ? '****' : formatCurrency(totalExpense)}
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 pb-0">
                <ChartContainer
                config={chartConfig}
                className="mx-auto aspect-square max-h-[300px] pb-0 [&_.recharts-pie-label-text]:fill-foreground"
                >
                <PieChart>
                    <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                    <Pie 
                    data={pieData} 
                    dataKey="value" 
                    nameKey="name" 
                    outerRadius={100}
                    strokeWidth={2}
                    label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                    labelLine={true}
                    >
                    </Pie>
                </PieChart>
                </ChartContainer>
            </CardContent>
            <CardFooter className="flex-col gap-4 pt-4">
                <div className="w-full space-y-3">
                  {categoryTotals.slice(0, 5).map((category, index) => (
                    <div key={index} className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: category.fill }}
                        />
                        <span className="text-sm font-medium text-black dark:text-white">
                          {category.name}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {((category.value / totalExpense) * 100).toFixed(1)}%
                        </span>
                      </div>
                      <span className="text-sm font-bold text-black dark:text-white" suppressHydrationWarning>
                        {privacyMode ? '***' : formatCurrency(category.value)}
                      </span>
                    </div>
                  ))}
                </div>
            </CardFooter>
            </Card>
        </div>

        {/* Recent Transactions */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-black dark:text-white">Recent Activity</h2>
            <Button 
              variant="ghost" 
              onClick={() => setIsAllTransactionsOpen(true)}
              className="text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/10"
            >
              See All
            </Button>
          </div>
          
          <div className="space-y-6">
            {Object.entries(groupedTransactions).map(([date, dateTransactions]) => (
              <div key={date}>
                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 sticky top-[180px] z-30 py-2 backdrop-blur-md bg-white/5 dark:bg-black/5 rounded-lg px-2 w-fit">
                  {isToday(new Date(date)) ? 'Today' : 
                   isYesterday(new Date(date)) ? 'Yesterday' : 
                   format(new Date(date), 'dd MMM')}
                </h3>
                <div className="space-y-3">
                  {dateTransactions.map((transaction) => (
                    <div 
                      key={transaction.id} 
                      onClick={() => setSelectedTransactionId(transaction.id)}
                      className="group flex items-center justify-between p-4 rounded-[20px] bg-white/40 dark:bg-black/40 backdrop-blur-md border border-white/20 dark:border-white/10 shadow-sm hover:bg-white/50 dark:hover:bg-black/50 transition-all cursor-pointer"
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
                        {transaction.type === 'income' ? '+' : '-'}{privacyMode ? '***' : formatCurrency(transaction.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      
      <TransactionDetailDrawer 
        transactionId={selectedTransactionId} 
        onClose={() => setSelectedTransactionId(null)} 
      />
      
      <AllTransactionsDrawer 
        isOpen={isAllTransactionsOpen}
        onClose={() => setIsAllTransactionsOpen(false)}
      />

      <ExpenseBreakdownDrawer
        isOpen={isExpenseBreakdownOpen}
        onClose={() => setIsExpenseBreakdownOpen(false)}
      />
    </motion.div>
  )
}
