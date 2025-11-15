'use client'

import { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useRouter } from 'next/navigation'

export default function CriarEquipaPage() {
  const [teamName, setTeamName] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  const handleCreateTeam = async () => {
    const { data: user } = await supabase.auth.getUser()
    if (!user?.user) {
      setError('Precisas de estar autenticado.')
      return
    }

    const { error } = await supabase.from('teams').insert({
      name: teamName,
      leader_id: user.user.id
    })

    if (error) {
      setError(error.message)
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 to-green-100 px-4">
      <div className="bg-white p-10 rounded-xl shadow-lg max-w-md w-full">
        <h2 className="text-3xl font-bold mb-6 text-center text-blue-700">🚩 Criar Equipa</h2>
        <input
          type="text"
          placeholder="Nome da equipa"
          className="w-full px-4 py-3 bg-white text-gray-900 placeholder-gray-500 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
        />
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        <button
          onClick={handleCreateTeam}
          className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          Criar Equipa
        </button>
      </div>
    </div>
  )
}
