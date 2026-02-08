import { useState, useEffect } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useStore } from '@/hooks/useStore'
import { getTasks, assignTask } from '@/lib/api'
import type { Task } from '@/lib/types'
import { TaskCard } from '@/components/TaskCard'
import { EmptyState } from '@/components/EmptyState'

export const Route = createFileRoute('/tester/dashboard')({
  component: TesterDashboard,
})

function TesterDashboard() {
  const { userAddress } = useStore()
  const [tab, setTab] = useState<'open' | 'mine'>('open')
  const [openTasks, setOpenTasks] = useState<Task[]>([])
  const [myTasks, setMyTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTasks = async () => {
    setLoading(true)
    setError(null)
    try {
      const open = await getTasks()
      setOpenTasks(open)

      // Fetch all non-open tasks to find mine
      const statuses = ['assigned', 'submitted', 'completed', 'rejected'] as const
      const results = await Promise.all(statuses.map(s => getTasks(s)))
      const all = results.flat()
      const mine = all.filter(t => 'testerAddress' in t && t.testerAddress === userAddress)
      setMyTasks(mine)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchTasks() }, [])

  const handlePickUp = async (taskId: string) => {
    if (!userAddress) return
    try {
      await assignTask(taskId, userAddress)
      await fetchTasks()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to pick up task')
    }
  }

  const grouped = {
    assigned: myTasks.filter(t => t.status === 'assigned'),
    submitted: myTasks.filter(t => t.status === 'submitted'),
    completed: myTasks.filter(t => t.status === 'completed'),
    rejected: myTasks.filter(t => t.status === 'rejected'),
  }

  return (
    <div className="animate-in">
      <h1 className="text-xl font-bold uppercase tracking-widest text-cyan mb-6">
        Tester Dashboard
      </h1>

      <div className="flex gap-1 mb-6">
        <button
          onClick={() => setTab('open')}
          className={`btn ${tab === 'open' ? 'btn-cyan' : 'text-text-dim border-border'}`}
        >
          Open Tasks
        </button>
        <button
          onClick={() => setTab('mine')}
          className={`btn ${tab === 'mine' ? 'btn-cyan' : 'text-text-dim border-border'}`}
        >
          My Tasks
        </button>
      </div>

      {error && (
        <div className="text-sm text-red border border-red/30 bg-red/5 p-3 mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-text-dim pulse-glow">Loading tasks...</p>
      ) : tab === 'open' ? (
        openTasks.length === 0 ? (
          <EmptyState message="No open tasks available" />
        ) : (
          <div className="grid gap-4">
            {openTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                linkTo="tester"
                action={
                  <button
                    onClick={e => { e.stopPropagation(); handlePickUp(task.id) }}
                    className="btn btn-cyan"
                  >
                    Pick Up
                  </button>
                }
              />
            ))}
          </div>
        )
      ) : (
        myTasks.length === 0 ? (
          <EmptyState message="You haven't picked up any tasks yet" />
        ) : (
          <div className="space-y-6">
            {grouped.assigned.length > 0 && (
              <Section title="Assigned" tasks={grouped.assigned} />
            )}
            {grouped.submitted.length > 0 && (
              <Section title="Submitted" tasks={grouped.submitted} />
            )}
            {grouped.completed.length > 0 && (
              <Section title="Completed" tasks={grouped.completed} />
            )}
            {grouped.rejected.length > 0 && (
              <Section title="Rejected" tasks={grouped.rejected} />
            )}
          </div>
        )
      )}
    </div>
  )
}

function Section({ title, tasks }: { title: string; tasks: Task[] }) {
  return (
    <div>
      <h3 className="text-xs uppercase tracking-widest text-text-dim font-semibold mb-3">
        {title} ({tasks.length})
      </h3>
      <div className="grid gap-3">
        {tasks.map(t => <TaskCard key={t.id} task={t} linkTo="tester" />)}
      </div>
    </div>
  )
}
