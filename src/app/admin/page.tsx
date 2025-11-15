'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'

type Team = {
  id: string
  name: string
}

type Bonus = {
  id: string
  name: string
  effect: string
  duration_minutes: number
}

type ActiveBonus = {
  id: string
  bonus_id: string
  team_id: string
  activated_at: string
  expires_at: string
  effect: string
  bonus: Bonus
}

export default function AdminDashboard() {
  const [teams, setTeams] = useState<Team[]>([])
  const [activeBonuses, setActiveBonuses] = useState<ActiveBonus[]>([])
  const [sales, setSales] = useState<{ team_id: string }[]>([])
  const [showRanking, setShowRanking] = useState(true)
  const [settingsId, setSettingsId] = useState<string | null>(null) // ✅ guardar id da linha settings

  useEffect(() => {
    const fetchData = async () => {
      const { data: teamData } = await supabase.from('teams').select('id, name')
      const { data: bonusesData } = await supabase
        .from('active_bonuses')
        .select('*, bonus:bonuses(*)')
      const { data: salesData } = await supabase.from('sales').select('team_id')
      const { data: settingsData } = await supabase
        .from('settings')
        .select('id, show_ranking')
        .limit(1)
        .single()

      setTeams(teamData || [])
      setActiveBonuses(bonusesData || [])
      setSales(salesData || [])
      setShowRanking(settingsData?.show_ranking ?? true)
      setSettingsId(settingsData?.id || null) // ✅ guardar id
    }

    fetchData()
  }, [])

  const toggleRanking = async () => {
    const newValue = !showRanking
    setShowRanking(newValue)

    if (!settingsId) return

    const { error } = await supabase
      .from('settings')
      .update({ show_ranking: newValue })
      .eq('id', settingsId)

    if (error) {
      console.error('Erro ao atualizar settings:', error.message)
    }
  }

  const getTeamBonuses = (teamId: string) =>
    activeBonuses.filter((b) => b.team_id === teamId)

  const getSalesCount = (teamId: string) =>
    sales.filter((s) => s.team_id === teamId).length

  const formatTimeLeft = (expiresAt: string) => {
    const now = new Date()
    const expires = new Date(expiresAt)
    const diff = Math.max(0, expires.getTime() - now.getTime())
    const minutes = Math.floor(diff / 60000)
    const seconds = Math.floor((diff % 60000) / 1000)
    return `${minutes}m ${seconds}s`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-300 p-8">
      <h1 className="text-4xl font-bold text-center text-gray-800 mb-10">📊 Painel do Administrador</h1>

      {/* ✅ Botão para ativar/desativar ranking global */}
      <div className="flex justify-center mb-6">
        <button
          onClick={toggleRanking}
          className="px-6 py-2 bg-purple-600 text-white rounded-lg shadow hover:bg-purple-700 transition"
        >
          {showRanking ? '🔒 Ocultar Classificação aos Users' : '📈 Mostrar Classificação aos Users'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {teams.map((team) => (
          <div key={team.id} className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-purple-700 mb-2">{team.name}</h2>
            <p className="text-sm text-gray-700 mb-4">
              📦 Calendários vendidos: <span className="font-bold">{getSalesCount(team.id)}</span>
            </p>

            <h3 className="text-lg font-medium text-gray-800 mb-2">🎁 Bónus Ativos:</h3>
            {getTeamBonuses(team.id).length > 0 ? (
              <ul className="space-y-2">
                {getTeamBonuses(team.id).map((b) => (
                  <li key={b.id} className="text-sm text-gray-700 bg-purple-50 p-2 rounded">
                    <span className="font-semibold text-purple-600">{b.bonus.name}</span> — expira em{' '}
                    <span className="text-purple-800">{formatTimeLeft(b.expires_at)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">Nenhum bónus ativo</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
