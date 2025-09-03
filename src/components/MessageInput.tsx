import React, { useState, useRef, useEffect } from 'react'
import { 
  Button, 
  Textarea, 
  Card, 
  CardBody,
  Image,
  Spacer
} from '@heroui/react'
import { CameraIcon, PaperAirplaneIcon, XMarkIcon } from '@heroicons/react/24/outline'
import type { MessageInputProps } from '../types'
import { chatApi } from '../api'
import { isMobile } from '../utils'

export const MessageInput: React.FC<MessageInputProps> = ({
  onSendMessage,
  onSendImage,
  disabled = false,
  placeholder = '输入消息...'
}) => {
  const [message, setMessage] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [isUploading, setIsUploading] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 自动调整输入框高度
  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      const scrollHeight = textarea.scrollHeight
      const maxHeight = isMobile() ? 100 : 120
      const minHeight = isMobile() ? 40 : 36
      
      const newHeight = Math.min(Math.max(scrollHeight, minHeight), maxHeight)
      textarea.style.height = newHeight + 'px'
      
      if (scrollHeight > maxHeight) {
        textarea.style.overflowY = 'auto'
      } else {
        textarea.style.overflowY = 'hidden'
      }
    }
  }

  useEffect(() => {
    adjustTextareaHeight()
  }, [message])

  const handleSendMessage = () => {
    const content = message.trim()
    if (!content || disabled) return

    onSendMessage(content)
    setMessage('')
    
    // 重置输入框高度
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    }, 0)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (e.shiftKey) {
        // Shift+Enter 换行
        return
      } else {
        // Enter 发送消息
        e.preventDefault()
        handleSendMessage()
      }
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // 验证文件
    const validation = chatApi.validateImageFile(file)
    if (!validation.valid) {
      alert(validation.error)
      return
    }

    setSelectedFile(file)
    
    // 创建预览URL
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
  }

  const handleSendImage = async () => {
    if (!selectedFile || isUploading) return

    setIsUploading(true)
    try {
      onSendImage(selectedFile)
      handleCancelImage()
    } catch (error) {
      console.error('发送图片失败:', error)
      alert('发送图片失败，请重试')
    } finally {
      setIsUploading(false)
    }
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

  const canSendMessage = message.trim().length > 0 && !disabled
  const canSendImage = selectedFile && !disabled && !isUploading

  return (
    <div className="border-t border-divider bg-background p-4 space-y-3">
      {/* 图片预览 */}
      {selectedFile && (
        <Card className="relative">
          <CardBody className="p-3">
            <div className="flex items-center gap-3">
              <Image
                src={previewUrl}
                alt="图片预览"
                className="w-16 h-16 object-cover rounded-lg"
              />
              <div className="flex-1">
                <p className="text-sm font-medium">{selectedFile.name}</p>
                <p className="text-xs text-default-500">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  color="primary"
                  isDisabled={!canSendImage}
                  isLoading={isUploading}
                  onPress={handleSendImage}
                >
                  发送
                </Button>
                <Button
                  size="sm"
                  variant="light"
                  isIconOnly
                  onPress={handleCancelImage}
                >
                  <XMarkIcon className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* 输入区域 */}
      <div className="flex items-end gap-2">
        {/* 文件选择按钮 */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileSelect}
        />
        <Button
          isIconOnly
          variant="ghost"
          size="md"
          isDisabled={disabled}
          onPress={() => fileInputRef.current?.click()}
          className="text-default-500 hover:text-primary flex-shrink-0"
        >
          <CameraIcon className="w-5 h-5" />
        </Button>

        {/* 消息输入框 */}
        <Textarea
          ref={textareaRef}
          value={message}
          onValueChange={setMessage}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          isDisabled={disabled}
          minRows={1}
          maxRows={isMobile() ? 4 : 5}
          classNames={{
            base: "flex-1",
            input: "resize-none",
            inputWrapper: "bg-default-100 border-0 shadow-none"
          }}
          style={{
            fontSize: isMobile() ? '16px' : '14px' // 防止iOS自动缩放
          }}
        />

        {/* 发送按钮 */}
        <Button
          isIconOnly
          color="primary"
          size="md"
          isDisabled={!canSendMessage}
          onPress={handleSendMessage}
          className="flex-shrink-0"
        >
          <PaperAirplaneIcon className="w-5 h-5" />
        </Button>
      </div>

      {/* 提示文字 */}
      <div className="flex justify-between text-xs text-default-400">
        <span>Shift+Enter 换行</span>
        <span>{message.length}/500</span>
      </div>
    </div>
  )
}