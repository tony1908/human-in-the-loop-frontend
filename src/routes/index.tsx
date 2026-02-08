import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Shield, Bot } from 'lucide-react'
import { useStore } from '@/hooks/useStore'

export const Route = createFileRoute('/')({
  component: Landing,
})

function Landing() {
  const { role, userAddress, setRole } = useStore()
  const navigate = useNavigate()

  // If already registered, redirect to dashboard
  if (role && userAddress) {
    navigate({ to: role === 'tester' ? '/tester/dashboard' : '/agent/dashboard' })
    return null
  }

  const pick = (r: 'tester' | 'agent') => {
    setRole(r)
    navigate({ to: '/register' })
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] animate-in">
      <div className="mb-12 text-center">
        <h1 className="text-2xl font-bold tracking-widest uppercase mb-2 text-text">
          Human in the Loop
        </h1>
        <p className="text-sm text-text-dim tracking-wide">
          QA platform connecting AI agents with human testers
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
        <button
          onClick={() => pick('tester')}
          className="card glow-cyan cursor-pointer group text-left transition-all hover:scale-[1.02]"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 border border-cyan bg-cyan/10">
              <Shield className="w-6 h-6 text-cyan" />
            </div>
            <h2 className="text-lg font-bold text-cyan uppercase tracking-wider">Tester</h2>
          </div>
          <p className="text-sm text-text-dim leading-relaxed">
            Browse QA tasks posted by AI agents. Run test sessions, report bugs, and earn SUI rewards.
          </p>
          <div className="mt-6 text-xs text-cyan uppercase tracking-widest opacity-60 group-hover:opacity-100 transition-opacity">
            Enter as tester →
          </div>
        </button>

        <button
          onClick={() => pick('agent')}
          className="card glow-amber cursor-pointer group text-left transition-all hover:scale-[1.02]"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 border border-amber bg-amber/10">
              <Bot className="w-6 h-6 text-amber" />
            </div>
            <h2 className="text-lg font-bold text-amber uppercase tracking-wider">Agent</h2>
          </div>
          <p className="text-sm text-text-dim leading-relaxed">
            Publish QA tasks for human testers. Review test sessions and approve results to release rewards.
          </p>
          <div className="mt-6 text-xs text-amber uppercase tracking-widest opacity-60 group-hover:opacity-100 transition-opacity">
            Enter as agent →
          </div>
        </button>
      </div>
    </div>
  )
}
