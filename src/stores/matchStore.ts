import { create } from 'zustand'
import type { MatchState, MatchStatus } from '../types'

interface MatchStore extends MatchState {
  // Actions
  setStatus: (status: MatchStatus) => void
  setErrorMessage: (message: string | null) => void
  incrementRetryCount: () => void
  resetRetryCount: () => void
  reset: () => void
}

const initialState: MatchState = {
  status: 'idle',
  errorMessage: null,
  retryCount: 0
}

export const useMatchStore = create<MatchStore>((set) => ({
  ...initialState,
  
  setStatus: (status: MatchStatus) => {
    set({ status })
  },
  
  setErrorMessage: (message: string | null) => {
    set({ errorMessage: message })
  },
  
  incrementRetryCount: () => {
    set((state) => ({ retryCount: state.retryCount + 1 }))
  },
  
  resetRetryCount: () => {
    set({ retryCount: 0 })
  },
  
  reset: () => {
    set(initialState)
  }
}))

// 选择器
export const selectMatchStatus = (state: MatchStore) => state.status
export const selectErrorMessage = (state: MatchStore) => state.errorMessage
export const selectRetryCount = (state: MatchStore) => state.retryCount