'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useRouter } from 'next/navigation'

type Team = {
  id: string
  name: string
  leader_id: string
}

type Sale = {
  id: string
  team_id: string
  is_double: boolean
  created_at: string
}

type Level = {
  id: string
  name: string
  required_sales: number
}

type ActiveBonus = {
  id: string
  team_id: string
  activated_at: string
  expires_at: string
  effect: string   // agora vem direto da tabela active_bonuses
}

type TeamWithStats = {
  team: Team
  points: number
  level: Level | null
}

export default function RankingPage() {
  const [ranking, setRanking] = useState<TeamWithStats[]>([])
  const [, setTeam] = useState<Team | null>(null)
  const router = useRouter()

  useEffect(() => {
    // Verifica se um bónus está ativo no momento da venda
    function isBonusActiveForSale(b: ActiveBonus, saleTime: Date, teamId: string) {
      return (
        b.team_id === teamId &&
        new Date(b.activated_at) <= saleTime &&
        new Date(b.expires_at) >= saleTime
      )
    }

    // Calcula pontos aplicando double_point e half_earn_points
    function computeTeamPoints(teamId: string, sales: Sale[], activeBonuses: ActiveBonus[]) {
      return sales.reduce((acc, sale) => {
        const base = sale.is_double ? 2 : 1
        const saleTime = new Date(sale.created_at)

        // Bónus de pontos a dobrar
        const hasDouble = activeBonuses.some(
          (b) => b.effect === 'double_point' && isBonusActiveForSale(b, saleTime, teamId)
        )

        // Bónus de metade dos pontos
        const hasHalf = activeBonuses.some(
          (b) => b.effect === 'half_earn_points' && isBonusActiveForSale(b, saleTime, teamId)
        )

        // Aplica multiplicadores
        const multiplier = (hasDouble ? 2 : 1) * (hasHalf ? 0.5 : 1)

        return acc + base * multiplier
      }, 0)
    }

    const fetchRanking = async () => {
      const { data: userData } = await supabase.auth.getUser()
      const userId = userData?.user?.id

      if (userId) {
        const { data: teamData } = await supabase
          .from('teams')
          .select('*')
          .eq('leader_id', userId)
          .single<Team>()

        if (teamData) setTeam(teamData)
      }

      const { data: teams } = await supabase.from('teams').select('*') as { data: Team[] }
      const { data: sales } = await supabase
        .from('sales')
        .select('id, team_id, is_double, created_at') as { data: Sale[] }

      const { data: levels } = await supabase
        .from('levels')
        .select('*')
        .order('required_sales', { ascending: true }) as { data: Level[] }

      // Agora lê o campo effect diretamente
      const { data: activeBonuses } = await supabase
        .from('active_bonuses')
        .select('id, team_id, activated_at, expires_at, effect') as { data: ActiveBonus[] }

      const teamStats: TeamWithStats[] = teams.map((team) => {
        const teamSales = sales.filter((sale) => sale.team_id === team.id)
        const points = computeTeamPoints(team.id, teamSales, activeBonuses || [])

        const currentLevel = levels.reduce((acc, lvl) => {
          return points >= lvl.required_sales ? lvl : acc
        }, levels[0])

        return { team, points, level: currentLevel }
      })

      const sorted = teamStats.sort((a, b) => b.points - a.points)
      setRanking(sorted)
    }

    fetchRanking()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-100 flex flex-col items-center justify-center px-6 py-12">
      {/* Botões de ação */}
      <div className="flex space-x-4 mb-8">
        <button
          onClick={() => router.push('/dashboard')}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          🆕 Nova Venda
        </button>
        <button
          onClick={() => router.push('/bonus')}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-700 transition"
        >
          ⚡ Ativar Bónus
        </button>
        <button
          onClick={handleLogout}
          className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition"
        >
          🚪 Logout
        </button>
      </div>

      {/* Tabela de classificação */}
      <div className="w-full max-w-4xl bg-white p-8 rounded-xl shadow-xl">
        <h1 className="text-4xl font-bold text-center text-green-700 mb-8">🏆 Classificação Geral</h1>

        <div className="space-y-6">
          {ranking.map(({ team, points }, index) => (
            <div
              key={team.id}
              className={`flex items-center justify-between p-4 rounded-lg shadow ${
                index === 0 ? 'bg-yellow-100' : index === 1 ? 'bg-gray-200' : index === 2 ? 'bg-orange-100' : 'bg-white'
              }`}
            >
              <div className="flex items-center space-x-4">
                {index === 0 && <span className="text-2xl">🥇</span>}
                {index === 1 && <span className="text-2xl">🥈</span>}
                {index === 2 && <span className="text-2xl">🥉</span>}
                {index > 2 && <span className="text-lg font-bold text-gray-600">{index + 1}º</span>}
                <span className="text-lg font-semibold text-gray-800">{team.name}</span>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-green-700">
                  {points.toFixed(1)} pontos
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
