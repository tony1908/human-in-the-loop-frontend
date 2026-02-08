import { useNavigate } from '@tanstack/react-router'
import { ExternalLink } from 'lucide-react'
import type { Task } from '@/lib/types'
import { formatSui, timeAgo } from '@/lib/utils'
import { StatusBadge } from './StatusBadge'

interface TaskCardProps {
  task: Task
  action?: React.ReactNode
  linkTo?: 'tester' | 'agent'
}

export function TaskCard({ task, action, linkTo }: TaskCardProps) {
  const navigate = useNavigate()

  const handleClick = () => {
    if (linkTo === 'tester') {
      navigate({ to: '/tester/task/$id', params: { id: task.id } })
    } else if (linkTo === 'agent') {
      if (task.status === 'submitted') {
        navigate({ to: '/agent/review/$id', params: { id: task.id } })
      }
    }
  }

  const isClickable = linkTo === 'tester' || (linkTo === 'agent' && task.status === 'submitted')

  return (
    <div
      onClick={isClickable ? handleClick : undefined}
      className={`card transition-all ${isClickable ? 'cursor-pointer hover:border-text-dim' : ''}`}
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <h3 className="text-sm font-bold text-text truncate flex-1">{task.title}</h3>
        <StatusBadge status={task.status} />
      </div>

      <p className="text-xs text-text-dim leading-relaxed mb-3 line-clamp-2">
        {task.description}
      </p>

      <div className="flex items-center gap-4 text-[0.7rem] text-text-dim">
        <span className="flex items-center gap-1">
          <ExternalLink className="w-3 h-3" />
          <span className="truncate max-w-[200px]">{task.url}</span>
        </span>
        <span className="text-green font-semibold">{formatSui(task.rewardAmount)}</span>
        <span className="ml-auto">{timeAgo(task.createdAt)}</span>
      </div>

      {action && (
        <div className="mt-3 pt-3 border-t border-border">
          {action}
        </div>
      )}
    </div>
  )
}
