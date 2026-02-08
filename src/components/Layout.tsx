import { Link, useNavigate } from '@tanstack/react-router'
import { LogOut, Shield, Bot, Activity } from 'lucide-react'
import { useStore } from '@/hooks/useStore'

export function Layout({ children }: { children: React.ReactNode }) {
  const { role, userName, userAddress, logout } = useStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate({ to: '/' })
  }

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="border-b border-border bg-surface px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 no-underline">
            <Activity className="w-5 h-5 text-cyan" />
            <span className="text-sm font-bold tracking-widest uppercase text-text">HITL</span>
          </Link>

          {role === 'tester' && (
            <div className="flex items-center gap-4">
              <Link
                to="/tester/dashboard"
                className="text-xs uppercase tracking-wider text-text-dim hover:text-cyan no-underline transition-colors"
              >
                Dashboard
              </Link>
            </div>
          )}

          {role === 'agent' && (
            <div className="flex items-center gap-4">
              <Link
                to="/agent/dashboard"
                className="text-xs uppercase tracking-wider text-text-dim hover:text-amber no-underline transition-colors"
              >
                Dashboard
              </Link>
              <Link
                to="/agent/publish"
                className="text-xs uppercase tracking-wider text-text-dim hover:text-amber no-underline transition-colors"
              >
                Publish
              </Link>
            </div>
          )}
        </div>

        {role && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              {role === 'tester' ? (
                <Shield className="w-4 h-4 text-cyan" />
              ) : (
                <Bot className="w-4 h-4 text-amber" />
              )}
              <span className="text-xs text-text-dim">
                {userName}
              </span>
              <span className="text-xs text-text-dim opacity-50">
                {userAddress ? `${userAddress.slice(0, 6)}...${userAddress.slice(-4)}` : ''}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="btn text-text-dim border-border hover:text-red hover:border-red"
              style={{ padding: '0.3rem 0.6rem' }}
            >
              <LogOut className="w-3 h-3" />
            </button>
          </div>
        )}
      </nav>

      <main className="flex-1 p-6 max-w-6xl mx-auto w-full">
        {children}
      </main>
    </div>
  )
}
