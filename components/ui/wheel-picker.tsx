'use client'

import React, { useEffect, useState, useCallback, useRef } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { EmblaCarouselType } from 'embla-carousel'
import { cn } from '@/lib/utils'

interface WheelPickerProps {
  items: { value: string; label: string; icon?: string; group?: string }[]
  value: string
  onChange: (value: string) => void
  label?: string
}

const CIRCLE_DEGREES = 360
const WHEEL_ITEM_SIZE = 32
const WHEEL_ITEM_COUNT = 18
const WHEEL_ITEMS_IN_VIEW = 4

const WHEEL_RADIUS = WHEEL_ITEM_SIZE / 2 / Math.sin(Math.PI / WHEEL_ITEM_COUNT)

export function WheelPicker({ items, value, onChange, label }: WheelPickerProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    axis: 'y',
    dragFree: true,
    containScroll: false,
    watchSlides: false,
  })
  const [isScrolling, setIsScrolling] = useState(false)
  const rootNodeRef = useRef<HTMLDivElement>(null)
  const [selectedIndex, setSelectedIndex] = useState(0)

  // Find initial index
  useEffect(() => {
    const index = items.findIndex(item => item.value === value)
    if (index !== -1 && emblaApi) {
      emblaApi.scrollTo(index, true)
      setSelectedIndex(index)
    }
  }, [value, items, emblaApi])

  const onSelect = useCallback((emblaApi: EmblaCarouselType) => {
    const index = emblaApi.selectedScrollSnap()
    setSelectedIndex(index)
    const selectedItem = items[index]
    if (selectedItem) {
        onChange(selectedItem.value)
    }
  }, [items, onChange])

  useEffect(() => {
    if (!emblaApi) return

    emblaApi.on('select', onSelect)
    emblaApi.on('scroll', () => {
        setIsScrolling(true)
        // Update visuals manually for performance
        if (!rootNodeRef.current) return
        const engine = emblaApi.internalEngine()
        const scrollProgress = emblaApi.scrollProgress()
        const slides = emblaApi.slideNodes()
        const styles = rootNodeRef.current.style
        
        // Simple opacity/scale logic could go here if not using CSS 3D
    })
    emblaApi.on('settle', () => setIsScrolling(false))
    
    return () => {
        emblaApi.off('select', onSelect)
    }
  }, [emblaApi, onSelect])

  return (
    <div className="flex flex-col items-center justify-center relative h-[200px] w-full overflow-hidden perspective-500">
      {label && <div className="absolute top-0 left-0 right-0 text-center text-xs font-medium text-gray-400 z-10 bg-gradient-to-b from-white dark:from-[#1C1C1E] to-transparent pt-2 pb-4">{label}</div>}
      
      {/* Selection Highlight */}
      <div className="absolute top-1/2 left-0 right-0 h-[34px] -mt-[17px] bg-gray-100/50 dark:bg-white/10 rounded-lg pointer-events-none z-0" />

      <div className="h-full w-full flex items-center justify-center" ref={emblaRef}>
        <div className="h-full w-full flex flex-col items-center py-[calc(50%-17px)] perspective-500 transform-style-3d">
          {items.map((item, index) => {
            const isSelected = index === selectedIndex
            return (
              <div
                key={index}
                className={cn(
                  "flex items-center justify-center gap-2 h-[34px] w-full shrink-0 transition-all duration-200 cursor-pointer select-none",
                  isSelected ? "opacity-100 scale-100 font-semibold text-black dark:text-white" : "opacity-30 scale-90 text-gray-500"
                )}
                onClick={() => emblaApi?.scrollTo(index)}
              >
                {item.icon && <span className="text-xl">{item.icon}</span>}
                <span className="text-base">{item.label}</span>
              </div>
            )
          })}
        </div>
      </div>
      
      {/* Gradients for fade effect */}
      <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-white dark:from-[#1C1C1E] to-transparent pointer-events-none z-10" />
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white dark:from-[#1C1C1E] to-transparent pointer-events-none z-10" />
    </div>
  )
}
