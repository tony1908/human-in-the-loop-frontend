import { createContext, useContext } from 'react'

export interface StoreState {
  role: 'tester' | 'agent' | null
  userAddress: string | null
  userName: string | null
}

export interface StoreActions {
  setRole: (role: 'tester' | 'agent') => void
  setUser: (address: string, name: string) => void
  logout: () => void
}

export type Store = StoreState & StoreActions

const STORAGE_KEY = 'hitl-store'

export function loadStore(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as StoreState
  } catch { /* ignore */ }
  return { role: null, userAddress: null, userName: null }
}

export function saveStore(state: StoreState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export const StoreContext = createContext<Store | null>(null)

export function useStore(): Store {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
