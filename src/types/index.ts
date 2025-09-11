// 聊天相关类型定义

// 用户信息
export interface User {
  id: string
  name: string
  avatar?: string
  isOnline?: boolean
}

// 聊天房间信息
export interface ChatRoom {
  id: string
  participants: User[]
  createdAt: Date
  isActive: boolean
}

// 消息类型
export type MessageType = 'text' | 'image' | 'system'

// 系统消息分类
export type SystemMessageCategory = 'connection' | 'send-error' | 'general'

// 消息接口
export interface Message {
  id: string
  from: string
  content: string
  type: MessageType
  timestamp: Date
  roomId?: string
  systemCategory?: SystemMessageCategory // 系统消息分类，用于消息替换
}

// WebSocket消息格式
export interface WSMessage {
  from: string
  content: string
  type: MessageType
  timestamp?: string
}

// 匹配请求
export interface MatchRequest {
  user_id: string
}

// 匹配响应
export interface MatchResponse {
  matched: boolean
  room_id?: string
  partner_id?: string
  message?: string
}

// API 响应通用格式
export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  error?: string
}

// 应用状态相关类型
export type AppPage = 'match' | 'chat' | 'login'

export type MatchStatus = 'idle' | 'matching' | 'matched' | 'failed'

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting'

// 主题类型
export type ThemeMode = 'light' | 'dark'

export interface ThemeConfig {
  mode: ThemeMode
}

// 应用配置
export interface AppConfig {
  backendUrl: string
  websocketUrl: string
  maxImageSize: number // bytes
  maxMessageLength: number
  matchRetryInterval: number // ms
}

// 聊天状态
export interface ChatState {
  currentPage: AppPage
  currentUser: User | null
  currentRoom: ChatRoom | null
  partnerId: string | null
  messages: Message[]
  connectionStatus: ConnectionStatus
  isTyping: boolean
}

// 匹配状态
export interface MatchState {
  status: MatchStatus
  errorMessage: string | null
  retryCount: number
}

// 输入组件的 props
export interface MessageInputProps {
  onSendMessage: (content: string) => void
  onSendImage: (file: File) => void
  disabled?: boolean
  placeholder?: string
}

// 消息列表组件的 props
export interface MessageListProps {
  messages: Message[]
  currentUserId: string
  onImageClick?: (src: string) => void
}

// 主题切换组件的 props
export interface ThemeToggleProps {
  isDark: boolean
  onToggle: () => void
}