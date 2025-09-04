import type { AppConfig } from '../types'

// 根据环境获取后端地址
const getBackendUrl = (): string => {
  if (typeof window === 'undefined') return 'http://localhost:9093'
  
  // 开发环境使用本地地址，生产环境使用服务器地址
  return import.meta.env.DEV 
    ? 'http://localhost:9093'
    : 'http://123.60.183.5'
}

// 根据环境获取WebSocket地址
const getWebSocketUrl = (): string => {
  if (typeof window === 'undefined') return 'ws://localhost:9093'
  
  // 开发环境使用本地地址，生产环境使用服务器地址
  return import.meta.env.DEV
    ? 'ws://localhost:9093'
    : 'ws://123.60.183.5'
}

export const appConfig: AppConfig = {
  backendUrl: getBackendUrl(),
  websocketUrl: getWebSocketUrl(),
  maxImageSize: 5 * 1024 * 1024, // 5MB
  maxMessageLength: 500,
  matchRetryInterval: 5000 // 5秒
}

// API 基础配置
export const API_ENDPOINTS = {
  MATCH: '/api/match',
  WEBSOCKET: '/api/ws'
} as const

// HTTP 请求默认配置
export const defaultRequestConfig: RequestInit = {
  headers: {
    'Content-Type': 'application/json',
  },
}