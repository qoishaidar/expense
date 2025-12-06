'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/context/AppContext'
import { Plus, PieChart, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { motion } from 'framer-motion'

export default function AssetPage() {
  const { assets, addAsset, formatCurrency, privacyMode, togglePrivacyMode } = useApp()
  const [isOpen, setIsOpen] = useState(false)
  const [newAsset, setNewAsset] = useState({ name: '', symbol: '', value: '', type: 'Stocks Card' })
  const router = useRouter()

  const dragStartPos = useRef({ x: 0, y: 0 })

  const handlePointerDown = (e: React.PointerEvent, asset: any) => {
    dragStartPos.current = { x: e.clientX, y: e.clientY }
  }

  const handlePointerUp = (e: React.PointerEvent, assetId: number) => {
    const distance = Math.sqrt(
      Math.pow(e.clientX - dragStartPos.current.x, 2) + 
      Math.pow(e.clientY - dragStartPos.current.y, 2)
    )
    
    // Only navigate if movement is less than 5 pixels (tap)
    if (distance < 5) {
      router.push(`/asset/${assetId}`)
    }
  }

  const handleAddClick = () => {
    setNewAsset({ name: '', symbol: '', value: '', type: 'Stocks Card' })
    setIsOpen(true)
  }

  const handleSubmit = () => {
    if (!newAsset.name || !newAsset.value) return
    
    addAsset({
      name: newAsset.name,
      symbol: newAsset.symbol || newAsset.name.substring(0, 3).toUpperCase(),
      value: parseFloat(newAsset.value),
      change: (Math.random() * 10) - 5,
      type: newAsset.type,
    })
    
    setNewAsset({ name: '', symbol: '', value: '', type: 'Stocks Card' })
    setIsOpen(false)
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-[#F2F2F7] dark:bg-[#000000] pb-24 relative"
    >
      <header className="pt-6 px-6 pb-4 sticky top-0 z-40 bg-[#F2F2F7]/80 dark:bg-[#000000]/80 backdrop-blur-xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-black dark:text-white">Assets</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Manage your assets</p>
          </div>
          <Button 
            onClick={handleAddClick}
            className="w-10 h-10 rounded-full bg-black dark:bg-white text-white dark:text-black p-0 shadow-lg hover:scale-105 transition-transform"
          >
            <Plus className="w-5 h-5" />
          </Button>
        </div>

        {/* Add Asset Dialog */}
        <div className="relative z-50">
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-[425px] bg-[#F2F2F7]/90 dark:bg-[#000000]/90 backdrop-blur-xl border-white/20 dark:border-white/10 rounded-[32px] p-6 shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold">Add New Asset</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name" className="text-xs font-medium uppercase text-gray-500">Asset Name</Label>
                  <Input 
                    id="name" 
                    value={newAsset.name} 
                    onChange={(e) => setNewAsset({...newAsset, name: e.target.value})}
                    placeholder="Qois Bank" 
                    className="bg-white/50 dark:bg-black/50 border-0 rounded-xl h-12 text-lg backdrop-blur-sm"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="value" className="text-xs font-medium uppercase text-gray-500">Current Value</Label>
                  <Input 
                    id="value" 
                    type="number"
                    value={newAsset.value} 
                    onChange={(e) => setNewAsset({...newAsset, value: e.target.value})}
                    placeholder="0" 
                    className="bg-white/50 dark:bg-black/50 border-0 rounded-xl h-12 text-lg font-mono backdrop-blur-sm"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="type" className="text-xs font-medium uppercase text-gray-500">Asset Type</Label>
                  <Select 
                    value={newAsset.type} 
                    onValueChange={(val) => setNewAsset({...newAsset, type: val})}
                  >
                    <SelectTrigger className="bg-white/50 dark:bg-black/50 border-0 rounded-xl h-12 text-lg backdrop-blur-sm">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-0 shadow-xl bg-white/90 dark:bg-[#1C1C1E]/90 backdrop-blur-xl">
                      <SelectItem value="Debit Card">Debit Card</SelectItem>
                      <SelectItem value="Credit Card">Credit Card</SelectItem>
                      <SelectItem value="Cash Card">Cash Card</SelectItem>
                      <SelectItem value="Stocks Card">Stocks Card</SelectItem>
                      <SelectItem value="Real Estate">Real Estate</SelectItem>
                      <SelectItem value="Company">Company</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleSubmit} className="w-full bg-black hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-200 text-white dark:text-black rounded-xl h-12 text-lg font-semibold shadow-lg">
                  Add Asset
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Dock Style Total Assets (Proportional) */}
        <div className="relative overflow-hidden bg-black dark:bg-white backdrop-blur-xl border border-white/20 dark:border-black/10 shadow-sm rounded-[26px] p-4 text-center transform hover:scale-[1.02] transition-all duration-500 group mb-6">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="flex items-center justify-center gap-2 mb-1">
            <p className="text-[10px] font-bold text-gray-400 dark:text-gray-600 uppercase tracking-[0.2em]">Total Assets</p>
            <button onClick={togglePrivacyMode} className="opacity-50 hover:opacity-100 transition-opacity">
              {privacyMode ? <EyeOff className="w-3.5 h-3.5 text-white dark:text-black" /> : <Eye className="w-3.5 h-3.5 text-white dark:text-black" />}
            </button>
          </div>
          <div className="flex items-center justify-center gap-3">
            <h2 className="text-3xl font-bold tracking-tight text-white dark:text-black drop-shadow-sm leading-tight" suppressHydrationWarning>
              {formatCurrency(assets.reduce((acc, curr) => acc + curr.value, 0))}
            </h2>
          </div>
        </div>
      </header>

      <div className="px-5 pb-20">
        <div className="grid grid-cols-2 gap-4">
          {assets.map((asset) => (
            <AssetItem 
              key={asset.id} 
              asset={asset} 
              handlePointerDown={handlePointerDown}
              handlePointerUp={handlePointerUp}
              formatCurrency={formatCurrency}
            />
          ))}
        </div>
      </div>
    </motion.div>
  )
}

function AssetItem({ asset, handlePointerDown, handlePointerUp, formatCurrency }: any) {
  return (
    <motion.div 
      whileTap={{ scale: 0.95 }}
      onPointerDown={(e) => handlePointerDown(e, asset)}
      onPointerUp={(e) => handlePointerUp(e, asset.id)}
      className="aspect-square bg-white/40 dark:bg-black/40 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-[22px] p-5 flex flex-col justify-between shadow-sm hover:bg-white/50 dark:hover:bg-black/50 group select-none cursor-pointer"
    >
      <div className="flex justify-between items-start gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-inner bg-black/5 dark:bg-white/10`}>
          <PieChart className={`w-5 h-5 text-black dark:text-white`} />
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 text-right">
            {asset.type}
          </span>
        </div>
      </div>
      
      <div>
        <p className="text-[13px] font-medium text-gray-500 dark:text-gray-400 line-clamp-1">{asset.name}</p>
        <p className="text-lg font-bold tracking-tight text-black dark:text-white">{formatCurrency(asset.value)}</p>
      </div>
    </motion.div>
  )
}
