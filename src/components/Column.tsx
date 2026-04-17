import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { AnimatePresence } from 'framer-motion'
import { Task, Status } from '../lib/tasks'
import TaskCard from './TaskCard'

const COLUMN_STYLES: Record<Status, { header: string; dot: string; glow: string; empty: string }> = {
  todo: {
    header: 'bg-slate-100 text-slate-700',
    dot: 'bg-slate-400',
    glow: 'ring-slate-200',
    empty: 'טרם התחלת — בוא נזוז! 💪',
  },
  in_progress: {
    header: 'bg-blue-100 text-[#2E5BFF]',
    dot: 'bg-[#2E5BFF]',
    glow: 'ring-[#2E5BFF]/30',
    empty: 'מה הדבר הבא שתתחיל? 🚀',
  },
  needs_approval: {
    header: 'bg-orange-100 text-orange-700',
    dot: 'bg-orange-500',
    glow: 'ring-orange-200',
    empty: 'אין משימות הממתינות לאישור ✅',
  },
  done: {
    header: 'bg-green-100 text-green-700',
    dot: 'bg-green-500',
    glow: 'ring-green-200',
    empty: 'עדיין אין הישגים — אבל זה עומד להשתנות! 🌟',
  },
}

interface Props {
  id: Status
  title: string
  tasks: Task[]
  onAddTask: (status: Status) => void
  onTaskClick: (task: Task) => void
}

export default function Column({ id, title, tasks, onAddTask, onTaskClick }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id })
  const styles = COLUMN_STYLES[id]

  return (
    <div className="flex flex-col min-w-0">
      <div className={`flex items-center justify-between px-3 py-2.5 rounded-t-2xl ${styles.header}`}>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${styles.dot}`} />
          <span className="font-bold text-sm">{title}</span>
          <span className="text-xs font-normal opacity-60 bg-white/50 rounded-full px-1.5 py-0.5">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => onAddTask(id)}
          className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/60 text-current font-bold text-lg leading-none transition-all hover:scale-110"
          title="הוסף משימה"
        >
          +
        </button>
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 min-h-40 p-2 rounded-b-2xl space-y-2 transition-all duration-200 ${
          isOver
            ? `bg-white/80 ring-2 ${styles.glow} shadow-inner`
            : 'bg-white/50'
        }`}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <AnimatePresence>
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} onClick={onTaskClick} />
            ))}
          </AnimatePresence>
        </SortableContext>

        {tasks.length === 0 && (
          <div className="h-full flex items-center justify-center text-gray-400 text-xs py-10 text-center px-3 leading-relaxed">
            {styles.empty}
          </div>
        )}
      </div>
    </div>
  )
}
