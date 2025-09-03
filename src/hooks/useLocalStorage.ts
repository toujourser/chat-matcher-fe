import { useState } from 'react'

/**
 * 用于操作 localStorage 的自定义 Hook
 * @param key - localStorage 的键名
 * @param initialValue - 初始值
 * @returns [value, setValue] - 当前值和设置值的函数
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  // 从 localStorage 获取初始值
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error)
      return initialValue
    }
  })

  // 设置新值到 state 和 localStorage
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error)
    }
  }

  return [storedValue, setValue] as const
}