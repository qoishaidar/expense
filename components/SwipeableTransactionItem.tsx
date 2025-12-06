'use client'

import { useState } from 'react'
import { motion, useAnimation, PanInfo } from 'framer-motion'
import { Trash2, ArrowUpRight, CreditCard, ArrowRightLeft, Pencil } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { format } from 'date-fns'

interface SwipeableTransactionItemProps {
  transaction: {
    id: number
    title: string
    date: string
    amount: number
    type: 'income' | 'expense' | 'transfer'
    category: string
  }

  isLast: boolean
  onEdit?: (transaction: any) => void
}

export function SwipeableTransactionItem({ transaction, isLast, onEdit }: SwipeableTransactionItemProps) {
  const { deleteTransaction, formatCurrency, categories } = useApp()
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const controls = useAnimation()

  const category = categories.find(c => c.name === transaction.category)

  const handleDragEnd = async (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -100) {
      // Swiped left enough to trigger delete
      setIsDeleteDialogOpen(true)
    } else if (info.offset.x > 100 && onEdit) {
      // Swiped right enough to trigger edit
      onEdit(transaction)
    }
    // Always animate back to center
    controls.start({ x: 0 })
  }

  const handleDelete = () => {
    deleteTransaction(transaction.id)
    setIsDeleteDialogOpen(false)
  }

  return (
    <>
      <div className="relative overflow-hidden">
        {/* Background Action (Edit) */}
        <div className="absolute inset-y-0 left-0 w-24 bg-blue-500 flex items-center justify-center z-0">
          <Pencil className="text-white w-6 h-6" />
        </div>

        {/* Background Action (Delete) */}
        <div className="absolute inset-y-0 right-0 w-24 bg-red-500 flex items-center justify-center z-0">
          <Trash2 className="text-white w-6 h-6" />
        </div>

        {/* Foreground Content */}
        <motion.div
          drag="x"
          dragConstraints={{ left: -100, right: 100 }}
          onDragEnd={handleDragEnd}
          animate={controls}
          className={`
            relative z-10 bg-white dark:bg-[#1C1C1E] swipe-ignore
            flex items-center justify-between p-4 active:bg-gray-50 dark:active:bg-gray-800 transition-colors cursor-pointer
            ${!isLast ? 'after:absolute after:bottom-0 after:left-[4.25rem] after:right-0 after:h-[1px] after:bg-gray-100 dark:after:bg-gray-800' : ''}
          `}
        >
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
              transaction.type === 'income' ? 'bg-green-100 dark:bg-green-900/30 text-green-600' : 
              transaction.type === 'transfer' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600' :
              'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
            }`}>
              {transaction.type === 'transfer' ? (
                <ArrowRightLeft className="w-5 h-5" />
              ) : category ? (
                <span className="text-xl">{category.icon}</span>
              ) : transaction.type === 'income' ? (
                <ArrowUpRight className="w-5 h-5" />
              ) : (
                <CreditCard className="w-5 h-5" />
              )}
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-[17px] text-black dark:text-white leading-snug">{transaction.title}</span>
              <span className="text-[14px] text-gray-500 dark:text-gray-400">
                {format(new Date(transaction.date), 'dd MMM')} • {format(new Date(transaction.date), 'HH:mm')}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-[17px] font-semibold ${transaction.type === 'income' ? 'text-green-600 dark:text-green-500' : 'text-black dark:text-white'}`}>
              {transaction.type === 'income' ? '+' : ''}{formatCurrency(transaction.amount)}
            </span>
          </div>
        </motion.div>
      </div>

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
