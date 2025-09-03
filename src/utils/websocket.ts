import type { WSMessage, ConnectionStatus } from '../types'
import { chatApi } from '../api'

export type WebSocketEventType = 'open' | 'message' | 'close' | 'error' | 'reconnect'

export interface WebSocketEventHandler {
  onOpen?: () => void
  onMessage?: (message: WSMessage) => void
  onClose?: () => void
  onError?: (error: Event) => void
  onReconnect?: (attempt: number) => void
}

export class WebSocketManager {
  private ws: WebSocket | null = null
  private roomId: string | null = null
  private userId: string | null = null
  private handlers: WebSocketEventHandler = {}
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectInterval = 1000 // 1秒
  private connectionStatus: ConnectionStatus = 'disconnected'
  private statusChangeCallback?: (status: ConnectionStatus) => void

  constructor(handlers: WebSocketEventHandler = {}) {
    this.handlers = handlers
  }

  /**
   * 连接WebSocket
   */
  connect(roomId: string, userId: string): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      console.warn('WebSocket已连接，忽略重复连接请求')
      return
    }

    this.roomId = roomId
    this.userId = userId
    this.setConnectionStatus('connecting')

    try {
      this.ws = chatApi.createWebSocket(roomId, userId)
      this.setupEventListeners()
    } catch (error) {
      console.error('创建WebSocket连接失败:', error)
      this.setConnectionStatus('disconnected')
      this.handlers.onError?.(error as Event)
    }
  }

  /**
   * 断开连接
   */
  disconnect(): void {
    this.reconnectAttempts = 0
    
    if (this.ws) {
      // 移除事件监听器以避免重连
      this.ws.onopen = null
      this.ws.onmessage = null
      this.ws.onclose = null
      this.ws.onerror = null
      
      if (this.ws.readyState === WebSocket.OPEN) {
        this.ws.close(1000, '用户主动断开连接')
      }
      this.ws = null
    }
    
    this.setConnectionStatus('disconnected')
  }

  /**
   * 发送消息
   */
  sendMessage(message: WSMessage): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('WebSocket未连接，无法发送消息')
      return false
    }

    return chatApi.sendWebSocketMessage(this.ws, message)
  }

  /**
   * 获取连接状态
   */
  getConnectionStatus(): ConnectionStatus {
    return this.connectionStatus
  }

  /**
   * 设置状态变化回调
   */
  onStatusChange(callback: (status: ConnectionStatus) => void): void {
    this.statusChangeCallback = callback
  }

  /**
   * 设置事件处理器
   */
  setEventHandlers(handlers: WebSocketEventHandler): void {
    this.handlers = { ...this.handlers, ...handlers }
  }

  private setupEventListeners(): void {
    if (!this.ws) return

    this.ws.onopen = () => {
      console.log('WebSocket连接已建立')
      this.reconnectAttempts = 0
      this.setConnectionStatus('connected')
      this.handlers.onOpen?.()
    }

    this.ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data) as WSMessage
        this.handlers.onMessage?.(message)
      } catch (error) {
        console.error('解析WebSocket消息失败:', error)
      }
    }

    this.ws.onclose = (event) => {
      console.log('WebSocket连接已关闭', event.code, event.reason)
      this.setConnectionStatus('disconnected')
      this.handlers.onClose?.()
      
      // 如果不是正常关闭（1000）或用户主动关闭，尝试重连
      if (event.code !== 1000 && this.shouldReconnect()) {
        this.attemptReconnect()
      }
    }

    this.ws.onerror = (error) => {
      console.error('WebSocket错误:', error)
      this.setConnectionStatus('disconnected')
      this.handlers.onError?.(error)
    }
  }

  private shouldReconnect(): boolean {
    return this.reconnectAttempts < this.maxReconnectAttempts && 
           this.roomId !== null && 
           this.userId !== null
  }

  private attemptReconnect(): void {
    if (!this.shouldReconnect()) return

    this.reconnectAttempts++
    this.setConnectionStatus('reconnecting')
    
    console.log(`尝试重连 WebSocket (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)
    this.handlers.onReconnect?.(this.reconnectAttempts)

    setTimeout(() => {
      if (this.roomId && this.userId) {
        this.connect(this.roomId, this.userId)
      }
    }, this.reconnectInterval * this.reconnectAttempts) // 递增延迟
  }

  private setConnectionStatus(status: ConnectionStatus): void {
    if (this.connectionStatus !== status) {
      this.connectionStatus = status
      this.statusChangeCallback?.(status)
    }
  }
}

// 创建全局WebSocket管理器实例
export const wsManager = new WebSocketManager()