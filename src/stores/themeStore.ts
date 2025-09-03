import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ThemeMode } from '../types'

interface ThemeState {
  mode: ThemeMode
  isDark: boolean
  toggleTheme: () => void
  setTheme: (mode: ThemeMode) => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'dark',
      isDark: true,
      
      toggleTheme: () => {
        const currentMode = get().mode
        const newMode: ThemeMode = currentMode === 'dark' ? 'light' : 'dark'
        set({ 
          mode: newMode, 
          isDark: newMode === 'dark' 
        })
        
        // 更新HTML元素的data-theme属性
        if (newMode === 'light') {
          document.documentElement.setAttribute('data-theme', 'light')
        } else {
          document.documentElement.removeAttribute('data-theme')
        }
      },
      
      setTheme: (mode: ThemeMode) => {
        set({ 
          mode, 
          isDark: mode === 'dark' 
        })
        
        // 更新HTML元素的data-theme属性
        if (mode === 'light') {
          document.documentElement.setAttribute('data-theme', 'light')
        } else {
          document.documentElement.removeAttribute('data-theme')
        }
      }
    }),
    {
      name: 'chat-theme-storage',
      partialize: (state) => ({ mode: state.mode })
    }
  )
)

// 初始化主题
export const initializeTheme = () => {
  const { mode, setTheme } = useThemeStore.getState()
  setTheme(mode)
}