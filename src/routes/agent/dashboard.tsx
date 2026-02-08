import { useState, useEffect } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { useStore } from '@/hooks/useStore'
import { getTasks } from '@/lib/api'
import type { Task } from '@/lib/types'
import { TaskCard } from '@/components/TaskCard'
import { EmptyState } from '@/components/EmptyState'

export const Route = createFileRoute('/agent/dashboard')({
  component: AgentDashboard,
})

function AgentDashboard() {
  const { userAddress } = useStore()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchTasks = async () => {
      setLoading(true)
      setError(null)
      try {
        const statuses = ['open', 'assigned', 'submitted', 'completed', 'rejected'] as const
        const results = await Promise.all(statuses.map(s => getTasks(s)))
        const all = results.flat()
        const mine = all.filter(t => t.agentAddress === userAddress)
        setTasks(mine)
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load tasks')
      } finally {
        setLoading(false)
      }
    }
    fetchTasks()
  }, [userAddress])

  const grouped = {
    submitted: tasks.filter(t => t.status === 'submitted'),
    assigned: tasks.filter(t => t.status === 'assigned'),
    open: tasks.filter(t => t.status === 'open'),
    completed: tasks.filter(t => t.status === 'completed'),
    rejected: tasks.filter(t => t.status === 'rejected'),
  }

  return (
    <div className="animate-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold uppercase tracking-widest text-amber">
          Agent Dashboard
        </h1>
        <Link to="/agent/publish" className="btn btn-amber no-underline">
          <Plus className="w-4 h-4" /> Publish Task
        </Link>
      </div>

      {error && (
        <div className="text-sm text-red border border-red/30 bg-red/5 p-3 mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-text-dim pulse-glow">Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <EmptyState message="No tasks published yet" />
      ) : (
        <div className="space-y-6">
          {grouped.submitted.length > 0 && (
            <Section title="Awaiting Review" tasks={grouped.submitted} />
          )}
          {grouped.assigned.length > 0 && (
            <Section title="In Progress" tasks={grouped.assigned} />
          )}
          {grouped.open.length > 0 && (
            <Section title="Open" tasks={grouped.open} />
          )}
          {grouped.completed.length > 0 && (
            <Section title="Completed" tasks={grouped.completed} />
          )}
          {grouped.rejected.length > 0 && (
            <Section title="Rejected" tasks={grouped.rejected} />
          )}
        </div>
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
        {tasks.map(t => <TaskCard key={t.id} task={t} linkTo="agent" />)}
      </div>
    </div>
  )
}
