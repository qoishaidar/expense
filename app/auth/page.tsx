'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, ArrowRight, Loader2, Zap } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Image from 'next/image'

export default function AuthPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      router.push('/')
    } catch (err: any) {
      console.error("Login error:", err)
      setError(err.message || "Invalid login credentials")
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          },
        },
      })
      if (error) throw error
      
      if (data.user && !data.session) {
        setSuccess("Account created! Please check your email to confirm.")
      } else {
        setSuccess("Account created! Logging you in...")
        router.push('/')
      }
    } catch (err: any) {
      console.error("Register error:", err)
      setError(err.message || "Registration failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-start bg-white text-black p-4 pt-8 pb-12 sm:p-6 sm:justify-center overflow-y-auto relative selection:bg-black selection:text-white font-mono">
      {/* Background Grid Pattern */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:2rem_2rem] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Header */}
        <div className="text-center mb-4 sm:mb-8 space-y-4">
          <motion.div 
            initial={{ scale: 0.8, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 10 }}
            className="inline-block"
          >
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-none border-4 border-black bg-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
              <Image 
                src="/logo-v3.png" 
                alt="UANGKU Logo" 
                fill
                className="object-cover grayscale contrast-125"
              />
            </div>
          </motion.div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tighter uppercase italic">
            UANG-Q.
          </h1>
          <p className="text-xs sm:text-sm font-bold uppercase tracking-widest bg-black text-white inline-block px-2 py-1 transform -rotate-2">
            Money Management for the Real Ones
          </p>
        </div>

        {/* Card */}
        <div className="bg-white border-4 border-black p-6 sm:p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] sm:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] relative">
          {/* Decorative corner accents */}
          <div className="absolute top-2 left-2 w-2 h-2 bg-black" />
          <div className="absolute top-2 right-2 w-2 h-2 bg-black" />
          <div className="absolute bottom-2 left-2 w-2 h-2 bg-black" />
          <div className="absolute bottom-2 right-2 w-2 h-2 bg-black" />

          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 sm:mb-8 bg-transparent gap-4">
              <TabsTrigger 
                value="login" 
                className="rounded-none border-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-black data-[state=active]:text-white data-[state=active]:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] font-bold uppercase transition-all text-sm sm:text-base"
              >
                Login
              </TabsTrigger>
              <TabsTrigger 
                value="register" 
                className="rounded-none border-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-black data-[state=active]:text-white data-[state=active]:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] font-bold uppercase transition-all text-sm sm:text-base"
              >
                Sign Up
              </TabsTrigger>
            </TabsList>

            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 text-white text-sm font-bold text-center bg-black p-3 border-2 border-black shadow-[4px_4px_0px_0px_#ff0000]"
                >
                  ⚠️ {error}
                </motion.div>
              )}
              {success && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 text-black text-sm font-bold text-center bg-white p-3 border-2 border-black shadow-[4px_4px_0px_0px_#00ff00]"
                >
                  ✅ {success}
                </motion.div>
              )}
            </AnimatePresence>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4 sm:space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest">Email</label>
                  <Input 
                    type="email" 
                    placeholder="ur@email.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-10 sm:h-12 rounded-none bg-white border-2 border-black text-black text-base sm:text-lg focus:ring-0 focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all placeholder:text-gray-400"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest">Password</label>
                  <Input 
                    type="password" 
                    placeholder="••••••••" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-10 sm:h-12 rounded-none bg-white border-2 border-black text-black text-base sm:text-lg focus:ring-0 focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all placeholder:text-gray-400"
                    required
                  />
                </div>
                <Button 
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 sm:h-14 rounded-none bg-black hover:bg-white hover:text-black border-2 border-black text-white text-lg sm:text-xl font-black uppercase tracking-widest transition-all shadow-[4px_4px_0px_0px_rgba(100,100,100,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] mt-4"
                >
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "ENTER"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4 sm:space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest">Full Name</label>
                  <Input 
                    type="text" 
                    placeholder="Your Name" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-10 sm:h-12 rounded-none bg-white border-2 border-black text-black text-base sm:text-lg focus:ring-0 focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all placeholder:text-gray-400"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest">Email</label>
                  <Input 
                    type="email" 
                    placeholder="ur@email.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-10 sm:h-12 rounded-none bg-white border-2 border-black text-black text-base sm:text-lg focus:ring-0 focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all placeholder:text-gray-400"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest">Password</label>
                  <Input 
                    type="password" 
                    placeholder="••••••••" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-10 sm:h-12 rounded-none bg-white border-2 border-black text-black text-base sm:text-lg focus:ring-0 focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all placeholder:text-gray-400"
                    required
                  />
                </div>
                <Button 
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 sm:h-14 rounded-none bg-white hover:bg-black hover:text-white border-2 border-black text-black text-lg sm:text-xl font-black uppercase tracking-widest transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] mt-4"
                >
                  {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "JOIN US"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          {/* Footer inside the card as requested "di bagian bawah form login" */}
          <div className="mt-6 sm:mt-8 pt-6 border-t-2 border-black text-center">
            <p className="text-xs font-bold uppercase tracking-widest">
              secured by <span className="bg-black text-white px-1">QQO</span>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
