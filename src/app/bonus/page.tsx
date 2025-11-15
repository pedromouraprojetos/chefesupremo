'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useRouter } from 'next/navigation'

type Team = {
  id: string
  name: string
  leader_id: string
}

type Bonus = {
  id: string
  name: string
  effect: string
  duration_minutes: number
  description: string
}

export default function BonusPage() {
  const [team, setTeam] = useState<Team | null>(null)
  const [bonuses, setBonuses] = useState<Bonus[]>([])
  const [teams, setTeams] = useState<Team[]>([])
  const [selectedTarget, setSelectedTarget] = useState<string>('')
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    const fetchData = async () => {
      const { data: userData } = await supabase.auth.getUser()
      const userId = userData?.user?.id
      if (!userId) {
        router.push('/login')
        return
      }

      const { data: teamData } = await supabase
        .from('teams')
        .select('*')
        .eq('leader_id', userId)
        .single<Team>()

      if (!teamData) {
        router.push('/criar-equipa')
        return
      }

      setTeam(teamData)

      const { data: bonusesData, error: bonusesError } = await supabase
        .from('bonuses')
        .select('*') as { data: Bonus[] | null, error: Error | null }

      if (bonusesError) {
        setError('Não foi possível carregar os bónus.')
      } else {
        setBonuses(bonusesData || [])
      }

      const { data: allTeams } = await supabase
        .from('teams')
        .select('*') as { data: Team[] | null, error: Error | null }

      setTeams((allTeams || []).filter((t) => t.id !== teamData.id))
    }

    fetchData()
  }, [router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const activateBonus = async (bonus: Bonus) => {
    if (!team) return
    setError('')

    const now = new Date()
    const expires = new Date(now.getTime() + bonus.duration_minutes * 60000)

    // ✅ Verifica se já existe um registo para este bonus e equipa
    const { data: existingBonus } = await supabase
      .from('active_bonuses')
      .select('id')
      .eq('team_id', team.id)
      .eq('bonus_id', bonus.id)
      .maybeSingle()

    if (existingBonus) {
      setError('⚠️ Este bónus já foi usado pela tua equipa.')
      return
    }

    const insertBonus = async (targetTeamId: string, label: string) => {
      const payload = {
        bonus_id: bonus.id,
        team_id: targetTeamId,
        activated_by: team.leader_id,
        activated_at: now.toISOString(),
        expires_at: expires.toISOString(),
        effect: bonus.effect,
      }

      const { data, error } = await supabase
        .from('active_bonuses')
        .insert(payload)
        .select('*')

      if (error) {
        setError(`Erro ao ativar ${label}: ${error.message}`)
        return false
      }

      if (!data || data.length === 0) {
        setError(`Bónus ${label} não foi gravado (verifica RLS ou constraints).`)
        return false
      }

      return true
    }

    if (bonus.effect === 'double_point') {
      const ok = await insertBonus(team.id, 'double_point')
      if (ok) setError('✅ Bónus de pontos a dobrar ativado com sucesso!')
      return
    }

    if (bonus.effect === 'steal_points') {
      if (!selectedTarget) {
        setError('Seleciona uma equipa para roubar pontos.')
        return
      }

      // Aplica efeito de roubo (exemplo simplificado)
      const ok = await insertBonus(team.id, 'steal_points')
      if (ok) setError('✅ Bónus de roubo aplicado!')
      return
    }

    if (bonus.effect === 'half_earn_points') {
      if (!selectedTarget) {
        setError('Seleciona uma equipa para penalizar.')
        return
      }

      const ok = await insertBonus(selectedTarget, 'half_earn_points')
      if (ok) setError('✅ Bónus de metade dos pontos ativado com sucesso!')
      return
    }

    setError(`❓ Efeito de bónus desconhecido: ${bonus.effect}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 flex flex-col items-center justify-center px-6 py-12">
      <div className="flex space-x-4 mb-8">
        <button
          onClick={() => router.push('/dashboard')}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          🆕 Nova Venda
        </button>
        <button
          onClick={() => router.push('/ranking')}
          className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition"
        >
          🏆 Classificação
        </button>
        <button
          onClick={handleLogout}
          className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition"
        >
          🚪 Logout
        </button>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-2xl">
        <h1 className="text-4xl font-bold text-black mb-6 text-center">🎁 Bónus Disponíveis</h1>

        {bonuses.map((bonus) => (
          <div key={bonus.id} className="mb-6 border-b pb-4">
            <h2 className="text-xl font-semibold text-black">{bonus.name}</h2>
            <p className="text-gray-800 mb-2">{bonus.description}</p>
            <p className="text-sm text-gray-700 mb-2">⏱️ Duração: {bonus.duration_minutes} minutos</p>

            {['steal_points', 'half_earn_points'].includes(bonus.effect) && (
              <select
                value={selectedTarget}
                onChange={(e) => setSelectedTarget(e.target.value)}
                className="mb-2 px-4 py-2 border rounded w-full text-black"
              >
                <option value="">Seleciona uma equipa alvo</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            )}

            <button
              onClick={() => activateBonus(bonus)}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-700 transition w-full"
            >
              ⚡ Ativar Bónus
            </button>
          </div>
        ))}

        {error && <p className="text-red-500 text-center mt-4">{error}</p>}
      </div>
    </div>
  )
}
