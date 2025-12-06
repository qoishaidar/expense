'use client'

import { motion, useAnimation, PanInfo } from 'framer-motion'
import { Trash2, Edit2 } from 'lucide-react'

interface SwipeableCategoryItemProps {
  category: {
    id: string
    name: string
    icon: string
    type: 'income' | 'expense'
  }
  onEdit: (category: any) => void
  onDelete: (id: string) => void
  disabled?: boolean
}

export function SwipeableCategoryItem({ category, onEdit, onDelete, disabled }: SwipeableCategoryItemProps) {
  const controls = useAnimation()

  const handleDragEnd = async (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const offset = info.offset.x
    const velocity = info.velocity.x

    if (offset < -100 || (offset < -50 && velocity < -500)) {
      // Swiped left enough to keep open
      controls.start({ x: -140 })
    } else {
      // Snap back
      controls.start({ x: 0 })
    }
  }

  return (
    <div className="relative overflow-hidden rounded-2xl">
      {/* Background Actions */}
      <div className="absolute inset-y-0 right-0 w-[140px] flex">
        <button 
          onClick={() => onEdit(category)}
          className="flex-1 bg-blue-500 flex items-center justify-center text-white transition-colors hover:bg-blue-600"
        >
          <Edit2 className="w-5 h-5" />
        </button>
        <button 
          onClick={() => onDelete(category.id)}
          className="flex-1 bg-red-500 flex items-center justify-center text-white transition-colors hover:bg-red-600"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      {/* Foreground Content */}
      <motion.div
        drag={disabled ? false : "x"}
        dragConstraints={{ left: -140, right: 0 }}
        dragElastic={0.1}
        onDragEnd={handleDragEnd}
        animate={controls}
        className="relative z-10 bg-white dark:bg-[#1C1C1E] swipe-ignore flex items-center justify-between p-4 active:bg-gray-50 dark:active:bg-white/5 transition-colors cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center text-xl shadow-inner pointer-events-none">
            {category.icon}
          </div>
          <span className="font-medium text-black dark:text-white pointer-events-none">{category.name}</span>
        </div>
      </motion.div>
    </div>
  )
}
