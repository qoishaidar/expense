'use client'

import { useState, useEffect } from 'react'
import { useApp } from '@/context/AppContext'
import { X, Calendar as CalendarIcon, ChevronRight, Trash2, Plus, Check, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { CategorySelector } from '@/components/CategorySelector'
import { format } from "date-fns"
import { useHaptic } from '@/hooks/use-haptic'

interface SimpleTransactionFormProps {
  walletId?: number
  assetId?: number
  initialData?: any // Using any for now to avoid circular dependency or complex type import, but ideally should be Transaction
  onClose: () => void
}

export function SimpleTransactionForm({ walletId, assetId, initialData, onClose }: SimpleTransactionFormProps) {
  const { addTransaction, updateTransaction, categories, wallets, assets } = useApp()
  const { vibrate } = useHaptic()
  const [amount, setAmount] = useState('0')
  const [type, setType] = useState<'expense' | 'income' | 'transfer'>('expense')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [note, setNote] = useState('')
  const [date, setDate] = useState(new Date())
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})

  const toggleGroup = (group: string) => {
    setOpenGroups(prev => ({
      ...prev,
      [group]: !prev[group]
    }))
  }
  
  // Transfer State
  const [fromAccount, setFromAccount] = useState<{ id: number, type: 'wallet' | 'asset' } | null>(null)
  const [toAccount, setToAccount] = useState<{ id: number, type: 'wallet' | 'asset' } | null>(null)

  // Initialize fromAccount if walletId or assetId is provided
  useEffect(() => {
    if (initialData) {
      setAmount(Math.abs(initialData.amount).toString())
      setType(initialData.type)
      setSelectedCategory(initialData.category)
      setNote(initialData.title)
      setDate(new Date(initialData.date))
      
      if (initialData.type === 'transfer') {
        if (initialData.fromWalletId) setFromAccount({ id: initialData.fromWalletId, type: 'wallet' })
        else if (initialData.fromAssetId) setFromAccount({ id: initialData.fromAssetId, type: 'asset' })
        
        if (initialData.toWalletId) setToAccount({ id: initialData.toWalletId, type: 'wallet' })
        else if (initialData.toAssetId) setToAccount({ id: initialData.toAssetId, type: 'asset' })
      }
    } else {
      if (walletId) setFromAccount({ id: walletId, type: 'wallet' })
      if (assetId) setFromAccount({ id: assetId, type: 'asset' })
    }
  }, [walletId, assetId, initialData])

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    // Allow digits and one decimal point
    if (/^\d*\.?\d*$/.test(value)) {
      setAmount(value)
    }
  }

  const handleSubmit = () => {
    if (amount === '0') return
    
    vibrate('success')
    const numericAmount = parseFloat(amount)

    const transactionData = {
        title: note || (type === 'transfer' ? 'Transfer' : selectedCategory),
        category: type === 'transfer' ? 'Transfer' : selectedCategory,
        amount: type === 'transfer' ? numericAmount : (type === 'expense' ? -numericAmount : numericAmount),
        type,
        date: date.toISOString(),
        walletId: type !== 'transfer' ? walletId : undefined,
        assetId: type !== 'transfer' ? assetId : undefined,
        fromWalletId: type === 'transfer' && fromAccount?.type === 'wallet' ? fromAccount.id : undefined,
        fromAssetId: type === 'transfer' && fromAccount?.type === 'asset' ? fromAccount.id : undefined,
        toWalletId: type === 'transfer' && toAccount?.type === 'wallet' ? toAccount.id : undefined,
        toAssetId: type === 'transfer' && toAccount?.type === 'asset' ? toAccount.id : undefined,
    }

    if (initialData) {
        updateTransaction(initialData.id, transactionData)
    } else {
        addTransaction(transactionData)
    }

    onClose()
  }

  const allAccounts = [
      ...wallets.map(w => ({ ...w, accountType: 'wallet' as const })),
      ...assets.map(a => ({ ...a, accountType: 'asset' as const }))
  ]

  return (
    <div className="flex flex-col h-full bg-[#F2F2F7] dark:bg-[#000000] overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-6 pb-4 shrink-0">
        <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors">
          <X className="w-6 h-6 text-gray-500" />
        </button>
        <div className="flex bg-gray-200 dark:bg-gray-800 rounded-lg p-1">
          <button
            onClick={() => {
                vibrate('light')
                setType('expense')
            }}
            className={cn(
              "px-4 py-1.5 rounded-md text-sm font-medium transition-all",
              type === 'expense' 
                ? "bg-white dark:bg-[#2C2C2E] text-black dark:text-white shadow-sm" 
                : "text-gray-500"
            )}
          >
            Expense
          </button>
          <button
            onClick={() => {
                vibrate('light')
                setType('income')
            }}
            className={cn(
              "px-4 py-1.5 rounded-md text-sm font-medium transition-all",
              type === 'income' 
                ? "bg-white dark:bg-[#2C2C2E] text-black dark:text-white shadow-sm" 
                : "text-gray-500"
            )}
          >
            Income
          </button>
          <button
            onClick={() => {
                vibrate('light')
                setType('transfer')
            }}
            className={cn(
              "px-4 py-1.5 rounded-md text-sm font-medium transition-all",
              type === 'transfer' 
                ? "bg-white dark:bg-[#2C2C2E] text-black dark:text-white shadow-sm" 
                : "text-gray-500"
            )}
          >
            Transfer
          </button>
        </div>
        <div className="w-10" /> {/* Spacer */}
      </div>

      {/* Amount Input */}
      <div className="flex-1 flex flex-col items-center justify-center min-h-[120px] shrink-0 px-6">
        <div className="flex items-center justify-center w-full gap-1">
          <span className="text-4xl font-medium text-gray-400 mb-2">
            {type === 'expense' ? '-' : type === 'income' ? '+' : ''}
          </span>
          <input
            type="text"
            inputMode="decimal"
            value={amount === '0' ? '' : amount}
            onChange={handleAmountChange}
            placeholder="0"
            autoFocus
            className="bg-transparent border-0 outline-none text-6xl font-bold tracking-tight text-black dark:text-white text-center w-full placeholder:text-gray-300 dark:placeholder:text-gray-700"
          />
        </div>
      </div>

      {/* Form Fields - Compact Row */}
      <div className="px-4 mb-4 shrink-0">
        <div className="flex items-center gap-2 p-2 bg-white dark:bg-[#1C1C1E] rounded-2xl shadow-sm">
            {/* Category Selector (Compact) - Hide for Transfer */}
            {/* Category Selector (Dropdown) */}
            {/* Category Selector (Collapsible Popover) */}
            {/* Category Selector (Popup) */}
            <CategorySelector 
                categories={categories} 
                selectedCategory={selectedCategory} 
                onSelect={setSelectedCategory} 
                type={type}
            />

                    <div className="w-px h-8 bg-gray-100 dark:bg-gray-800 shrink-0" />

            {/* Note Input */}
            <input 
                type="text" 
                placeholder="Add note..." 
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="flex-1 min-w-0 bg-transparent border-0 outline-none text-base placeholder:text-gray-400 text-black dark:text-white px-2"
            />



            {/* Submit Button (Compact) */}
            <button
                onClick={handleSubmit}
                disabled={!amount || amount === '0' || (type !== 'transfer' && !selectedCategory) || (type === 'transfer' && (!fromAccount || !toAccount))}
                className={cn(
                    "flex items-center justify-center w-10 h-10 rounded-xl transition-all shadow-sm shrink-0",
                    (!amount || amount === '0' || (type !== 'transfer' && !selectedCategory) || (type === 'transfer' && (!fromAccount || !toAccount)))
                        ? "bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed"
                        : "bg-green-500 hover:bg-green-600 text-white active:scale-95"
                )}
            >
                <Check className="w-6 h-6" />
            </button>
        </div>
      </div>

      {/* Transfer Fields */}
      {type === 'transfer' && (
          <div className="px-6 mb-4 space-y-3">
              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                      <label className="text-xs font-medium text-gray-500 uppercase">From</label>
                      <Select 
                        value={fromAccount ? `${fromAccount.type}-${fromAccount.id}` : undefined} 
                        onValueChange={(val) => {
                            const [type, id] = val.split('-')
                            setFromAccount({ type: type as 'wallet' | 'asset', id: parseInt(id) })
                        }}
                      >
                          <SelectTrigger className="w-full bg-white dark:bg-[#1C1C1E] border-0 rounded-xl h-12">
                              <SelectValue placeholder="Select Account" />
                          </SelectTrigger>
                          <SelectContent>
                              {allAccounts.map(acc => (
                                  <SelectItem key={`${acc.accountType}-${acc.id}`} value={`${acc.accountType}-${acc.id}`}>
                                      {acc.name}
                                  </SelectItem>
                              ))}
                          </SelectContent>
                      </Select>
                  </div>
                  <div className="space-y-2">
                      <label className="text-xs font-medium text-gray-500 uppercase">To</label>
                      <Select 
                        value={toAccount ? `${toAccount.type}-${toAccount.id}` : undefined} 
                        onValueChange={(val) => {
                            const [type, id] = val.split('-')
                            setToAccount({ type: type as 'wallet' | 'asset', id: parseInt(id) })
                        }}
                      >
                          <SelectTrigger className="w-full bg-white dark:bg-[#1C1C1E] border-0 rounded-xl h-12">
                              <SelectValue placeholder="Select Account" />
                          </SelectTrigger>
                          <SelectContent>
                              {allAccounts.filter(acc => !fromAccount || (acc.id !== fromAccount.id || acc.accountType !== fromAccount.type)).map(acc => (
                                  <SelectItem key={`${acc.accountType}-${acc.id}`} value={`${acc.accountType}-${acc.id}`}>
                                      {acc.name}
                                  </SelectItem>
                              ))}
                          </SelectContent>
                      </Select>
                  </div>
              </div>
          </div>
      )}
    </div>
  )
}
