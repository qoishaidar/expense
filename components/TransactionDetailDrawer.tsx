'use client'

import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter, DrawerClose } from '@/components/ui/drawer'
import { Button } from '@/components/ui/button'
import { useApp } from '@/context/AppContext'
import { Calendar, CreditCard, Wallet, ArrowRight, Trash2, Edit2 } from 'lucide-react'
import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { format } from 'date-fns'

interface TransactionDetailDrawerProps {
  transactionId: number | null
  onClose: () => void
}

export function TransactionDetailDrawer({ transactionId, onClose }: TransactionDetailDrawerProps) {
  const { transactions, wallets, assets, formatCurrency, deleteTransaction, categories } = useApp()
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  const transaction = transactions.find(t => t.id === transactionId)

  if (!transaction) return null

  const category = categories.find(c => c.name === transaction.category)
  const wallet = transaction.walletId ? wallets.find(w => w.id === transaction.walletId) : null
  const asset = transaction.assetId ? assets.find(a => a.id === transaction.assetId) : null
  
  // Transfer logic
  const fromWallet = transaction.fromWalletId ? wallets.find(w => w.id === transaction.fromWalletId) : null
  const fromAsset = transaction.fromAssetId ? assets.find(a => a.id === transaction.fromAssetId) : null
  const toWallet = transaction.toWalletId ? wallets.find(w => w.id === transaction.toWalletId) : null
  const toAsset = transaction.toAssetId ? assets.find(a => a.id === transaction.toAssetId) : null

  const handleDelete = () => {
    if (transactionId) {
        deleteTransaction(transactionId)
        setIsDeleteDialogOpen(false)
        onClose()
    }
  }

  return (
    <>
        <Drawer open={!!transactionId} onOpenChange={(open) => !open && onClose()}>
        <DrawerContent className="bg-[#F2F2F7] dark:bg-black rounded-t-[32px] max-h-[90vh]">
            <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-gray-300 dark:bg-gray-700 mt-4 mb-8" />
            
            <div className="px-6 pb-8 overflow-y-auto">
                {/* Header Icon & Amount */}
                <div className="flex flex-col items-center mb-8">
                    <div className="w-20 h-20 rounded-full bg-white dark:bg-[#1C1C1E] shadow-lg flex items-center justify-center text-4xl mb-4">
                        {category?.icon || (transaction.type === 'transfer' ? 'arrows_left_right' : '💸')}
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight text-black dark:text-white mb-1">
                        {transaction.type === 'expense' ? '-' : transaction.type === 'income' ? '+' : ''}
                        {formatCurrency(Math.abs(transaction.amount))}
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 font-medium">{transaction.title}</p>
                </div>

                {/* Details Card */}
                <div className="bg-white dark:bg-[#1C1C1E] rounded-2xl overflow-hidden shadow-sm mb-6">
                    <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                        <span className="text-gray-500 dark:text-gray-400 text-sm">Date</span>
                        <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="font-medium text-black dark:text-white">
                                {format(new Date(transaction.date), 'dd MMM yyyy')}
                            </span>
                        </div>
                    </div>
                    <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                        <span className="text-gray-500 dark:text-gray-400 text-sm">Time</span>
                        <span className="font-medium text-black dark:text-white">
                            {format(new Date(transaction.date), 'HH:mm')}
                        </span>
                    </div>
                    <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                        <span className="text-gray-500 dark:text-gray-400 text-sm">Category</span>
                        <span className="font-medium text-black dark:text-white">{transaction.category}</span>
                    </div>
                    
                    {/* Account Info */}
                    {transaction.type === 'transfer' ? (
                        <>
                            <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                                <span className="text-gray-500 dark:text-gray-400 text-sm">From</span>
                                <div className="flex items-center gap-2">
                                    {fromWallet ? <Wallet className="w-4 h-4 text-gray-400" /> : <CreditCard className="w-4 h-4 text-gray-400" />}
                                    <span className="font-medium text-black dark:text-white">
                                        {fromWallet?.name || fromAsset?.name || 'Unknown Account'}
                                    </span>
                                </div>
                            </div>
                            <div className="p-4 flex justify-between items-center">
                                <span className="text-gray-500 dark:text-gray-400 text-sm">To</span>
                                <div className="flex items-center gap-2">
                                    {toWallet ? <Wallet className="w-4 h-4 text-gray-400" /> : <CreditCard className="w-4 h-4 text-gray-400" />}
                                    <span className="font-medium text-black dark:text-white">
                                        {toWallet?.name || toAsset?.name || 'Unknown Account'}
                                    </span>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="p-4 flex justify-between items-center">
                            <span className="text-gray-500 dark:text-gray-400 text-sm">Account</span>
                            <div className="flex items-center gap-2">
                                {wallet ? <Wallet className="w-4 h-4 text-gray-400" /> : <CreditCard className="w-4 h-4 text-gray-400" />}
                                <span className="font-medium text-black dark:text-white">
                                    {wallet?.name || asset?.name || 'Unknown Account'}
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-4">
                    <Button 
                        variant="outline" 
                        className="h-12 rounded-xl border-0 bg-white dark:bg-[#1C1C1E] text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 shadow-sm"
                        onClick={() => setIsDeleteDialogOpen(true)}
                    >
                        <Trash2 className="w-5 h-5 mr-2" />
                        Delete
                    </Button>
                    <Button 
                        variant="outline" 
                        className="h-12 rounded-xl border-0 bg-white dark:bg-[#1C1C1E] text-blue-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 shadow-sm"
                        disabled
                    >
                        <Edit2 className="w-5 h-5 mr-2" />
                        Edit
                    </Button>
                </div>
            </div>
        </DrawerContent>
        </Drawer>

        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
            <DialogContent className="glass-card sm:max-w-[425px] rounded-3xl border-0 shadow-2xl bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-2xl">
            <DialogHeader>
                <DialogTitle className="text-xl font-bold">Delete Transaction?</DialogTitle>
            </DialogHeader>
            <div className="py-4">
                <p className="text-gray-500 dark:text-gray-400">Are you sure you want to delete this transaction? This action cannot be undone.</p>
            </div>
            <DialogFooter className="gap-2 sm:gap-0">
                <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} className="rounded-xl h-12 text-lg border-0 bg-gray-100 dark:bg-gray-800">Cancel</Button>
                <Button onClick={handleDelete} className="bg-black hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-200 text-white dark:text-black rounded-xl h-12 text-lg font-semibold shadow-lg">Delete</Button>
            </DialogFooter>
            </DialogContent>
        </Dialog>
    </>
  )
}
