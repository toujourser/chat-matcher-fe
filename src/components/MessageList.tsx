import React, { useEffect, useRef } from 'react'
import { Avatar, Card, CardBody, Image, Modal, ModalContent, useDisclosure } from '@heroui/react'
import type { MessageListProps, Message } from '../types'
import { formatTime, cn } from '../utils'

interface MessageItemProps {
  message: Message
  isOwn: boolean
  onImageClick?: (src: string) => void
}

const MessageItem: React.FC<MessageItemProps> = ({ 
  message, 
  isOwn, 
  onImageClick 
}) => {
  const avatarColor = isOwn ? 'primary' : 'secondary'
  const avatarText = message.from.charAt(0).toUpperCase()

  return (
    <div className={cn(
      'flex gap-3 mb-4 animate-in fade-in slide-in-from-bottom-2 duration-300',
      isOwn && 'flex-row-reverse'
    )}>
      {/* 头像 */}
      <Avatar
        size="sm"
        name={avatarText}
        color={avatarColor}
        className="flex-shrink-0"
      />
      
      {/* 消息内容区域 */}
      <div className={cn(
        'flex flex-col max-w-[70%]',
        isOwn ? 'items-end' : 'items-start'
      )}>
        {/* 用户名和时间 */}
        <div className={cn(
          'flex items-center gap-2 mb-1 text-xs text-default-500',
          isOwn && 'flex-row-reverse'
        )}>
          <span className="font-medium">{message.from}</span>
          <span>{formatTime(message.timestamp)}</span>
        </div>
        
        {/* 消息气泡 */}
        {message.type === 'text' ? (
          <Card 
            className={cn(
              'shadow-sm border-0',
              isOwn 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-default-100 text-default-foreground'
            )}
          >
            <CardBody className="px-3 py-2">
              <p 
                className="text-sm break-words whitespace-pre-wrap select-text"
                data-selectable="true"
              >
                {message.content}
              </p>
            </CardBody>
          </Card>
        ) : message.type === 'image' ? (
          <Card className="p-2 bg-transparent shadow-none">
            <Image
              src={message.content}
              alt="用户发送的图片"
              className="max-w-[200px] max-h-[200px] object-cover cursor-pointer rounded-lg"
              onClick={() => onImageClick?.(message.content)}
            />
          </Card>
        ) : null}
      </div>
    </div>
  )
}

const SystemMessage: React.FC<{ content: string }> = ({ content }) => (
  <div className="flex items-center my-4">
    <div className="flex-1 h-px bg-divider"></div>
    <span className="px-3 text-xs text-default-400 bg-background">
      {content}
    </span>
    <div className="flex-1 h-px bg-divider"></div>
  </div>
)

export const MessageList: React.FC<MessageListProps> = ({ 
  messages, 
  currentUserId, 
  onImageClick 
}) => {
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const { isOpen, onOpen, onOpenChange } = useDisclosure()
  const [selectedImage, setSelectedImage] = React.useState<string>('')

  // 自动滚动到底部
  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleImageClick = (src: string) => {
    setSelectedImage(src)
    onImageClick?.(src)
    onOpen()
  }

  // 如果没有消息，显示欢迎信息
  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center text-default-400">
          <div className="text-4xl mb-2">💬</div>
          <p className="text-sm">开始聊天吧！</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div 
        ref={scrollAreaRef}
        className="flex-1 overflow-y-auto px-4 py-2 space-y-1 scroll-smooth"
        style={{ 
          WebkitOverflowScrolling: 'touch',
          overscrollBehavior: 'contain'
        }}
      >
        {messages.map((message) => {
          if (message.type === 'system') {
            return (
              <SystemMessage 
                key={message.id} 
                content={message.content} 
              />
            )
          }

          return (
            <MessageItem
              key={message.id}
              message={message}
              isOwn={message.from === currentUserId}
              onImageClick={handleImageClick}
            />
          )
        })}
      </div>

      {/* 图片预览模态框 */}
      <Modal 
        isOpen={isOpen} 
        onOpenChange={onOpenChange}
        size="lg"
        placement="center"
        className="mx-4"
      >
        <ModalContent className="bg-transparent shadow-none p-4">
          <Image
            src={selectedImage}
            alt="图片预览"
            className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
          />
        </ModalContent>
      </Modal>
    </>
  )
}