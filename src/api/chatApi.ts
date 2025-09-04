import type { MatchRequest, MatchResponse, WSMessage } from '../types'
import { appConfig, API_ENDPOINTS, defaultRequestConfig } from './config'

export class ChatAPI {
  private static instance: ChatAPI
  
  private constructor() {}
  
  public static getInstance(): ChatAPI {
    if (!ChatAPI.instance) {
      ChatAPI.instance = new ChatAPI()
    }
    return ChatAPI.instance
  }
  
  /**
   * 请求匹配
   */
  async requestMatch(userId: string, signal?: AbortSignal): Promise<MatchResponse> {
    try {
      const response = await fetch(`${appConfig.backendUrl}${API_ENDPOINTS.MATCH}`, {
        ...defaultRequestConfig,
        method: 'POST',
        body: JSON.stringify({ user_id: userId } satisfies MatchRequest),
        signal // 添加 AbortSignal 支持
      })
      
      if (!response.ok) {
        throw new Error(`匹配请求失败: ${response.status} ${response.statusText}`)
      }
      
      return await response.json() as MatchResponse
    } catch (error) {
      // 如果是取消操作，不显示错误
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('ABORTED')
      }
      console.error('匹配请求失败:', error)
      throw new Error(error instanceof Error ? error.message : '网络错误，请重试')
    }
  }
  
  /**
   * 创建WebSocket连接
   */
  createWebSocket(roomId: string, userId: string): WebSocket {
    const wsUrl = `${appConfig.websocketUrl}${API_ENDPOINTS.WEBSOCKET}?room=${encodeURIComponent(roomId)}&user=${encodeURIComponent(userId)}`
    return new WebSocket(wsUrl)
  }
  
  /**
   * 发送WebSocket消息
   */
  sendWebSocketMessage(ws: WebSocket, message: WSMessage): boolean {
    if (ws.readyState !== WebSocket.OPEN) {
      console.warn('WebSocket 连接未打开，无法发送消息')
      return false
    }
    
    try {
      ws.send(JSON.stringify(message))
      return true
    } catch (error) {
      console.error('发送消息失败:', error)
      return false
    }
  }
  
  /**
   * 验证图片文件
   */
  validateImageFile(file: File): { valid: boolean; error?: string } {
    // 检查文件类型
    if (!file.type.startsWith('image/')) {
      return { valid: false, error: '请选择图片文件' }
    }
    
    // 检查文件大小
    if (file.size > appConfig.maxImageSize) {
      return { 
        valid: false, 
        error: `图片大小不能超过 ${Math.round(appConfig.maxImageSize / 1024 / 1024)}MB` 
      }
    }
    
    return { valid: true }
  }
  
  /**
   * 将图片文件转换为Base64
   */
  async convertImageToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const result = reader.result as string
        resolve(result)
      }
      reader.onerror = () => {
        reject(new Error('读取图片文件失败'))
      }
      reader.readAsDataURL(file)
    })
  }
}

// 导出单例实例
export const chatApi = ChatAPI.getInstance()