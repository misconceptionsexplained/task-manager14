import { supabase } from './supabase'

export type Priority = 'high' | 'medium' | 'low'
export type Status = 'todo' | 'in_progress' | 'needs_approval' | 'done'

export interface Task {
  id: string
  title: string
  description: string | null
  priority: Priority
  status: Status
  tags: string[]
  position: number
  created_at: string
  completed_at: string | null
}

export type TaskInsert = Omit<Task, 'id' | 'created_at' | 'completed_at'>
export type TaskUpdate = Partial<Omit<Task, 'id' | 'created_at'>>

export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('status')
    .order('position')
  if (error) throw error
  return data ?? []
}

export async function createTask(task: TaskInsert): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .insert(task)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateTask(id: string, updates: TaskUpdate): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) throw error
}

export async function reorderTasks(
  updates: { id: string; position: number; status: Status }[]
): Promise<void> {
  for (const u of updates) {
    const { error } = await supabase
      .from('tasks')
      .update({ position: u.position, status: u.status })
      .eq('id', u.id)
    if (error) throw error
  }
}
