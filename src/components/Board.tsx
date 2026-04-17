import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Task, Status, TaskInsert, createTask, updateTask, deleteTask, reorderTasks } from '../lib/tasks'
import { useTasks } from '../hooks/useTasks'
import { useStats } from '../hooks/useStats'
import Column from './Column'
import TaskCard from './TaskCard'
import TaskModal from './TaskModal'
import ConfettiEffect from './ConfettiEffect'
import StatsPanel from './StatsPanel'

const COLUMNS: { id: Status; title: string }[] = [
  { id: 'todo', title: 'עדיין לא התחיל' },
  { id: 'in_progress', title: 'בביצוע' },
  { id: 'needs_approval', title: 'צריך אישור' },
  { id: 'done', title: 'הושלם' },
]

export default function Board() {
  const { tasks, setTasks, loading, error, reload } = useTasks()
  const { stats } = useStats()
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [modalTask, setModalTask] = useState<Task | null | undefined>(undefined)
  const [modalDefaultStatus, setModalDefaultStatus] = useState<Status>('todo')
  const [confettiKey, setConfettiKey] = useState(0)
  const [showConfetti, setShowConfetti] = useState(false)
  const [showStats, setShowStats] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  )

  const tasksForColumn = (status: Status) =>
    tasks.filter((t) => t.status === status).sort((a, b) => a.position - b.position)

  const findContainer = (id: string): Status | undefined => {
    const task = tasks.find((t) => t.id === id)
    if (task) return task.status
    return COLUMNS.find((c) => c.id === id)?.id
  }

  const fireConfetti = useCallback(() => {
    setConfettiKey((k) => k + 1)
    setShowConfetti(true)
    setTimeout(() => setShowConfetti(false), 50)
  }, [])

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id)
    setActiveTask(task ?? null)
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeContainer = findContainer(active.id as string)
    const overContainer = findContainer(over.id as string)

    if (!activeContainer || !overContainer || activeContainer === overContainer) return

    setTasks((prev) => {
      const activeItems = prev.filter((t) => t.status === activeContainer).sort((a, b) => a.position - b.position)
      const overItems = prev.filter((t) => t.status === overContainer).sort((a, b) => a.position - b.position)
      const activeIndex = activeItems.findIndex((t) => t.id === active.id)
      const overIndex = overItems.findIndex((t) => t.id === over.id)

      let newIndex: number
      if (over.id in COLUMNS.map((c) => c.id)) {
        newIndex = overItems.length
      } else {
        const isBelowLast = over && overIndex === overItems.length - 1
        newIndex = isBelowLast ? overIndex + 1 : overIndex
      }

      const movedTask = { ...activeItems[activeIndex], status: overContainer }
      const remaining = prev.filter((t) => t.id !== active.id)
      const newOverItems = [
        ...overItems.slice(0, newIndex),
        movedTask,
        ...overItems.slice(newIndex),
      ]

      return [
        ...remaining.filter((t) => t.status !== overContainer),
        ...newOverItems,
      ].map((t) =>
        t.status === overContainer
          ? { ...t, position: newOverItems.indexOf(t) }
          : t
      )
    })
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveTask(null)
    if (!over) return

    const activeContainer = findContainer(active.id as string)
    const overContainer = findContainer(over.id as string)

    if (!activeContainer || !overContainer) return

    if (activeContainer === overContainer && active.id !== over.id) {
      const colTasks = tasksForColumn(activeContainer)
      const oldIndex = colTasks.findIndex((t) => t.id === active.id)
      const newIndex = colTasks.findIndex((t) => t.id === over.id)
      const reordered = arrayMove(colTasks, oldIndex, newIndex)

      setTasks((prev) => {
        const others = prev.filter((t) => t.status !== activeContainer)
        return [...others, ...reordered.map((t, i) => ({ ...t, position: i }))]
      })

      await reorderTasks(
        reordered.map((t, i) => ({ id: t.id, position: i, status: activeContainer }))
      ).catch(() => reload())
    } else if (activeContainer !== overContainer) {
      // Fire confetti when dropping into "done"
      if (overContainer === 'done') {
        fireConfetti()
      }

      const colTasks = tasksForColumn(overContainer)
      await reorderTasks(
        colTasks.map((t, i) => ({ id: t.id, position: i, status: overContainer }))
      ).catch(() => reload())

      const draggedTask = tasks.find((t) => t.id === active.id)
      if (draggedTask && draggedTask.status !== overContainer) {
        await updateTask(draggedTask.id, { status: overContainer }).catch(() => reload())
      }
    }
  }

  const handleSave = async (data: TaskInsert | Partial<Task>) => {
    if (modalTask === null) {
      await createTask(data as TaskInsert)
    } else if (modalTask) {
      await updateTask(modalTask.id, data)
    }
    await reload()
  }

  const handleDelete = async (id: string) => {
    await deleteTask(id)
    await reload()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-[#2E5BFF]/30 border-t-[#2E5BFF] rounded-full animate-spin mx-auto mb-3" />
          <p>טוען משימות...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center bg-red-50 rounded-2xl p-6 max-w-sm">
          <p className="text-red-600 font-medium mb-3">{error}</p>
          <button
            onClick={reload}
            className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm hover:bg-red-700 transition-colors"
          >
            נסה שוב
          </button>
        </div>
      </div>
    )
  }

  const doneTasks = tasks.filter((t) => t.status === 'done').length

  return (
    <>
      <ConfettiEffect key={confettiKey} trigger={showConfetti} />

      {/* Stats at top */}
      <StatsPanel
        stats={stats}
        totalTasks={tasks.length}
        doneTasks={doneTasks}
        isOpen={showStats}
        onToggle={() => setShowStats((s) => !s)}
      />

      {/* Kanban Board — full width, all 4 columns */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-4 gap-3">
          {COLUMNS.map((col) => (
            <Column
              key={col.id}
              id={col.id}
              title={col.title}
              tasks={tasksForColumn(col.id)}
              onAddTask={(status) => {
                setModalDefaultStatus(status)
                setModalTask(null)
              }}
              onTaskClick={(task) => setModalTask(task)}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask && (
            <motion.div
              initial={{ scale: 1 }}
              animate={{ scale: 1.05, rotate: 2 }}
              className="shadow-2xl"
            >
              <TaskCard task={activeTask} onClick={() => {}} />
            </motion.div>
          )}
        </DragOverlay>
      </DndContext>

      {modalTask !== undefined && (
        <TaskModal
          task={modalTask}
          defaultStatus={modalDefaultStatus}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={() => setModalTask(undefined)}
        />
      )}
    </>
  )
}
