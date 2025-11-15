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
}

type Level = {
  id: string
  name: string
  level: number
  required_sales: number
}

export default function DashboardPage() {
  const [team, setTeam] = useState<Team | null>(null)
  const [salesCount, setSalesCount] = useState(0)
  const [level, setLevel] = useState<Level | null>(null)
  const [nextLevel, setNextLevel] = useState<Level | null>(null)
  const [error, setError] = useState('')
  const [showRanking, setShowRanking] = useState(true) // ✅ flag vinda do admin
  const router = useRouter()

  useEffect(() => {
    const fetchData = async () => {
      const { data: userData } = await supabase.auth.getUser()
      const userId = userData?.user?.id
      if (!userId) {
        router.push('/login')
        return
      }

      const { data: teamData, error: teamError } = await supabase
        .from('teams')
        .select('*')
        .eq('leader_id', userId)
        .single<Team>()

      if (teamError || !teamData) {
        router.push('/criar-equipa')
        return
      }

      setTeam(teamData)

      const { data: salesData } = await supabase
        .from('sales')
        .select('*')
        .eq('team_id', teamData.id) as { data: Sale[] }

      const totalPoints =
        salesData?.reduce((acc, sale) => acc + (sale.is_double ? 2 : 1), 0) || 0
      setSalesCount(totalPoints)

      const { data: levels } = await supabase
        .from('levels')
        .select('*')
        .order('required_sales', { ascending: true }) as { data: Level[] }

      if (levels && levels.length > 0) {
        let currentLevel: Level = levels[0]
        let nextLevel: Level | null = null

        for (let i = 0; i < levels.length; i++) {
          if (totalPoints >= levels[i].required_sales) {
            currentLevel = levels[i]
          }
        }

        nextLevel = levels.find((lvl) => lvl.required_sales > totalPoints) || null

        setLevel(currentLevel)
        setNextLevel(nextLevel)
      }

      // ✅ buscar flag global de classificação
      const { data: settingsData } = await supabase
        .from('settings')
        .select('show_ranking')
        .single()

      setShowRanking(settingsData?.show_ranking ?? true)
    }

    fetchData()
  }, [router])

  const handleAddSale = async () => {
    if (!team) return
    const { error } = await supabase.from('sales').insert({
      team_id: team.id,
      is_double: false,
    })
    if (error) {
      setError(error.message)
    } else {
      location.reload()
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const isMaxLevel = nextLevel === null

  const pointsSinceLevelStart = level ? salesCount - level.required_sales : 0
  const pointsNeededForNext = nextLevel
    ? nextLevel.required_sales - level!.required_sales
    : 0

  const progressPercent =
    isMaxLevel || pointsNeededForNext <= 0
      ? 100
      : Math.min(
          100,
          Math.max(0, (pointsSinceLevelStart / pointsNeededForNext) * 100)
        )

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100 flex flex-col items-center justify-center px-4 py-10">
      {/* Barra de ações */}
      <div className="flex space-x-4 mb-8">
        {showRanking && (
          <button
            onClick={() => router.push('/ranking')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            🏆 Classificação
          </button>
        )}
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

      {/* Dashboard principal */}
      <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-2xl">
        <h1 className="text-4xl font-bold text-center text-green-700 mb-6">
          Registro de Venda
        </h1>

        {team && level && (
          <div className="text-center mb-8 space-y-2">
            <h1 className="text-lg text-gray-600">
              Nível atual: <strong>{level.name}</strong>
            </h1>
          </div>
        )}

        {/* Barra de progresso */}
        {level && (
          <div className="mb-8">
            <p className="text-sm text-gray-700 mb-2 text-center">
              {isMaxLevel
                ? 'Nível máximo atingido 🎉'
                : `Progresso para o próximo nível: ${nextLevel?.name}`}
            </p>
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <div
                className="bg-green-500 h-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-xs text-center mt-2 text-gray-500">
              {isMaxLevel
                ? `${salesCount} pontos acumulados`
                : `${Math.floor(progressPercent)}% (${pointsSinceLevelStart} / ${pointsNeededForNext} pontos)`}
            </p>
          </div>
        )}

        <div className="flex flex-col items-center space-y-4">
          <button
            onClick={handleAddSale}
            className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition"
          >
            ➕ Registar Venda
          </button>
        </div>

        {error && <p className="text-red-500 text-center mt-4">{error}</p>}
      </div>
    </div>
  )
}
