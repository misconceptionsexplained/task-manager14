import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { fetchWeeklyStats, DailyStat, computeStreak, getTodayCompleted } from '../lib/stats'

export interface Stats {
  weekly: DailyStat[]
  todayCompleted: number
  streak: number
}

export function useStats() {
  const [stats, setStats] = useState<Stats>({ weekly: [], todayCompleted: 0, streak: 0 })
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const weekly = await fetchWeeklyStats()
      setStats({
        weekly,
        todayCompleted: getTodayCompleted(weekly),
        streak: computeStreak(weekly),
      })
    } catch (e) {
      console.error('Failed to load stats', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()

    const channel = supabase
      .channel('daily-stats-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'daily_stats' }, load)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'tasks' }, load)
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [load])

  return { stats, loading, reload: load }
}
