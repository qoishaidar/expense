'use client'

// Force rebuild for HMR

import { useState } from 'react'
import { useApp } from '@/context/AppContext'
import { ArrowLeft, Plus, Edit2, Trash2, ArrowUpDown, ChevronDown } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { SwipeableCategoryItem } from '@/components/SwipeableCategoryItem'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Reorder, AnimatePresence, motion } from 'framer-motion'

export default function CategoriesPage() {
  const router = useRouter()
  const { categories, addCategory, deleteCategory, updateCategory, reorderCategories } = useApp()
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryIcon, setNewCategoryIcon] = useState('')
  const [newCategoryGroup, setNewCategoryGroup] = useState('Daily')
  const [activeTab, setActiveTab] = useState<'expense' | 'income'>('expense')
  const [isAddingCategory, setIsAddingCategory] = useState(false)
  const [isReordering, setIsReordering] = useState(false)
  
  // Edit State
  const [editingCategory, setEditingCategory] = useState<any>(null)
  const [editName, setEditName] = useState('')
  const [editIcon, setEditIcon] = useState('')
  const [editGroup, setEditGroup] = useState('')

  const handleAddCategory = () => {
    if (!newCategoryName) return
    addCategory({
      name: newCategoryName,
      type: activeTab,
      icon: newCategoryIcon || '📄',
      group: newCategoryGroup
    })
    setNewCategoryName('')
    setNewCategoryIcon('')
    setNewCategoryGroup('Daily')
    setIsAddingCategory(false)
  }

  const handleEditClick = (category: any) => {
    if (isReordering) return
    setEditingCategory(category)
    setEditName(category.name)
    setEditIcon(category.icon)
    setEditGroup(category.group || 'Other')
  }
  // Swipe Logic for Tabs
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null)

  const handleTouchStart = (e: React.TouchEvent) => {
    // If swiping on a list item (which has its own swipe), don't trigger tab swipe
    // But we DO want to stop propagation to the global handler
    // e.stopPropagation() // This might be too aggressive if we want inner swipes to work
    setTouchStart({ x: e.touches[0].clientX, y: e.touches[0].clientY })
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart) return

    const touchEndX = e.changedTouches[0].clientX
    const touchEndY = e.changedTouches[0].clientY

    const deltaX = touchStart.x - touchEndX
    const deltaY = touchStart.y - touchEndY

    // Check if horizontal swipe
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
      if (deltaX > 0) {
        // Swipe Left -> Go to Income (if on Expense)
        if (activeTab === 'expense') setActiveTab('income')
      } else {
        // Swipe Right -> Go to Expense (if on Income)
        if (activeTab === 'income') setActiveTab('expense')
      }
    }
    setTouchStart(null)
  }

  return (
    <div 
      className="min-h-screen bg-white dark:bg-black pb-24 swipe-ignore"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Header */}
      <header className="pt-6 px-6 pb-2 sticky top-0 z-40 bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50 transition-all">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => router.back()}
              className="rounded-full hover:bg-black/5 dark:hover:bg-white/10"
            >
              <ArrowLeft className="w-6 h-6" />
            </Button>
            <h1 className="text-xl font-bold text-black dark:text-white">Manage Categories</h1>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsReordering(!isReordering)}
            className={cn(
              "rounded-full transition-colors",
              isReordering ? "bg-blue-500 text-white hover:bg-blue-600" : "hover:bg-black/5 dark:hover:bg-white/10"
            )}
          >
            <ArrowUpDown className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <div className="px-5 mt-6 space-y-8 max-w-2xl mx-auto">
        {/* Categories Group */}
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex bg-gray-100 dark:bg-white/10 p-1 rounded-full w-full">
                    <button
                        onClick={() => setActiveTab('expense')}
                        className={cn(
                            "flex-1 px-4 py-1.5 text-sm font-medium rounded-full transition-all duration-200",
                            activeTab === 'expense' 
                                ? "bg-white dark:bg-black text-black dark:text-white shadow-sm" 
                                : "text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white"
                        )}
                    >
                        Expense
                    </button>
                    <button
                        onClick={() => setActiveTab('income')}
                        className={cn(
                            "flex-1 px-4 py-1.5 text-sm font-medium rounded-full transition-all duration-200",
                            activeTab === 'income' 
                                ? "bg-white dark:bg-black text-black dark:text-white shadow-sm" 
                                : "text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white"
                        )}
                    >
                        Income
                    </button>
                </div>
            </div>

            <div className="space-y-6">
                {activeTab === 'expense' ? (
                  ['Daily', 'Need', 'Travelling', 'Reward', 'Other'].map(group => {
                    const groupCategories = categories.filter(c => c.type === 'expense' && (c.group === group || (!c.group && group === 'Other')))
                    if (groupCategories.length === 0) return null
                    
                    return (
                      <CategorySection 
                        key={group}
                        group={group}
                        categories={groupCategories}
                        isReordering={isReordering}
                        onReorder={(newOrder: any[]) => {
                          const otherCategories = categories.filter(c => !(c.type === 'expense' && (c.group === group || (!c.group && group === 'Other'))))
                          reorderCategories([...otherCategories, ...newOrder])
                        }}
                        onEdit={handleEditClick}
                        onDelete={deleteCategory}
                      />
                    )
                  })
                ) : (
                  <div className="p-6 rounded-[32px] bg-white/40 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-sm space-y-4">
                    <Reorder.Group 
                      axis="y" 
                      values={categories.filter(c => c.type === 'income')} 
                      onReorder={(newOrder) => {
                         const otherCategories = categories.filter(c => c.type !== 'income')
                         reorderCategories([...otherCategories, ...newOrder])
                      }}
                      className="space-y-4"
                    >
                      {categories.filter(c => c.type === 'income').map((c) => (
                          <Reorder.Item key={c.id} value={c} dragListener={isReordering}>
                            <div className="flex items-center gap-2">
                              <div className="flex-1">
                                <SwipeableCategoryItem 
                                    category={c} 
                                    onEdit={handleEditClick}
                                    onDelete={deleteCategory}
                                    disabled={isReordering}
                                />
                              </div>
                              {isReordering && (
                                <div className="cursor-grab active:cursor-grabbing p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                                  <div className="flex flex-col gap-[3px]">
                                    <div className="w-4 h-[2px] bg-current rounded-full" />
                                    <div className="w-4 h-[2px] bg-current rounded-full" />
                                    <div className="w-4 h-[2px] bg-current rounded-full" />
                                  </div>
                                </div>
                              )}
                            </div>
                          </Reorder.Item>
                      ))}
                    </Reorder.Group>
                  </div>
                )}
                
                {/* Add Category Row */}
                {isAddingCategory ? (
                    <div className="p-6 rounded-[32px] bg-white/40 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-sm space-y-4 animate-in fade-in slide-in-from-top-2">
                        <div className="flex items-center gap-3">
                            <Input 
                                value={newCategoryIcon}
                                onChange={(e) => setNewCategoryIcon(e.target.value)}
                                placeholder="Emoji"
                                className="w-[60px] bg-white/50 dark:bg-black/50 border-0 text-center text-xl focus-visible:ring-0 placeholder:text-gray-400 rounded-xl h-10"
                            />
                            <Input 
                                value={newCategoryName}
                                onChange={(e) => setNewCategoryName(e.target.value)}
                                placeholder="Category Name"
                                className="flex-1 bg-white/50 dark:bg-black/50 border-0 focus-visible:ring-0 placeholder:text-gray-400 rounded-xl h-10"
                                autoFocus
                                onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                            />
                        </div>
                        {activeTab === 'expense' && (
                          <Select value={newCategoryGroup} onValueChange={setNewCategoryGroup}>
                            <SelectTrigger className="w-full bg-white/50 dark:bg-black/50 border-0 rounded-xl h-10">
                              <SelectValue placeholder="Select Group" />
                            </SelectTrigger>
                            <SelectContent>
                              {['Daily', 'Need', 'Travelling', 'Reward', 'Other'].map(g => (
                                <SelectItem key={g} value={g}>{g}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                        <div className="flex gap-2">
                          <Button size="sm" onClick={handleAddCategory} disabled={!newCategoryName} className="flex-1 rounded-xl h-10">Add Category</Button>
                          <Button size="sm" variant="ghost" onClick={() => setIsAddingCategory(false)} className="rounded-xl h-10 px-4">Cancel</Button>
                        </div>
                    </div>
                ) : (
                    <button 
                        onClick={() => setIsAddingCategory(true)}
                        className="w-full flex items-center justify-center gap-2 py-4 rounded-[24px] border-2 border-dashed border-gray-200 dark:border-gray-800 text-gray-500 hover:text-blue-500 hover:border-blue-500/50 transition-all group"
                    >
                        <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center group-hover:bg-blue-500/10 transition-colors">
                            <Plus className="w-4 h-4" />
                        </div>
                        <span className="font-medium">Add New Category</span>
                    </button>
                )}
            </div>
        </div>

        {/* Edit Dialog */}
        <Dialog open={!!editingCategory} onOpenChange={(open) => !open && setEditingCategory(null)}>
            <DialogContent className="glass-card sm:max-w-[425px] rounded-3xl border-0 shadow-2xl bg-white/80 dark:bg-[#1C1C1E]/80 backdrop-blur-2xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold">Edit Category</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col gap-4 py-4">
                    <div className="flex gap-3 items-center">
                        <Input 
                            value={editIcon}
                            onChange={(e) => setEditIcon(e.target.value)}
                            placeholder="Emoji"
                            className="w-[70px] bg-white/50 dark:bg-black/50 border-0 text-center text-2xl focus-visible:ring-0 placeholder:text-gray-400 rounded-xl h-12"
                        />
                        <Input 
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            placeholder="Category Name"
                            className="flex-1 bg-white/50 dark:bg-black/50 border-0 focus-visible:ring-0 placeholder:text-gray-400 rounded-xl h-12 text-lg"
                        />
                    </div>
                    {editingCategory?.type === 'expense' && (
                        <Select value={editGroup} onValueChange={setEditGroup}>
                            <SelectTrigger className="w-full bg-white/50 dark:bg-black/50 border-0 rounded-xl h-12">
                                <SelectValue placeholder="Select Group" />
                            </SelectTrigger>
                            <SelectContent>
                                {['Daily', 'Need', 'Travelling', 'Reward', 'Other'].map(g => (
                                    <SelectItem key={g} value={g}>{g}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                </div>
                <DialogFooter>
                    <Button onClick={() => {
                        if (editingCategory) {
                             updateCategory(editingCategory.id, {
                                 name: editName,
                                 icon: editIcon,
                                 type: editingCategory.type,
                                 group: editGroup
                             })
                             setEditingCategory(null)
                        }
                    }} className="w-full rounded-xl h-12 text-lg font-semibold">
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}

function CategorySection({ group, categories, isReordering, onReorder, onEdit, onDelete }: any) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="space-y-3">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full px-4 group"
      >
        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider group-hover:text-black dark:group-hover:text-white transition-colors">{group}</h3>
        <ChevronDown className={cn("w-4 h-4 text-gray-400 transition-transform duration-200", !isOpen && "-rotate-90")} />
      </button>
      
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 rounded-[24px] bg-white/40 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-sm space-y-2">
              <Reorder.Group 
                axis="y" 
                values={categories} 
                onReorder={onReorder}
                className="space-y-2"
              >
                {categories.map((c: any) => (
                    <Reorder.Item key={c.id} value={c} dragListener={isReordering}>
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <SwipeableCategoryItem 
                              category={c} 
                              onEdit={onEdit}
                              onDelete={onDelete}
                              disabled={isReordering}
                          />
                        </div>
                        {isReordering && (
                          <div className="cursor-grab active:cursor-grabbing p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                            <div className="flex flex-col gap-[3px]">
                              <div className="w-4 h-[2px] bg-current rounded-full" />
                              <div className="w-4 h-[2px] bg-current rounded-full" />
                              <div className="w-4 h-[2px] bg-current rounded-full" />
                            </div>
                          </div>
                        )}
                      </div>
                    </Reorder.Item>
                ))}
              </Reorder.Group>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
