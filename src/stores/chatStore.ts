import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type { 
  ChatState, 
  User, 
  ChatRoom, 
  Message, 
  AppPage, 
  ConnectionStatus 
} from '../types'

interface ChatStore extends ChatState {
  // Actions
  setCurrentPage: (page: AppPage) => void
  setCurrentUser: (user: User | null) => void
  setCurrentRoom: (room: ChatRoom | null) => void
  setPartnerId: (partnerId: string | null) => void
  addMessage: (message: Message) => void
  addOrUpdateSystemMessage: (message: Message) => void // 新增：智能添加系统消息
  clearMessages: () => void
  setConnectionStatus: (status: ConnectionStatus) => void
  setIsTyping: (isTyping: boolean) => void
  reset: () => void
}

const initialState: ChatState = {
  currentPage: 'match',
  currentUser: null,
  currentRoom: null,
  partnerId: null,
  messages: [],
  connectionStatus: 'disconnected',
  isTyping: false
}

export const useChatStore = create<ChatStore>()(
  subscribeWithSelector(
    (set) => ({
      ...initialState,
      
      setCurrentPage: (page: AppPage) => {
        set({ currentPage: page })
      },
      
      setCurrentUser: (user: User | null) => {
        set({ currentUser: user })
      },
      
      setCurrentRoom: (room: ChatRoom | null) => {
        set({ currentRoom: room })
      },
      
      setPartnerId: (partnerId: string | null) => {
        set({ partnerId })
      },
      
      addMessage: (message: Message) => {
        set((state) => ({
          messages: [...state.messages, message]
        }))
      },
      
      addOrUpdateSystemMessage: (message: Message) => {
        set((state) => {
          // 如果是系统消息且有分类，尝试替换相同分类的消息
          if (message.type === 'system' && message.systemCategory) {
            const existingIndex = state.messages.findIndex(
              msg => msg.type === 'system' && 
                     msg.systemCategory === message.systemCategory
            )
            
            if (existingIndex !== -1) {
              // 移除旧消息，并将新消息添加到末尾，确保系统消息显示在最下面
              const updatedMessages = state.messages.filter((_, index) => index !== existingIndex)
              return { messages: [...updatedMessages, message] }
            }
          }
          
          // 如果没有找到可替换的消息，正常添加到末尾
          return { messages: [...state.messages, message] }
        })
      },
      
      clearMessages: () => {
        set({ messages: [] })
      },
      
      setConnectionStatus: (status: ConnectionStatus) => {
        set({ connectionStatus: status })
      },
      
      setIsTyping: (isTyping: boolean) => {
        set({ isTyping })
      },
      
      reset: () => {
        set(initialState)
      }
    })
  )
)

// 选择器
export const selectCurrentUser = (state: ChatStore) => state.currentUser
export const selectCurrentRoom = (state: ChatStore) => state.currentRoom
export const selectMessages = (state: ChatStore) => state.messages
export const selectConnectionStatus = (state: ChatStore) => state.connectionStatus
export const selectCurrentPage = (state: ChatStore) => state.currentPage