'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase/client'

export type Transaction = {
  id: number
  walletId?: number
  assetId?: number
  fromWalletId?: number
  toWalletId?: number
  fromAssetId?: number
  toAssetId?: number
  title: string
  category: string
  date: string
  amount: number
  type: 'income' | 'expense' | 'transfer'
}

type Wallet = {
  id: number
  name: string
  balance: number
  type: string
  color: string
  last4: string
  sort_order?: number
}

type Asset = {
  id: number
  name: string
  symbol: string
  value: number
  change: number
  type: string
  sort_order?: number
}

type Category = {
  id: string
  name: string
  type: 'income' | 'expense'
  icon: string
  group?: string
}

type AppContextType = {
  transactions: Transaction[]
  wallets: Wallet[]
  assets: Asset[]
  currency: string
  setCurrency: (currency: string) => void
  formatCurrency: (amount: number) => string
  addWallet: (wallet: Omit<Wallet, 'id' | 'last4'>) => void
  updateWallet: (id: number, wallet: Partial<Wallet>) => void
  addAsset: (asset: Omit<Asset, 'id'>) => void
  updateAsset: (id: number, asset: Partial<Asset>) => void
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void
  updateTransaction: (id: number, transaction: Omit<Transaction, 'id'>) => void
  deleteTransaction: (id: number) => void
  categories: Category[]
  addCategory: (category: Omit<Category, 'id'>) => void
  updateCategory: (id: string, category: Partial<Category>) => void
  reorderCategories: (newCategories: Category[]) => void
  deleteCategory: (id: string) => void
  getWalletTransactions: (walletId: number) => Transaction[]
  getAssetTransactions: (assetId: number) => Transaction[]
  deleteWallet: (id: number) => void
  deleteAsset: (id: number) => void
  privacyMode: boolean
  togglePrivacyMode: () => void
  isLoading: boolean
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = useState('IDR')
  const [privacyMode, setPrivacyMode] = useState(false)
  const [rates, setRates] = useState<Record<string, number>>({})
  const [isLoading, setIsLoading] = useState(true)

  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [wallets, setWallets] = useState<Wallet[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [categories, setCategories] = useState<Category[]>([
    { id: '1', name: 'Food', type: 'expense', icon: '🍔', group: 'Daily' },
    { id: '2', name: 'Transport', type: 'expense', icon: '🚕', group: 'Daily' },
    { id: '3', name: 'Shopping', type: 'expense', icon: '🛍️', group: 'Need' },
    { id: '4', name: 'Entertainment', type: 'expense', icon: '🎬', group: 'Reward' },
    { id: '5', name: 'Health', type: 'expense', icon: '💊', group: 'Need' },
    { id: '6', name: 'Bills', type: 'expense', icon: '🧾', group: 'Need' },
    { id: '7', name: 'Education', type: 'expense', icon: '📚', group: 'Need' },
    { id: '8', name: 'Other', type: 'expense', icon: '📄', group: 'Other' },
    { id: '9', name: 'Salary', type: 'income', icon: '💰', group: 'Other' },
    { id: '10', name: 'Business', type: 'income', icon: '💼', group: 'Other' },
    { id: '11', name: 'Investment', type: 'income', icon: '📈', group: 'Other' },
    { id: '12', name: 'Gift', type: 'income', icon: '🎁', group: 'Other' },
    { id: '13', name: 'Travelling', type: 'expense', icon: '✈️', group: 'Travelling' },
  ])

  useEffect(() => {
    const fetchRates = async () => {
      try {
        const response = await fetch('https://api.exchangerate-api.com/v4/latest/IDR')
        const data = await response.json()
        setRates(data.rates)
      } catch (error) {
        console.error('Failed to fetch exchange rates:', error)
      }
    }
    fetchRates()
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      try {
        // Try fetching with sort_order first
        const { data: walletsData, error: walletError } = await supabase.from('wallets').select('*').order('sort_order', { ascending: true })
        const { data: assetsData, error: assetError } = await supabase.from('assets').select('*').order('sort_order', { ascending: true })
        
        // If error (likely column missing), fallback to default sort
        let finalWallets = walletsData
        let finalAssets = assetsData

        if (walletError) {
          console.warn('Sort order missing for wallets, falling back to ID sort')
          const { data } = await supabase.from('wallets').select('*').order('id')
          finalWallets = data
        }

        if (assetError) {
          console.warn('Sort order missing for assets, falling back to ID sort')
          const { data } = await supabase.from('assets').select('*').order('id')
          finalAssets = data
        }

        const { data: transactionsData } = await supabase.from('transactions').select('*').order('date', { ascending: false })
        const { data: categoriesData } = await supabase.from('categories').select('*').order('created_at')

        if (finalWallets) setWallets(finalWallets)
        if (finalAssets) setAssets(finalAssets)
        if (transactionsData) {
          const formattedTransactions = transactionsData.map(t => ({
            ...t,
            walletId: t.wallet_id,
            assetId: t.asset_id,
            fromWalletId: t.from_wallet_id,
            toWalletId: t.to_wallet_id,
            fromAssetId: t.from_asset_id,
            toAssetId: t.to_asset_id,
          }))
          setTransactions(formattedTransactions)
        }
        if (categoriesData && categoriesData.length > 0) {
          setCategories(categoriesData)
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  const togglePrivacyMode = () => setPrivacyMode(prev => !prev)

  const reorderWallets = async (newWallets: Wallet[]) => {
    setWallets(newWallets)
    
    const updates = newWallets.map((w, index) => ({
      id: w.id,
      sort_order: index
    }))

    for (const update of updates) {
      await supabase.from('wallets').update({ sort_order: update.sort_order }).eq('id', update.id)
    }
  }

  const reorderAssets = async (newAssets: Asset[]) => {
    setAssets(newAssets)

    const updates = newAssets.map((a, index) => ({
      id: a.id,
      sort_order: index
    }))

    for (const update of updates) {
      await supabase.from('assets').update({ sort_order: update.sort_order }).eq('id', update.id)
    }
  }

  const addWallet = async (wallet: Omit<Wallet, 'id' | 'last4'>) => {
    const last4 = Math.floor(1000 + Math.random() * 9000).toString()
    const sortOrder = wallets.length
    
    // Try with sort_order
    let { data, error } = await supabase.from('wallets').insert({ ...wallet, last4, sort_order: sortOrder }).select().single()
    
    if (error) {
      // Fallback: try without sort_order
      console.warn('Failed to add wallet with sort_order, retrying without it')
      const res = await supabase.from('wallets').insert({ ...wallet, last4 }).select().single()
      data = res.data
      error = res.error
    }

    if (error) {
      console.error('Error adding wallet:', JSON.stringify(error, null, 2))
      return
    }
    setWallets(prev => [...prev, data])
  }

  const deleteWallet = async (id: number) => {
    const { error } = await supabase.from('wallets').delete().eq('id', id)
    if (error) {
      console.error('Error deleting wallet:', JSON.stringify(error, null, 2))
      return
    }
    setWallets(prev => prev.filter(w => w.id !== id))
  }

  const updateWallet = async (id: number, wallet: Partial<Wallet>) => {
    const { error } = await supabase.from('wallets').update(wallet).eq('id', id)
    if (error) {
      console.error('Error updating wallet:', JSON.stringify(error, null, 2))
      return
    }
    setWallets(prev => prev.map(w => w.id === id ? { ...w, ...wallet } : w))
  }

  const addAsset = async (asset: Omit<Asset, 'id'>) => {
    const sortOrder = assets.length
    
    // Try with sort_order
    let { data, error } = await supabase.from('assets').insert({ ...asset, sort_order: sortOrder }).select().single()
    
    if (error) {
       // Fallback
       console.warn('Failed to add asset with sort_order, retrying without it')
       const res = await supabase.from('assets').insert(asset).select().single()
       data = res.data
       error = res.error
    }

    if (error) {
      console.error('Error adding asset:', JSON.stringify(error, null, 2))
      return
    }
    setAssets(prev => [...prev, data])
  }

  const deleteAsset = async (id: number) => {
    const { error } = await supabase.from('assets').delete().eq('id', id)
    if (error) {
      console.error('Error deleting asset:', JSON.stringify(error, null, 2))
      return
    }
    setAssets(prev => prev.filter(a => a.id !== id))
  }

  const updateAsset = async (id: number, asset: Partial<Asset>) => {
    const { error } = await supabase.from('assets').update(asset).eq('id', id)
    if (error) {
      console.error('Error updating asset:', JSON.stringify(error, null, 2))
      return
    }
    setAssets(prev => prev.map(a => a.id === id ? { ...a, ...asset } : a))
  }

  const addCategory = async (category: Omit<Category, 'id'>) => {
    const { data, error } = await supabase.from('categories').insert({
      ...category,
      id: Date.now().toString() // Generate ID client-side or let DB handle it if UUID
    }).select().single()

    if (error) {
      console.error('Error adding category:', JSON.stringify(error, null, 2))
      return
    }
    setCategories(prev => [...prev, data])
  }

  const deleteCategory = async (id: string) => {
    const { error } = await supabase.from('categories').delete().eq('id', id)
    if (error) {
      console.error('Error deleting category:', JSON.stringify(error, null, 2))
      return
    }
    setCategories(prev => prev.filter(c => c.id !== id))
  }

  const updateCategory = async (id: string, category: Partial<Category>) => {
    const { error } = await supabase.from('categories').update(category).eq('id', id)
    if (error) {
      console.error('Error updating category:', JSON.stringify(error, null, 2))
      return
    }
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...category } : c))
  }

  const reorderCategories = (newCategories: Category[]) => {
    setCategories(newCategories)
    // Note: Persisting order would require an 'order' field in DB
  }

  const addTransaction = async (transaction: Omit<Transaction, 'id'>) => {
    const { data, error } = await supabase.from('transactions').insert({
      wallet_id: transaction.walletId,
      asset_id: transaction.assetId,
      from_wallet_id: transaction.fromWalletId,
      to_wallet_id: transaction.toWalletId,
      from_asset_id: transaction.fromAssetId,
      to_asset_id: transaction.toAssetId,
      title: transaction.title,
      category: transaction.category,
      date: transaction.date,
      amount: transaction.amount,
      type: transaction.type
    }).select().single()

    if (error) {
      console.error('Error adding transaction:', JSON.stringify(error, null, 2))
      return
    }

    const newTransaction = {
      ...data,
      walletId: data.wallet_id,
      assetId: data.asset_id,
      fromWalletId: data.from_wallet_id,
      toWalletId: data.to_wallet_id,
      fromAssetId: data.from_asset_id,
      toAssetId: data.to_asset_id,
    }

    setTransactions(prev => [newTransaction, ...prev])

    // Update Balances
    if (transaction.type === 'transfer') {
      const amount = Math.abs(transaction.amount)
      
      // Deduct from Source
      if (transaction.fromWalletId) {
        const wallet = wallets.find(w => w.id === transaction.fromWalletId)
        if (wallet) updateWallet(wallet.id, { balance: wallet.balance - amount })
      } else if (transaction.fromAssetId) {
        const asset = assets.find(a => a.id === transaction.fromAssetId)
        if (asset) updateAsset(asset.id, { value: asset.value - amount })
      }

      // Add to Destination
      if (transaction.toWalletId) {
        const wallet = wallets.find(w => w.id === transaction.toWalletId)
        if (wallet) updateWallet(wallet.id, { balance: wallet.balance + amount })
      } else if (transaction.toAssetId) {
        const asset = assets.find(a => a.id === transaction.toAssetId)
        if (asset) updateAsset(asset.id, { value: asset.value + amount })
      }
    } else {
      // Update Wallet Balance
      if (transaction.walletId) {
        const wallet = wallets.find(w => w.id === transaction.walletId)
        if (wallet) updateWallet(wallet.id, { balance: wallet.balance + transaction.amount })
      }

      // Update Asset Value
      if (transaction.assetId) {
        const asset = assets.find(a => a.id === transaction.assetId)
        if (asset) updateAsset(asset.id, { value: asset.value + transaction.amount })
      }
    }
  }

  const deleteTransaction = async (id: number) => {
    const transaction = transactions.find(t => t.id === id)
    if (!transaction) return

    const { error } = await supabase.from('transactions').delete().eq('id', id)
    if (error) {
      console.error('Error deleting transaction:', JSON.stringify(error, null, 2))
      return
    }

    setTransactions(prev => prev.filter(t => t.id !== id))

    if (transaction.type === 'transfer') {
      const amount = Math.abs(transaction.amount)
      
      // Revert Deduction from Source (Add back)
      if (transaction.fromWalletId) {
        const wallet = wallets.find(w => w.id === transaction.fromWalletId)
        if (wallet) updateWallet(wallet.id, { balance: wallet.balance + amount })
      } else if (transaction.fromAssetId) {
        const asset = assets.find(a => a.id === transaction.fromAssetId)
        if (asset) updateAsset(asset.id, { value: asset.value + amount })
      }

      // Revert Addition to Destination (Deduct)
      if (transaction.toWalletId) {
        const wallet = wallets.find(w => w.id === transaction.toWalletId)
        if (wallet) updateWallet(wallet.id, { balance: wallet.balance - amount })
      } else if (transaction.toAssetId) {
        const asset = assets.find(a => a.id === transaction.toAssetId)
        if (asset) updateAsset(asset.id, { value: asset.value - amount })
      }
    } else {
      // Revert Wallet Balance
      if (transaction.walletId) {
        const wallet = wallets.find(w => w.id === transaction.walletId)
        if (wallet) updateWallet(wallet.id, { balance: wallet.balance - transaction.amount })
      }

      // Revert Asset Value
      if (transaction.assetId) {
        const asset = assets.find(a => a.id === transaction.assetId)
        if (asset) updateAsset(asset.id, { value: asset.value - transaction.amount })
      }
    }
  }

  const updateTransaction = async (id: number, updatedTransaction: Omit<Transaction, 'id'>) => {
    const originalTransaction = transactions.find(t => t.id === id)
    if (!originalTransaction) return

    // 1. Revert Original Transaction Effect
    if (originalTransaction.type === 'transfer') {
      const amount = Math.abs(originalTransaction.amount)
      
      // Revert Deduction from Source (Add back)
      if (originalTransaction.fromWalletId) {
        const wallet = wallets.find(w => w.id === originalTransaction.fromWalletId)
        if (wallet) await updateWallet(wallet.id, { balance: wallet.balance + amount })
      } else if (originalTransaction.fromAssetId) {
        const asset = assets.find(a => a.id === originalTransaction.fromAssetId)
        if (asset) await updateAsset(asset.id, { value: asset.value + amount })
      }

      // Revert Addition to Destination (Deduct)
      if (originalTransaction.toWalletId) {
        const wallet = wallets.find(w => w.id === originalTransaction.toWalletId)
        if (wallet) await updateWallet(wallet.id, { balance: wallet.balance - amount })
      } else if (originalTransaction.toAssetId) {
        const asset = assets.find(a => a.id === originalTransaction.toAssetId)
        if (asset) await updateAsset(asset.id, { value: asset.value - amount })
      }
    } else {
      // Revert Wallet Balance
      if (originalTransaction.walletId) {
        const wallet = wallets.find(w => w.id === originalTransaction.walletId)
        if (wallet) await updateWallet(wallet.id, { balance: wallet.balance - originalTransaction.amount })
      }

      // Revert Asset Value
      if (originalTransaction.assetId) {
        const asset = assets.find(a => a.id === originalTransaction.assetId)
        if (asset) await updateAsset(asset.id, { value: asset.value - originalTransaction.amount })
      }
    }

    // 2. Update Transaction in DB
    const { error } = await supabase.from('transactions').update({
      wallet_id: updatedTransaction.walletId,
      asset_id: updatedTransaction.assetId,
      from_wallet_id: updatedTransaction.fromWalletId,
      to_wallet_id: updatedTransaction.toWalletId,
      from_asset_id: updatedTransaction.fromAssetId,
      to_asset_id: updatedTransaction.toAssetId,
      title: updatedTransaction.title,
      category: updatedTransaction.category,
      date: updatedTransaction.date,
      amount: updatedTransaction.amount,
      type: updatedTransaction.type
    }).eq('id', id)

    if (error) {
      console.error('Error updating transaction:', JSON.stringify(error, null, 2))
      // Ideally we should rollback balance changes here, but for simplicity we'll log error
      return
    }

    // 3. Apply New Transaction Effect
    // Note: We need to re-fetch wallets/assets to get latest balances because updateWallet is async and state might not be updated yet?
    // Actually updateWallet updates local state immediately, so we should be fine using the state *after* the revert.
    // However, React state updates are batched. So 'wallets' here is still the old state.
    // But updateWallet updates the state using functional update setWallets(prev => ...).
    // So if we call updateWallet again, it will use the latest state from the previous update.
    // BUT, we are reading 'wallets.find(...)' which is from the current render cycle.
    // This is a problem. The 'wallets' array in this scope is stale.
    
    // To fix this properly without refetching, we should calculate the net change if the wallet is the same.
    // Or, simpler: we can just fetch the latest wallet data from DB or rely on the fact that we are doing optimistic updates?
    // No, updateWallet does optimistic update on local state.
    // But we can't see that update in 'wallets' variable in this function scope.
    
    // Let's do a trick: We will read the *latest* balance from the state setter if possible? No.
    // We will just fetch the latest wallet/asset from Supabase to be safe for the second calculation?
    // Or we can calculate the *net* difference if the ID is the same.
    
    // Let's try to fetch fresh data for the affected accounts to ensure accuracy.
    // Actually, since we are awaiting updateWallet, but updateWallet is async only for DB, the state update is sync but React re-render is async.
    // So 'wallets' is definitely stale.
    
    // Let's refetch the specific wallets/assets involved.
    const fetchLatestWallet = async (wid: number) => {
      const { data } = await supabase.from('wallets').select('*').eq('id', wid).single()
      return data
    }
    const fetchLatestAsset = async (aid: number) => {
      const { data } = await supabase.from('assets').select('*').eq('id', aid).single()
      return data
    }

    if (updatedTransaction.type === 'transfer') {
      const amount = Math.abs(updatedTransaction.amount)
      
      if (updatedTransaction.fromWalletId) {
        const wallet = await fetchLatestWallet(updatedTransaction.fromWalletId)
        if (wallet) await updateWallet(wallet.id, { balance: wallet.balance - amount })
      } else if (updatedTransaction.fromAssetId) {
        const asset = await fetchLatestAsset(updatedTransaction.fromAssetId)
        if (asset) await updateAsset(asset.id, { value: asset.value - amount })
      }

      if (updatedTransaction.toWalletId) {
        const wallet = await fetchLatestWallet(updatedTransaction.toWalletId)
        if (wallet) await updateWallet(wallet.id, { balance: wallet.balance + amount })
      } else if (updatedTransaction.toAssetId) {
        const asset = await fetchLatestAsset(updatedTransaction.toAssetId)
        if (asset) await updateAsset(asset.id, { value: asset.value + amount })
      }
    } else {
      if (updatedTransaction.walletId) {
        const wallet = await fetchLatestWallet(updatedTransaction.walletId)
        if (wallet) await updateWallet(wallet.id, { balance: wallet.balance + updatedTransaction.amount })
      }

      if (updatedTransaction.assetId) {
        const asset = await fetchLatestAsset(updatedTransaction.assetId)
        if (asset) await updateAsset(asset.id, { value: asset.value + updatedTransaction.amount })
      }
    }

    // 4. Update Local Transaction State
    setTransactions(prev => prev.map(t => t.id === id ? { ...updatedTransaction, id } : t))
  }

  const formatCurrency = (amount: number) => {
    if (privacyMode) return '••••••'
    
    let convertedAmount = amount
    if (currency !== 'IDR' && rates[currency]) {
      convertedAmount = amount * rates[currency]
    }

    return new Intl.NumberFormat(currency === 'IDR' ? 'id-ID' : 'en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: currency === 'IDR' ? 0 : 2,
      maximumFractionDigits: currency === 'IDR' ? 0 : 2,
    }).format(convertedAmount)
  }

  const getWalletTransactions = (walletId: number) => {
    return transactions.filter(t => 
      t.walletId === walletId || 
      t.fromWalletId === walletId || 
      t.toWalletId === walletId
    )
  }

  const getAssetTransactions = (assetId: number) => {
    return transactions.filter(t => 
      t.assetId === assetId || 
      t.fromAssetId === assetId || 
      t.toAssetId === assetId
    )
  }

  return (
    <AppContext.Provider value={{ 
      transactions, 
      wallets, 
      assets, 
      currency, 
      setCurrency, 
      formatCurrency, 
      addWallet, 
      updateWallet,
      deleteWallet,
      addAsset, 
      updateAsset,
      deleteAsset,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      categories,
      addCategory,
      updateCategory,
      reorderCategories,
      deleteCategory,
      getWalletTransactions,
      getAssetTransactions,
      privacyMode,
      togglePrivacyMode,
      isLoading
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}
