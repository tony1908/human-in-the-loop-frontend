import { useState, useCallback } from 'react'
import { Outlet, createRootRoute } from '@tanstack/react-router'
import { StoreContext, loadStore, saveStore } from '@/hooks/useStore'
import type { StoreState, Store } from '@/hooks/useStore'
import { Layout } from '@/components/Layout'

function RootComponent() {
  const [state, setState] = useState<StoreState>(loadStore)

  const setRole = useCallback((role: 'tester' | 'agent') => {
    setState(prev => {
      const next = { ...prev, role }
      saveStore(next)
      return next
    })
  }, [])

  const setUser = useCallback((address: string, name: string) => {
    setState(prev => {
      const next = { ...prev, userAddress: address, userName: name }
      saveStore(next)
      return next
    })
  }, [])

  const logout = useCallback(() => {
    const next: StoreState = { role: null, userAddress: null, userName: null }
    saveStore(next)
    setState(next)
  }, [])

  const store: Store = { ...state, setRole, setUser, logout }

  return (
    <StoreContext value={store}>
      <Layout>
        <Outlet />
      </Layout>
    </StoreContext>
  )
}

export const Route = createRootRoute({
  component: RootComponent,
})
