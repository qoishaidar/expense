'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Check, Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useMediaQuery } from '@/hooks/use-media-query'
import { useHaptic } from '@/hooks/use-haptic'

interface Category {
  id: string
  name: string
  icon: string
  type: 'income' | 'expense'
  group?: string
}

interface CategorySelectorProps {
  categories: Category[]
  selectedCategory: string
  onSelect: (category: string) => void
  type: 'income' | 'expense' | 'transfer'
}

export function CategorySelector({ categories, selectedCategory, onSelect, type }: CategorySelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const isDesktop = useMediaQuery("(min-width: 768px)")
  const selectedCategoryObj = categories.find(c => c.name === selectedCategory)

  if (isDesktop) {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <button className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors shrink-0">
              <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-lg shrink-0">
                  {selectedCategoryObj ? selectedCategoryObj.icon : '🏷️'}
              </div>
              <span className={cn("text-sm font-medium truncate max-w-[100px] text-left", !selectedCategory && "text-gray-400")}>
                  {selectedCategory || "Category"}
              </span>
          </button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[500px] bg-[#F2F2F7] dark:bg-[#000000] p-0 gap-0 overflow-hidden border-0 shadow-2xl rounded-[32px]">
            <CategoryList 
                categories={categories} 
                selectedCategory={selectedCategory} 
                onSelect={(cat) => {
                    onSelect(cat)
                    setIsOpen(false)
                }}
                type={type}
                onClose={() => setIsOpen(false)}
            />
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        <button className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors shrink-0">
            <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-lg shrink-0">
                {selectedCategoryObj ? selectedCategoryObj.icon : '🏷️'}
            </div>
            <span className={cn("text-sm font-medium truncate max-w-[100px] text-left", !selectedCategory && "text-gray-400")}>
                {selectedCategory || "Category"}
            </span>
        </button>
      </DrawerTrigger>
      <DrawerContent className="bg-[#F2F2F7] dark:bg-[#000000] max-h-[85vh] rounded-t-[32px]">
        <div className="sr-only">
            <DrawerTitle>Select Category</DrawerTitle>
        </div>
        <CategoryList 
            categories={categories} 
            selectedCategory={selectedCategory} 
            onSelect={(cat) => {
                onSelect(cat)
                setIsOpen(false)
            }}
            type={type}
            onClose={() => setIsOpen(false)}
            isDrawer
        />
      </DrawerContent>
    </Drawer>
  )
}

function CategoryList({ 
    categories, 
    selectedCategory, 
    onSelect, 
    type,
    onClose,
    isDrawer = false
}: CategorySelectorProps & { onClose: () => void, isDrawer?: boolean }) {
  const [searchQuery, setSearchQuery] = useState('')
  const { vibrate } = useHaptic()

  const filteredCategories = categories.filter(c => 
    c.type === type && 
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const groups = Array.from(new Set(filteredCategories.map(c => c.group || 'Other')))

  return (
    <div className={cn("flex flex-col h-full", isDrawer ? "max-h-[85vh]" : "")}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-black/50 backdrop-blur-xl sticky top-0 z-10">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Select Category</h2>
                {!isDrawer && (
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                )}
            </div>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input 
                    placeholder="Search categories..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 bg-gray-100 dark:bg-gray-900 border-0 rounded-xl h-10"
                />
            </div>
        </div>
        
        <div className="p-4 overflow-y-auto space-y-6 flex-1">
            {groups.map(group => {
                const groupCategories = filteredCategories.filter(c => (c.group || 'Other') === group)
                if (groupCategories.length === 0) return null

                return (
                    <div key={group}>
                        <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3 px-1">{group}</h3>
                        <div className="grid grid-cols-3 sm:grid-cols-3 gap-3">
                            {groupCategories.map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => {
                                        vibrate('light')
                                        onSelect(cat.name)
                                    }}
                                    className={cn(
                                        "flex flex-col items-center justify-center gap-2 p-4 rounded-2xl transition-all border",
                                        selectedCategory === cat.name 
                                            ? "bg-black dark:bg-white text-white dark:text-black border-transparent shadow-lg scale-[1.02]" 
                                            : "bg-white dark:bg-[#1C1C1E] text-gray-700 dark:text-gray-300 border-transparent hover:bg-gray-50 dark:hover:bg-gray-800"
                                    )}
                                >
                                    <span className="text-2xl">{cat.icon}</span>
                                    <span className="text-sm font-medium text-center leading-tight truncate w-full">{cat.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )
            })}
            
            {filteredCategories.length === 0 && (
                <div className="text-center py-10 text-gray-400">
                    <p>No categories found.</p>
                </div>
            )}
        </div>
    </div>
  )
}
