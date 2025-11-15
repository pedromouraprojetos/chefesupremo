'use client'

import { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  const handleLogin = async () => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
      return
    }

    const userId = data?.user?.id
    if (!userId) return

    // 🚨 Se for o admin, vai direto para o painel de administração
    if (email === 'admin@admin.com') {
      router.push('/admin')
      return
    }

    // Verifica se o utilizador já tem equipa
    const { data: teamData } = await supabase
      .from('teams')
      .select('id')
      .eq('leader_id', userId)
      .single()

    if (teamData) {
      router.push('/dashboard')
    } else {
      router.push('/criar-equipa')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-100 to-yellow-200 px-4">
      <div className="bg-white p-10 rounded-xl shadow-lg max-w-md w-full animate-fade-in">
        <h2 className="text-3xl font-bold mb-6 text-center text-orange-700">🔥 Entrar na Missão</h2>

        <div className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            className="w-full px-4 py-3 bg-white text-gray-900 placeholder-gray-500 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full px-4 py-3 bg-white text-gray-900 placeholder-gray-500 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            onClick={handleLogin}
            className="w-full bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700 transition"
          >
            Entrar
          </button>
        </div>

        <p className="text-center text-sm mt-6 text-gray-700">
          Ainda não tens conta?{' '}
          <a href="/register" className="text-orange-600 font-medium underline hover:text-orange-800">
            Regista-te aqui
          </a>
        </p>
      </div>
    </div>
  )
}
