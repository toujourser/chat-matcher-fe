import React from 'react'
import { useThemeStore } from '../stores'
import type { ThemeToggleProps } from '../types'
import './ThemeToggle.css'

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ 
  isDark, 
  onToggle 
}) => {
  return (
    <button
      className="theme-toggle"
      onClick={onToggle}
      title={isDark ? '切换到浅色主题' : '切换到深色主题'}
    >
      {isDark ? '🌞' : '🌙'}
    </button>
  )
}

// 使用store的版本
export const ThemeToggleWithStore: React.FC = () => {
  const { isDark, toggleTheme } = useThemeStore()
  
  return (
    <ThemeToggle 
      isDark={isDark} 
      onToggle={toggleTheme} 
    />
  )
}