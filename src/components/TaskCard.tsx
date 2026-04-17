import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { motion } from 'framer-motion'
import { Task } from '../lib/tasks'

const PRIORITY_STYLES: Record<string, string> = {
  high: 'bg-red-100 text-red-700 border-red-200',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  low: 'bg-green-100 text-green-700 border-green-200',
}

const PRIORITY_LABELS: Record<string, string> = {
  high: 'גבוה',
  medium: 'בינוני',
  low: 'נמוך',
}

const PRIORITY_DOT: Record<string, string> = {
  high: 'bg-red-500',
  medium: 'bg-yellow-500',
  low: 'bg-green-500',
}

interface Props {
  task: Task
  onClick: (task: Task) => void
}

export default function TaskCard({ task, onClick }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const isDone = task.status === 'done'

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <motion.div
        layout
        initial={{ opacity: 0, scale: isDone ? 0.4 : 0.95, y: isDone ? -16 : 8 }}
        animate={{ opacity: isDragging ? 0.4 : 1, scale: isDragging ? 1.04 : 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={isDone
          ? { type: 'spring', stiffness: 420, damping: 14 }
          : { duration: 0.2 }}
        whileHover={{ y: -2, boxShadow: '0 8px 24px rgba(46,91,255,0.12)' }}
        onClick={() => onClick(task)}
        className={`bg-white rounded-2xl p-3 border cursor-grab active:cursor-grabbing select-none ${
          isDragging
            ? 'shadow-2xl border-[#2E5BFF]/30 rotate-2'
            : 'shadow-sm border-gray-100 hover:border-[#2E5BFF]/20'
        } ${task.status === 'done' ? 'opacity-80' : ''}`}
      >
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className={`font-semibold text-sm leading-snug flex-1 ${task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-800'}`}>
            {task.title}
          </h3>
          <span className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border whitespace-nowrap ${PRIORITY_STYLES[task.priority]}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${PRIORITY_DOT[task.priority]}`} />
            {PRIORITY_LABELS[task.priority]}
          </span>
        </div>

        {task.description && (
          <p className="text-gray-500 text-xs mb-2 line-clamp-2">{task.description}</p>
        )}

        {task.tags && task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {task.tags.map((tag) => (
              <span key={tag} className="bg-[#2E5BFF]/8 text-[#2E5BFF] text-xs px-2 py-0.5 rounded-full border border-[#2E5BFF]/20">
                {tag}
              </span>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
