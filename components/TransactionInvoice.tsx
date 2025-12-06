import React from 'react'
import { format } from 'date-fns'
import { Transaction } from '@/context/AppContext'
import { ArrowDownLeft, ArrowUpRight, Wallet, Sparkles, TrendingUp } from 'lucide-react'

interface TransactionInvoiceProps {
  transactions: Transaction[]
  period: { month: number, year: number }
  currency: string
  userEmail: string
  formatCurrency: (amount: number) => string
}

export const TransactionInvoice = React.forwardRef<HTMLDivElement, TransactionInvoiceProps>(
  ({ transactions, period, currency, userEmail, formatCurrency }, ref) => {
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, curr) => acc + curr.amount, 0)
    
    const totalExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, curr) => acc + Math.abs(curr.amount), 0)

    const netTotal = totalIncome - totalExpense

    return (
      <div ref={ref} className="p-8 bg-white text-black min-h-[297mm] w-[210mm] mx-auto font-sans selection:bg-lime-300 selection:text-black">
        {/* Super Bold Header */}
        <div className="mb-12 relative">
          <div className="absolute -top-6 -left-6 w-32 h-32 bg-lime-300 rounded-full blur-3xl opacity-50"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-7xl font-black tracking-tighter mb-2 uppercase italic">
                  Money<br/>Recap
                </h1>
                <div className="inline-block bg-black text-white px-4 py-1 rounded-full text-sm font-bold tracking-wide transform -rotate-2">
                  {format(new Date(period.year, period.month), 'MMMM yyyy')}
                </div>
              </div>
              <div className="text-right">
                <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center text-white mb-2 rotate-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]">
                  <Sparkles className="w-8 h-8" />
                </div>
                <p className="font-bold text-sm tracking-tight">EXPENSE.APP</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bento Grid Summary */}
        <div className="grid grid-cols-2 gap-4 mb-12">
          {/* Net Balance - Big Card */}
          <div className="col-span-2 bg-black text-white p-8 rounded-[2rem] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500 rounded-full blur-[80px] opacity-40 -translate-y-1/2 translate-x-1/2"></div>
            <div className="relative z-10 flex justify-between items-end">
              <div>
                <p className="text-gray-400 font-medium mb-2 flex items-center gap-2">
                  <Wallet className="w-4 h-4" /> Net Balance
                </p>
                <h2 className="text-6xl font-black tracking-tight">
                  {formatCurrency(netTotal)}
                </h2>
              </div>
              <div className="text-right">
                <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl text-sm font-medium">
                  {netTotal >= 0 ? 'Stonks 📈' : 'Not Stonks 📉'}
                </div>
              </div>
            </div>
          </div>

          {/* Income */}
          <div className="bg-lime-100 p-6 rounded-[2rem] border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex justify-between items-start mb-8">
              <div className="w-10 h-10 bg-white border-2 border-black rounded-full flex items-center justify-center">
                <ArrowDownLeft className="w-5 h-5 text-black" />
              </div>
              <span className="font-black text-xl">IN</span>
            </div>
            <p className="text-3xl font-black tracking-tight">{formatCurrency(totalIncome)}</p>
          </div>

          {/* Expense */}
          <div className="bg-pink-100 p-6 rounded-[2rem] border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex justify-between items-start mb-8">
              <div className="w-10 h-10 bg-white border-2 border-black rounded-full flex items-center justify-center">
                <ArrowUpRight className="w-5 h-5 text-black" />
              </div>
              <span className="font-black text-xl">OUT</span>
            </div>
            <p className="text-3xl font-black tracking-tight">{formatCurrency(totalExpense)}</p>
          </div>
        </div>

        {/* Transactions List */}
        <div className="relative">
          <div className="flex items-center gap-4 mb-6">
            <h3 className="text-2xl font-black uppercase tracking-tight">The Receipts</h3>
            <div className="h-1 flex-1 bg-black rounded-full"></div>
          </div>

          <div className="space-y-3">
            {transactions.map((t, index) => (
              <div 
                key={t.id} 
                className="group flex items-center justify-between p-4 rounded-2xl border-2 border-transparent hover:border-black hover:bg-gray-50 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-center justify-center w-12 h-12 bg-gray-100 rounded-xl font-bold border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] group-hover:translate-x-1 group-hover:translate-y-1 group-hover:shadow-none transition-all">
                    <span className="text-xs">{format(new Date(t.date), 'MMM')}</span>
                    <span className="text-lg leading-none">{format(new Date(t.date), 'dd')}</span>
                  </div>
                  <div>
                    <p className="font-bold text-lg leading-tight">{t.category}</p>
                    <p className="text-sm text-gray-500 font-medium">{t.title || 'No description'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-xl font-black ${
                    t.type === 'income' ? 'text-green-600' : 'text-black'
                  }`}>
                    {t.type === 'income' ? '+' : '-'}{formatCurrency(Math.abs(t.amount))}
                  </p>
                  <p className="text-xs font-bold text-gray-400">{format(new Date(t.date), 'HH:mm')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-16 pt-8 border-t-4 border-black border-dashed flex justify-between items-center">
          <div>
            <p className="font-black text-xl uppercase">Expense.App</p>
            <p className="text-sm font-medium text-gray-500">Stay rich, bestie ✨</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold">Generated for</p>
            <p className="text-sm text-gray-500">{userEmail || 'Guest'}</p>
          </div>
        </div>
      </div>
    )
  }
)

TransactionInvoice.displayName = 'TransactionInvoice'
