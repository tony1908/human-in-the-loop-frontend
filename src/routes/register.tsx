import { useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useStore } from '@/hooks/useStore'
import { registerTester, registerAgent } from '@/lib/api'

export const Route = createFileRoute('/register')({
  component: Register,
})

function Register() {
  const { role, setUser } = useStore()
  const navigate = useNavigate()

  const [address, setAddress] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!role) {
    navigate({ to: '/' })
    return null
  }

  const isTester = role === 'tester'
  const accent = isTester ? 'cyan' : 'amber'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      if (isTester) {
        await registerTester({ address, name })
      } else {
        await registerAgent({ address, name })
      }
      setUser(address, name)
      navigate({ to: isTester ? '/tester/dashboard' : '/agent/dashboard' })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto animate-in">
      <h1 className={`text-xl font-bold uppercase tracking-widest mb-1 text-${accent}`}>
        Register as {role}
      </h1>
      <p className="text-sm text-text-dim mb-8">
        Enter your details to get started
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div>
          <label className="block text-xs uppercase tracking-wider text-text-dim mb-2">
            Wallet Address
          </label>
          <input
            type="text"
            className="input"
            placeholder="0x..."
            value={address}
            onChange={e => setAddress(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-text-dim mb-2">
            Display Name
          </label>
          <input
            type="text"
            className="input"
            placeholder="Your name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />
        </div>

        {error && (
          <div className="text-sm text-red border border-red/30 bg-red/5 p-3">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !address || !name}
          className={`btn btn-${accent} w-full justify-center mt-2`}
        >
          {loading ? 'Registering...' : 'Register'}
        </button>
      </form>
    </div>
  )
}
