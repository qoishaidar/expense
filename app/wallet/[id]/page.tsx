'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useApp } from '@/context/AppContext'
import { ArrowLeft, ArrowUpRight, ArrowDownLeft, CreditCard, ChevronRight, Wallet as WalletIcon, Plus, X, Trash2, MoreVertical, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger, DrawerFooter, DrawerClose } from '@/components/ui/drawer'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

import { SwipeableTransactionItem } from '@/components/SwipeableTransactionItem'
import { SimpleTransactionForm } from '@/components/SimpleTransactionForm'
import { cn } from '@/lib/utils'

export default function WalletDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { wallets, getWalletTransactions, formatCurrency, updateWallet, deleteWallet } = useApp()
  
  const walletId = Number(params.id)
  const wallet = wallets.find(w => w.id === walletId)
  const transactions = getWalletTransactions(walletId)

  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const [editData, setEditData] = useState({ name: '', balance: '', type: 'Debit Card' })
  const [editingTransaction, setEditingTransaction] = useState<any>(null)

  useEffect(() => {
    if (wallet) {
      setEditData({
        name: wallet.name,
        balance: wallet.balance.toString(),
        type: wallet.type
      })
    }
  }, [wallet])

  if (!wallet) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F2F2F7] dark:bg-[#000000]">
        <div className="text-center">
          <h1 className="text-xl font-semibold">Wallet not found</h1>
          <Button onClick={() => router.back()} className="mt-4">Go Back</Button>
        </div>
      </div>
    )
  }

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0)
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + Math.abs(curr.amount), 0)

  const [filterType, setFilterType] = useState<'day' | 'month' | 'year' | 'all'>('all')

  const filteredTransactions = transactions.filter(t => {
    const transactionDate = new Date(t.date)
    const now = new Date()
    
    switch (filterType) {
      case 'day':
        return transactionDate.toDateString() === now.toDateString()
      case 'month':
        return transactionDate.getMonth() === now.getMonth() && transactionDate.getFullYear() === now.getFullYear()
      case 'year':
        return transactionDate.getFullYear() === now.getFullYear()
      case 'all':
      default:
        return true
    }
  })

  const handleUpdate = async () => {
    if (!editData.name || !editData.balance) return
    
    await updateWallet(walletId, {
      name: editData.name,
      balance: parseFloat(editData.balance),
      type: editData.type
    })
    setIsEditOpen(false)
  }

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this wallet?')) {
      await deleteWallet(walletId)
      router.push('/wallet')
    }
  }

  return (
    <div className="min-h-screen bg-[#F2F2F7] dark:bg-[#000000] pb-24 relative">
      {/* Header */}
      <header className="pt-6 px-6 pb-4 sticky top-0 z-40 bg-[#F2F2F7]/80 dark:bg-[#000000]/80 backdrop-blur-xl">
        <div className="flex items-center gap-3 mb-6">
          <button 
            onClick={() => router.back()}
            className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-black dark:text-white" />
          </button>
          <h1 className="text-xl font-semibold tracking-tight text-black dark:text-white">Wallet Details</h1>
        </div>
      </header>

      <div className="px-5 space-y-6">
        {/* Wallet Card Hero */}
        <div className="relative h-[180px] rounded-[24px] p-6 text-white dark:text-black shadow-2xl bg-black dark:bg-white">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <WalletIcon className="w-6 h-6 opacity-80" />
              <span className="font-medium opacity-90 text-lg">{wallet.name}</span>
            </div>
            
            <Popover open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <PopoverTrigger asChild>
                <button className="w-8 h-8 rounded-full bg-white/20 dark:bg-black/10 flex items-center justify-center hover:bg-white/30 dark:hover:bg-black/20 transition-colors">
                  <MoreVertical className="w-5 h-5 text-white dark:text-black" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-40 p-1 rounded-xl bg-white dark:bg-[#1C1C1E] border-0 shadow-xl">
                <button 
                  onClick={() => {
                    setIsEditOpen(true)
                    setIsMenuOpen(false)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                  Edit
                </button>
                <button 
                  onClick={() => {
                    handleDelete()
                    setIsMenuOpen(false)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </PopoverContent>
            </Popover>
          </div>
          
          <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
            <div>
              <p className="text-base font-medium opacity-70 mb-1">Current Balance</p>
              <h3 className="text-3xl font-bold tracking-tight">{formatCurrency(wallet.balance)}</h3>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-4">
          <div className="flex-1 bg-white dark:bg-[#1C1C1E] rounded-[20px] p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600">
                <ArrowUpRight className="w-3 h-3" />
              </div>
              <span className="text-xs font-medium text-gray-500">Income</span>
            </div>
            <p className="text-lg font-bold text-black dark:text-white">{formatCurrency(totalIncome)}</p>
          </div>
          <div className="flex-1 bg-white dark:bg-[#1C1C1E] rounded-[20px] p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600">
                <ArrowDownLeft className="w-3 h-3" />
              </div>
              <span className="text-xs font-medium text-gray-500">Expense</span>
            </div>
            <p className="text-lg font-bold text-black dark:text-white">{formatCurrency(totalExpense)}</p>
          </div>
        </div>

        {/* Transaction History */}
        <div>
          <div className="flex items-center justify-between mb-3 px-1">
            <h3 className="text-xl font-bold tracking-tight text-black dark:text-white">History</h3>
            <div className="bg-gray-200 dark:bg-gray-800 p-1 rounded-xl flex items-center">
              {(['day', 'month', 'year', 'all'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilterType(f)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all capitalize ${filterType === f ? 'bg-white dark:bg-[#1C1C1E] text-black dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          
          {filteredTransactions.length > 0 ? (
            <div className="bg-white dark:bg-[#1C1C1E] rounded-[18px] overflow-hidden shadow-sm">
              {filteredTransactions.map((t, index) => (
                <SwipeableTransactionItem 
                  key={t.id} 
                  transaction={t} 
                  isLast={index === filteredTransactions.length - 1} 
                  onEdit={(transaction) => {
                    setEditingTransaction(transaction)
                    setIsDrawerOpen(true)
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-gray-400">
              <p>No transactions found for this period.</p>
            </div>
          )}
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-24 right-6 md:bottom-6 z-50">
        <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
          <DrawerTrigger asChild>
            <button className="w-14 h-14 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all">
              <Plus className="w-7 h-7" />
            </button>
          </DrawerTrigger>
          <DrawerContent className="h-[95vh] rounded-t-[32px] bg-[#F2F2F7] dark:bg-[#000000] flex flex-col p-0">
            <div className="sr-only">
              <DrawerTitle>Add Transaction</DrawerTitle>
            </div>
            <SimpleTransactionForm 
              walletId={walletId} 
              initialData={editingTransaction}
              onClose={() => {
                setIsDrawerOpen(false)
                setEditingTransaction(null)
              }} 
            />
          </DrawerContent>
        </Drawer>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[425px] bg-[#F2F2F7]/90 dark:bg-[#000000]/90 backdrop-blur-xl border-white/20 dark:border-white/10 rounded-[32px] p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Edit Wallet</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name" className="text-xs font-medium uppercase text-gray-500">Card Name</Label>
              <Input 
                id="name" 
                value={editData.name} 
                onChange={(e) => setEditData({...editData, name: e.target.value})}
                placeholder="e.g. Chase Sapphire" 
                className="bg-white/50 dark:bg-black/50 border-0 rounded-xl h-12 text-lg backdrop-blur-sm"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="balance" className="text-xs font-medium uppercase text-gray-500">Balance</Label>
              <Input 
                id="balance" 
                type="number"
                value={editData.balance} 
                onChange={(e) => setEditData({...editData, balance: e.target.value})}
                placeholder="0.00" 
                className="bg-white/50 dark:bg-black/50 border-0 rounded-xl h-12 text-lg font-mono backdrop-blur-sm"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="type" className="text-xs font-medium uppercase text-gray-500">Card Type</Label>
              <Select 
                value={editData.type} 
                onValueChange={(val) => setEditData({...editData, type: val})}
              >
                <SelectTrigger className="bg-white/50 dark:bg-black/50 border-0 rounded-xl h-12 text-lg backdrop-blur-sm">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-0 shadow-xl bg-white/90 dark:bg-[#1C1C1E]/90 backdrop-blur-xl">
                  <SelectItem value="Debit Card">Debit Card</SelectItem>
                  <SelectItem value="Credit Card">Credit Card</SelectItem>
                  <SelectItem value="Cash Card">Cash Card</SelectItem>
                  <SelectItem value="Stocks Card">Stocks Card</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleUpdate} className="w-full bg-black hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-200 text-white dark:text-black rounded-xl h-12 text-lg font-semibold shadow-lg">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
