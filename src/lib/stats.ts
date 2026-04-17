import { supabase } from './supabase'

export interface DailyStat {
  date: string
  tasks_completed: number
}

export async function fetchWeeklyStats(): Promise<DailyStat[]> {
  const today = new Date()
  const sevenDaysAgo = new Date(today)
  sevenDaysAgo.setDate(today.getDate() - 6)

  const from = sevenDaysAgo.toISOString().split('T')[0]
  const to = today.toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('daily_stats')
    .select('*')
    .gte('date', from)
    .lte('date', to)
    .order('date')

  if (error) throw error
  return data ?? []
}

export function computeStreak(stats: DailyStat[]): number {
  const today = new Date().toISOString().split('T')[0]
  let streak = 0
  let current = new Date()

  for (let i = 0; i < 7; i++) {
    const dateStr = current.toISOString().split('T')[0]
    const stat = stats.find((s) => s.date === dateStr)

    if (stat && stat.tasks_completed > 0) {
      streak++
    } else if (dateStr !== today) {
      break
    }

    current.setDate(current.getDate() - 1)
  }

  return streak
}

export function getTodayCompleted(stats: DailyStat[]): number {
  const today = new Date().toISOString().split('T')[0]
  return stats.find((s) => s.date === today)?.tasks_completed ?? 0
}
