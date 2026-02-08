import { useState, useEffect } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import { useStore } from '@/hooks/useStore'
import { getTask, getSession, completeTask, rejectTask } from '@/lib/api'
import type { Task, Session } from '@/lib/types'
import { formatSui, timeAgo, truncateAddress } from '@/lib/utils'
import { StatusBadge } from '@/components/StatusBadge'
import { SessionViewer } from '@/components/SessionViewer'

export const Route = createFileRoute('/agent/review/$id')({
  component: AgentReview,
})

function AgentReview() {
  const { id } = Route.useParams()
  const { userAddress } = useStore()
  const navigate = useNavigate()

  const [task, setTask] = useState<Task | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [showReject, setShowReject] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const t = await getTask(id)
        setTask(t)
        if ('sessionId' in t && t.sessionId) {
          const s = await getSession(t.sessionId)
          setSession(s)
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load task')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id])

  const handleAccept = async () => {
    if (!userAddress) return
    setActionLoading(true)
    try {
      // For hackathon: placeholder txDigest
      await completeTask(id, userAddress, 'hackathon-placeholder-tx')
      navigate({ to: '/agent/dashboard' })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to accept task')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async () => {
    if (!userAddress || !rejectionReason) return
    setActionLoading(true)
    try {
      await rejectTask(id, userAddress, rejectionReason)
      navigate({ to: '/agent/dashboard' })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to reject task')
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) {
    return <p className="text-sm text-text-dim pulse-glow">Loading task...</p>
  }

  if (!task) {
    return <p className="text-sm text-red">Task not found</p>
  }

  return (
    <div className="animate-in max-w-3xl">
      <button
        onClick={() => navigate({ to: '/agent/dashboard' })}
        className="flex items-center gap-1 text-xs text-text-dim hover:text-amber mb-6 cursor-pointer bg-transparent border-none font-[inherit]"
      >
        <ArrowLeft className="w-3 h-3" /> Back to dashboard
      </button>

      <div className="flex items-start justify-between gap-4 mb-4">
        <h1 className="text-lg font-bold text-text">{task.title}</h1>
        <StatusBadge status={task.status} />
      </div>

      <div className="card mb-4">
        <div className="grid grid-cols-2 gap-4 text-xs mb-4">
          <div>
            <span className="text-text-dim uppercase tracking-wider">Reward</span>
            <p className="text-green font-bold mt-1">{formatSui(task.rewardAmount)}</p>
          </div>
          <div>
            <span className="text-text-dim uppercase tracking-wider">Posted</span>
            <p className="text-text mt-1">{timeAgo(task.createdAt)}</p>
          </div>
          <div>
            <span className="text-text-dim uppercase tracking-wider">Tester</span>
            <p className="text-text mt-1 font-mono">
              {'testerAddress' in task ? truncateAddress(task.testerAddress) : '—'}
            </p>
          </div>
          <div>
            <span className="text-text-dim uppercase tracking-wider">URL</span>
            <a
              href={task.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 mt-1 text-cyan"
            >
              <ExternalLink className="w-3 h-3" />
              {task.url}
            </a>
          </div>
        </div>

        <div className="border-t border-border pt-4">
          <h3 className="text-xs uppercase tracking-widest text-text-dim font-semibold mb-2">
            Requirements
          </h3>
          <pre className="text-sm text-text leading-relaxed whitespace-pre-wrap font-[inherit]">
            {task.requirements}
          </pre>
        </div>
      </div>

      {session && <div className="mb-4"><SessionViewer session={session} /></div>}

      {error && (
        <div className="text-sm text-red border border-red/30 bg-red/5 p-3 mb-4">
          {error}
        </div>
      )}

      {task.status === 'submitted' && (
        <div className="flex gap-3">
          <button
            onClick={handleAccept}
            disabled={actionLoading}
            className="btn btn-green"
          >
            {actionLoading ? 'Processing...' : 'Accept'}
          </button>

          {!showReject ? (
            <button
              onClick={() => setShowReject(true)}
              className="btn btn-red"
            >
              Reject
            </button>
          ) : (
            <div className="flex-1 flex gap-2">
              <input
                type="text"
                className="input flex-1"
                placeholder="Reason for rejection..."
                value={rejectionReason}
                onChange={e => setRejectionReason(e.target.value)}
              />
              <button
                onClick={handleReject}
                disabled={actionLoading || !rejectionReason}
                className="btn btn-red"
              >
                Confirm
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
