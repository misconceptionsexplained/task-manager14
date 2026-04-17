import { motion, AnimatePresence } from 'framer-motion'
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Stats } from '../hooks/useStats'

interface Props {
  stats: Stats
  totalTasks: number
  doneTasks: number
  isOpen: boolean
  onToggle: () => void
}

const DAY_LABELS: Record<number, string> = {
  0: 'א׳',
  1: 'ב׳',
  2: 'ג׳',
  3: 'ד׳',
  4: 'ה׳',
  5: 'ו׳',
  6: 'ש׳',
}

function buildChartData(weekly: Stats['weekly']) {
  const today = new Date()
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (6 - i))
    const dateStr = d.toISOString().split('T')[0]
    const stat = weekly.find((s) => s.date === dateStr)
    return {
      day: DAY_LABELS[d.getDay()],
      count: stat?.tasks_completed ?? 0,
      isToday: i === 6,
    }
  })
}

export default function StatsPanel({ stats, totalTasks, doneTasks, isOpen, onToggle }: Props) {
  const percent = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0
  const chartData = buildChartData(stats.weekly)

  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-100 mb-5 overflow-hidden">
      {/* Always-visible header bar */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors text-right"
      >
        <div className="flex items-center gap-6">
          <span className="font-bold text-gray-800 text-sm">📊 סטטיסטיקות</span>

          {/* Mini stats always visible */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-20 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-l from-[#2E5BFF] to-indigo-400 rounded-full"
                  animate={{ width: `${percent}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
              <span className="text-xs font-semibold text-[#2E5BFF]">{percent}%</span>
            </div>
            <span className="text-xs text-gray-500">{doneTasks}/{totalTasks} הושלמו</span>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
              {stats.todayCompleted} היום
            </span>
            {stats.streak > 0 && (
              <span className="text-xs font-bold text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full">
                {stats.streak}🔥
              </span>
            )}
          </div>
        </div>

        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.25 }}
          className="text-gray-400 text-xs"
        >
          ▼
        </motion.span>
      </button>

      {/* Collapsible full stats */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="stats-content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="flex gap-6 px-5 pb-5 pt-1 border-t border-gray-50">
              {/* Progress */}
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 mb-2 font-medium">התקדמות כללית</p>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-1">
                  <motion.div
                    className="h-full bg-gradient-to-l from-[#2E5BFF] to-indigo-400 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                  />
                </div>
                <p className="text-xs text-gray-400">{doneTasks} מתוך {totalTasks} משימות הושלמו</p>
              </div>

              {/* Today */}
              <div className="bg-blue-50 rounded-xl px-5 py-3 text-center shrink-0">
                <p className="text-2xl font-bold text-[#2E5BFF]">{stats.todayCompleted}</p>
                <p className="text-xs text-blue-500 mt-0.5 whitespace-nowrap">הושלמו היום</p>
              </div>

              {/* Streak */}
              <div className="bg-orange-50 rounded-xl px-5 py-3 text-center shrink-0">
                <p className="text-2xl font-bold text-orange-500">
                  {stats.streak > 0 ? `${stats.streak}🔥` : '0'}
                </p>
                <p className="text-xs text-orange-400 mt-0.5 whitespace-nowrap">ימים רצופים</p>
              </div>

              {/* Weekly chart */}
              <div className="w-52 shrink-0">
                <p className="text-xs text-gray-500 mb-2 font-medium">שבוע אחרון</p>
                <ResponsiveContainer width="100%" height={70}>
                  <BarChart data={chartData} barSize={14} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <XAxis
                      dataKey="day"
                      tick={{ fontSize: 10, fill: '#9ca3af' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: '#f3f4f6' }}
                      contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
                      formatter={(val: number) => [val, 'הושלמו']}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, i) => (
                        <Cell
                          key={i}
                          fill={entry.isToday ? '#2E5BFF' : entry.count > 0 ? '#93c5fd' : '#e5e7eb'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
