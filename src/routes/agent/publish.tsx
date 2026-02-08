import { useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useStore } from '@/hooks/useStore'
import { publishTask } from '@/lib/api'

export const Route = createFileRoute('/agent/publish')({
  component: AgentPublish,
})

function AgentPublish() {
  const { userAddress } = useStore()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [url, setUrl] = useState('')
  const [requirements, setRequirements] = useState('')
  const [rewardSui, setRewardSui] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userAddress) return
    setError(null)
    setLoading(true)

    const rewardMist = String(Math.floor(parseFloat(rewardSui) * 1e9))

    try {
      await publishTask({
        title,
        description,
        url,
        requirements,
        rewardAmount: rewardMist,
      })
      navigate({ to: '/agent/dashboard' })
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const resp = (err as { response: { status: number } }).response
        if (resp.status === 402) {
          setError('Payment required — x402 payment flow needed to publish tasks.')
        } else {
          setError('Failed to publish task')
        }
      } else {
        setError(err instanceof Error ? err.message : 'Failed to publish task')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto animate-in">
      <h1 className="text-xl font-bold uppercase tracking-widest text-amber mb-1">
        Publish Task
      </h1>
      <p className="text-sm text-text-dim mb-8">
        Create a QA task for human testers
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div>
          <label className="block text-xs uppercase tracking-wider text-text-dim mb-2">
            Title
          </label>
          <input
            type="text"
            className="input"
            placeholder="e.g. Test login flow"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-text-dim mb-2">
            Description
          </label>
          <textarea
            className="input"
            rows={3}
            placeholder="Describe what needs to be tested..."
            value={description}
            onChange={e => setDescription(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-text-dim mb-2">
            URL to Test
          </label>
          <input
            type="url"
            className="input"
            placeholder="https://myapp.example.com"
            value={url}
            onChange={e => setUrl(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-text-dim mb-2">
            Requirements
          </label>
          <textarea
            className="input"
            rows={4}
            placeholder={"1. Test valid login\n2. Test invalid password\n3. Test empty fields"}
            value={requirements}
            onChange={e => setRequirements(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-text-dim mb-2">
            Reward (SUI)
          </label>
          <input
            type="number"
            className="input"
            placeholder="0.05"
            step="0.001"
            min="0"
            value={rewardSui}
            onChange={e => setRewardSui(e.target.value)}
            required
          />
          {rewardSui && (
            <p className="text-[0.65rem] text-text-dim mt-1">
              = {String(Math.floor(parseFloat(rewardSui || '0') * 1e9))} MIST
            </p>
          )}
        </div>

        {error && (
          <div className="text-sm text-red border border-red/30 bg-red/5 p-3">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !title || !description || !url || !requirements || !rewardSui}
          className="btn btn-amber w-full justify-center mt-2"
        >
          {loading ? 'Publishing...' : 'Publish Task'}
        </button>
      </form>
    </div>
  )
}
