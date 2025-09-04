import React, { useEffect, useRef, useState } from 'react'
import { useChatStore, useMatchStore } from '../stores'
import { wsManager } from '../utils/websocket'
import { chatApi } from '../api'
import { generateId } from '../utils'
import type { Message, WSMessage, MessageType, SystemMessageCategory } from '../types'
import './ChatPage.css'

export const ChatPage: React.FC = () => {
  const [isConnecting, setIsConnecting] = useState(false)
  const [confirmLeave, setConfirmLeave] = useState(false)
  const hasInitialized = useRef(false)
  const messagesRef = useRef<HTMLDivElement>(null)
  
  const {
    currentUser,
    currentRoom,
    partnerId,
    messages,
    connectionStatus,
    addMessage,
    addOrUpdateSystemMessage, // 新增：智能添加系统消息
    clearMessages,
    setConnectionStatus,
    setCurrentPage,
    reset: resetChatState
  } = useChatStore()

  const { reset: resetMatchState } = useMatchStore()

  // 自动滚动到底部
  const scrollToBottom = () => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight
    }
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // 初始化WebSocket连接
  useEffect(() => {
    if (!currentUser || !currentRoom || !partnerId || hasInitialized.current) {
      return
    }

    hasInitialized.current = true
    setIsConnecting(true)

    // 设置WebSocket事件处理器
    wsManager.setEventHandlers({
      onOpen: () => {
        console.log('WebSocket连接已建立')
        setIsConnecting(false)
        addConnectionMessage('已连接到聊天室，开始聊天吧！') // 连接消息
      },
      onMessage: (wsMessage: WSMessage) => {
        // 修复系统消息的类型判断
        const messageType = wsMessage.from === 'system' ? 'system' : wsMessage.type
        
        const message: Message = {
          id: generateId(),
          from: wsMessage.from,
          content: wsMessage.content,
          type: messageType as MessageType,
          timestamp: wsMessage.timestamp ? new Date(wsMessage.timestamp) : new Date(),
          roomId: currentRoom.id
        }
        addMessage(message)
      },
      onClose: () => {
        console.log('WebSocket连接已关闭')
        addConnectionMessage('连接已断开') // 连接消息
      },
      onError: (error) => {
        console.error('WebSocket错误:', error)
        addConnectionMessage('连接错误，请刷新页面重试') // 连接消息
        setIsConnecting(false)
      },
      onReconnect: (attempt) => {
        console.log(`正在重连... (${attempt}/5)`)
        addConnectionMessage(`正在重连... (${attempt}/5)`) // 连接消息
      }
    })

    // 设置连接状态监听
    wsManager.onStatusChange((status) => {
      setConnectionStatus(status)
    })

    // 建立连接
    wsManager.connect(currentRoom.id, currentUser.id)

    return () => {
      if (hasInitialized.current) {
        wsManager.disconnect()
        hasInitialized.current = false
      }
    }
  }, [currentUser, currentRoom, partnerId, addMessage, setConnectionStatus])

  // 添加系统消息（普通类型，不替换）
  const addSystemMessage = (content: string, category: SystemMessageCategory = 'general') => {
    const message: Message = {
      id: generateId(),
      from: 'system',
      content,
      type: 'system',
      timestamp: new Date(),
      roomId: currentRoom?.id || '',
      systemCategory: category
    }
    
    // 根据分类决定是否替换
    if (category === 'general') {
      addMessage(message) // 普通系统消息正常添加
    } else {
      addOrUpdateSystemMessage(message) // 连接和错误消息支持替换
    }
  }
  
  // 添加连接状态消息（会替换相同类型的消息）
  const addConnectionMessage = (content: string) => {
    addSystemMessage(content, 'connection')
  }
  
  // 添加发送错误消息（会替换相同类型的消息）
  const addSendErrorMessage = (content: string) => {
    addSystemMessage(content, 'send-error')
  }

  // 发送文本消息
  const handleSendMessage = (content: string) => {
    if (!currentUser || !currentRoom || connectionStatus !== 'connected') {
      return
    }

    const wsMessage: WSMessage = {
      from: currentUser.id,
      content,
      type: 'text'
    }

    const success = wsManager.sendMessage(wsMessage)
    if (success) {
      const message: Message = {
        id: generateId(),
        from: currentUser.id,
        content,
        type: 'text',
        timestamp: new Date(),
        roomId: currentRoom.id
      }
      addMessage(message)
    } else {
      addSendErrorMessage('消息发送失败，请检查网络连接') // 发送错误消息
    }
  }

  // 发送图片消息
  const handleSendImage = async (file: File) => {
    if (!currentUser || !currentRoom || connectionStatus !== 'connected') {
      return
    }

    try {
      const base64Image = await chatApi.convertImageToBase64(file)
      
      const wsMessage: WSMessage = {
        from: currentUser.id,
        content: base64Image,
        type: 'image'
      }

      const success = wsManager.sendMessage(wsMessage)
      if (success) {
        const message: Message = {
          id: generateId(),
          from: currentUser.id,
          content: base64Image,
          type: 'image',
          timestamp: new Date(),
          roomId: currentRoom.id
        }
        addMessage(message)
      } else {
        addSendErrorMessage('图片发送失败，请检查网络连接') // 发送错误消息
      }
    } catch (error) {
      console.error('发送图片失败:', error)
      addSendErrorMessage('图片处理失败，请重试') // 发送错误消息
    }
  }

  // 离开聊天室
  const handleLeaveChat = () => {
    setConfirmLeave(true)
  }

  // 确认离开
  const confirmLeaveChat = () => {
    wsManager.disconnect()
    clearMessages()
    resetChatState()
    resetMatchState() // 重置匹配状态
    setCurrentPage('match')
    setConfirmLeave(false)
  }

  // 取消离开
  const cancelLeave = () => {
    setConfirmLeave(false)
  }

  // 图片点击查看大图
  const showImageModal = (imageSrc: string) => {
    const modal = document.createElement('div')
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.8);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
      cursor: pointer;
    `
    const img = document.createElement('img')
    img.src = imageSrc
    img.style.cssText = `
      max-width: 90%;
      max-height: 90%;
      border-radius: 8px;
    `
    modal.appendChild(img)
    document.body.appendChild(modal)
    modal.onclick = () => document.body.removeChild(modal)
  }

  // 如果没有必要的数据，返回错误页面
  if (!currentUser || !currentRoom || !partnerId) {
    return (
      <div className="error-page">
        <div className="error-content">
          <div className="error-icon">😅</div>
          <h2>页面异常</h2>
          <p>聊天室信息丢失，请重新开始匹配</p>
          <button 
            className="back-btn"
            onClick={() => setCurrentPage('match')}
          >
            返回匹配页面
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="chat-page show">
      {/* 聊天室头部 */}
      <div className="chat-header">
        <div className="chat-info">
          <h3>房间: {currentRoom.id}</h3>
          <p>对方: {partnerId}</p>
        </div>
        <button className="leave-btn" onClick={handleLeaveChat}>
          离开
        </button>
      </div>

      {/* 消息列表 */}
      <div ref={messagesRef} className="messages">
        {messages.length === 0 ? (
          <div className="empty-messages">
            <div className="empty-icon">💬</div>
            <p>开始聊天吧！</p>
          </div>
        ) : (
          messages.map((message) => {
            if (message.type === 'system') {
              return (
                <div key={message.id} className="system-message">
                  <span className="system-text">{message.content}</span>
                </div>
              )
            }

            const isOwn = message.from === currentUser.id
            return (
              <div key={message.id} className={`message-group ${isOwn ? 'own' : ''}`}>
                <div className="avatar">
                  {message.from.charAt(0).toUpperCase()}
                </div>
                <div className="message-content">
                  <div className="message-header">
                    <span className="sender-name">{message.from}</span>
                    <span className="message-time">
                      {new Date(message.timestamp).toLocaleTimeString('zh-CN', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <div className={`message ${isOwn ? 'own' : 'other'} ${message.type}`}>
                    {message.type === 'text' ? (
                      message.content
                    ) : message.type === 'image' ? (
                      <img
                        src={message.content}
                        alt="用户发送的图片"
                        onClick={() => showImageModal(message.content)}
                      />
                    ) : null}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* 消息输入 */}
      <MessageInput
        onSendMessage={handleSendMessage}
        onSendImage={handleSendImage}
        disabled={connectionStatus !== 'connected' || isConnecting}
      />

      {/* 离开确认模态框 */}
      {confirmLeave && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>确认离开</h3>
            </div>
            <div className="modal-body">
              <p>确定要离开聊天室吗？离开后将无法恢复当前聊天记录。</p>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={cancelLeave}>
                取消
              </button>
              <button className="btn-confirm" onClick={confirmLeaveChat}>
                确认离开
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// 消息输入组件
interface MessageInputProps {
  onSendMessage: (content: string) => void
  onSendImage: (file: File) => void
  disabled?: boolean
}

const MessageInput: React.FC<MessageInputProps> = ({ 
  onSendMessage, 
  onSendImage, 
  disabled = false 
}) => {
  const [message, setMessage] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSend = () => {
    const content = message.trim()
    if (!content || disabled) return

    onSendMessage(content)
    setMessage('')
    
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const validation = chatApi.validateImageFile(file)
    if (!validation.valid) {
      alert(validation.error)
      return
    }

    setSelectedFile(file)
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
  }

  const handleSendImage = () => {
    if (!selectedFile) return
    onSendImage(selectedFile)
    handleCancelImage()
  }

  const handleCancelImage = () => {
    setSelectedFile(null)
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl('')
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const autoResize = () => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      const scrollHeight = textarea.scrollHeight
      const maxHeight = 120
      const minHeight = 36
      
      const newHeight = Math.min(Math.max(scrollHeight, minHeight), maxHeight)
      textarea.style.height = newHeight + 'px'
      
      // 只有在内容超出最大高度时才显示滚动条
      if (scrollHeight > maxHeight) {
        textarea.style.overflowY = 'auto'
      } else {
        textarea.style.overflowY = 'hidden'
      }
    }
  }

  useEffect(() => {
    autoResize()
  }, [message])

  return (
    <>
      {selectedFile && (
        <div className="image-preview" style={{ display: 'block' }}>
          <img src={previewUrl} alt="图片预览" />
          <div className="preview-actions">
            <button className="preview-btn preview-send" onClick={handleSendImage}>
              发送图片
            </button>
            <button className="preview-btn preview-cancel" onClick={handleCancelImage}>
              取消
            </button>
          </div>
        </div>
      )}
      
      <div className="message-input-group">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden-file-input"
          onChange={handleFileSelect}
        />
        <button
          className="image-btn"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          title="发送图片"
        >
          📷
        </button>
        
        <textarea
          ref={textareaRef}
          className="message-input"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={disabled ? '连接中，请稍候...' : '输入消息...'}
          disabled={disabled}
          maxLength={500}
          rows={1}
        />
        
        <button
          className="send-btn"
          onClick={handleSend}
          disabled={!message.trim() || disabled}
        >
          发送
        </button>
      </div>
    </>
  )
}