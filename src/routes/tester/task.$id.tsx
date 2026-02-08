import { useState, useEffect } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, ExternalLink, Copy, Check } from 'lucide-react'
import { useStore } from '@/hooks/useStore'
import { getTask, assignTask, abandonTask, createSession, getSession } from '@/lib/api'
import type { Task, Session } from '@/lib/types'
import { formatSui, timeAgo, truncateAddress } from '@/lib/utils'
import { StatusBadge } from '@/components/StatusBadge'
import { SessionViewer } from '@/components/SessionViewer'

export const Route = createFileRoute('/tester/task/$id')({
  component: TesterTaskDetail,
})

function TesterTaskDetail() {
  const { id } = Route.useParams()
  const { userAddress } = useStore()
  const navigate = useNavigate()

  const [task, setTask] = useState<Task | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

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

  useEffect(() => { fetchData() }, [id])

  const handlePickUp = async () => {
    if (!userAddress) return
    setActionLoading(true)
    try {
      await assignTask(id, userAddress)
      await fetchData()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to pick up task')
    } finally {
      setActionLoading(false)
    }
  }

  const handleAbandon = async () => {
    if (!userAddress) return
    setActionLoading(true)
    try {
      await abandonTask(id, userAddress)
      await fetchData()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to abandon task')
    } finally {
      setActionLoading(false)
    }
  }

  const handleStartSession = async () => {
    if (!userAddress) return
    setActionLoading(true)
    try {
      const s = await createSession(id, userAddress)
      setSession(s)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create session')
    } finally {
      setActionLoading(false)
    }
  }

  const copySessionId = () => {
    if (session) {
      navigator.clipboard.writeText(session.id)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (loading) {
    return <p className="text-sm text-text-dim pulse-glow">Loading task...</p>
  }

  if (!task) {
    return <p className="text-sm text-red">Task not found</p>
  }

  const isMyTask = 'testerAddress' in task && task.testerAddress === userAddress

  return (
    <div className="animate-in max-w-3xl">
      <button
        onClick={() => navigate({ to: '/tester/dashboard' })}
        className="flex items-center gap-1 text-xs text-text-dim hover:text-cyan mb-6 cursor-pointer bg-transparent border-none font-[inherit]"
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
            <span className="text-text-dim uppercase tracking-wider">Agent</span>
            <p className="text-text mt-1 font-mono">{truncateAddress(task.agentAddress)}</p>
          </div>
          <div>
            <span className="text-text-dim uppercase tracking-wider">URL</span>
            <a
              href={task.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 mt-1 text-cyan"
              onClick={e => e.stopPropagation()}
            >
              <ExternalLink className="w-3 h-3" />
              {task.url}
            </a>
          </div>
        </div>

        <div className="border-t border-border pt-4">
          <h3 className="text-xs uppercase tracking-widest text-text-dim font-semibold mb-2">
            Description
          </h3>
          <p className="text-sm text-text leading-relaxed">{task.description}</p>
        </div>

        <div className="border-t border-border pt-4 mt-4">
          <h3 className="text-xs uppercase tracking-widest text-text-dim font-semibold mb-2">
            Requirements
          </h3>
          <pre className="text-sm text-text leading-relaxed whitespace-pre-wrap font-[inherit]">
            {task.requirements}
          </pre>
        </div>
      </div>

      {error && (
        <div className="text-sm text-red border border-red/30 bg-red/5 p-3 mb-4">
          {error}
        </div>
      )}

      {/* Open: pick up */}
      {task.status === 'open' && (
        <button
          onClick={handlePickUp}
          disabled={actionLoading}
          className="btn btn-cyan"
        >
          {actionLoading ? 'Picking up...' : 'Pick Up Task'}
        </button>
      )}

      {/* Assigned to me: start session or abandon */}
      {task.status === 'assigned' && isMyTask && (
        <div className="space-y-4">
          {session ? (
            <div className="card border-cyan/30">
              <h3 className="text-xs uppercase tracking-widest text-cyan font-semibold mb-2">
                Session Created
              </h3>
              <p className="text-sm text-text-dim mb-3">
                Use this session ID with the Chrome extension to record your test.
              </p>
              <div className="flex items-center gap-2">
                <code className="text-sm text-cyan bg-cyan/5 px-3 py-1.5 border border-cyan/20 flex-1 font-mono">
                  {session.id}
                </code>
                <button onClick={copySessionId} className="btn btn-cyan" style={{ padding: '0.4rem 0.6rem' }}>
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={handleStartSession}
              disabled={actionLoading}
              className="btn btn-cyan"
            >
              {actionLoading ? 'Creating session...' : 'Start Test Session'}
            </button>
          )}
          <button
            onClick={handleAbandon}
            disabled={actionLoading}
            className="btn btn-red"
          >
            Abandon Task
          </button>
        </div>
      )}

      {/* Submitted: show session viewer */}
      {task.status === 'submitted' && session && (
        <SessionViewer session={session} />
      )}

      {/* Completed: show tx link */}
      {task.status === 'completed' && 'rewardTxDigest' in task && (
        <div className="card border-green/30 glow-green">
          <h3 className="text-xs uppercase tracking-widest text-green font-semibold mb-2">
            Reward Paid
          </h3>
          <a
            href={`https://suiscan.xyz/testnet/tx/${task.rewardTxDigest}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-cyan flex items-center gap-1"
          >
            <ExternalLink className="w-3 h-3" />
            View transaction on Sui Explorer
          </a>
        </div>
      )}

      {/* Rejected: show reason */}
      {task.status === 'rejected' && 'rejectionReason' in task && (
        <div className="card border-red/30">
          <h3 className="text-xs uppercase tracking-widest text-red font-semibold mb-2">
            Rejected
          </h3>
          <p className="text-sm text-text mb-4">{task.rejectionReason}</p>
          <button
            onClick={handlePickUp}
            disabled={actionLoading}
            className="btn btn-cyan"
          >
            Retry Task
          </button>
        </div>
      )}
    </div>
  )
}
