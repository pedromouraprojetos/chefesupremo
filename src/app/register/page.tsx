'use client'

import { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useRouter } from 'next/navigation'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  const handleRegister = async () => {
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) {
      setError(error.message)
    } else {
      router.push('/login')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-100 to-blue-100 px-4">
      <div className="bg-white p-10 rounded-xl shadow-lg max-w-md w-full animate-fade-in">
        <h2 className="text-3xl font-bold mb-6 text-center text-green-700">🌲 Registar na Missão</h2>

        <div className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            className="w-full px-4 py-3 bg-white text-gray-900 placeholder-gray-500 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            />

            <input
            type="password"
            placeholder="Password"
            className="w-full px-4 py-3 bg-white text-gray-900 placeholder-gray-500 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            />

          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            onClick={handleRegister}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition"
          >
            Registar
          </button>
        </div>

        <p className="text-center text-sm mt-6 text-gray-700">
          Já tens conta?{' '}
          <a href="/login" className="text-green-600 font-medium underline hover:text-green-800">
            Entrar aqui
          </a>
        </p>
      </div>
    </div>
  )
}
