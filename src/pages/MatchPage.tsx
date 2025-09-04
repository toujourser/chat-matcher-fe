import React, { useState, useEffect } from 'react'
import { useMatchStore, useChatStore } from '../stores'
import { chatApi } from '../api'
import { generateRandomName } from '../utils'
import type { User } from '../types'
import './MatchPage.css'

export const MatchPage: React.FC = () => {
  const [username, setUsername] = useState('')
  const [isMatching, setIsMatching] = useState(false)
  const [matchTimeout, setMatchTimeout] = useState<number | null>(null)
  const [abortController, setAbortController] = useState<AbortController | null>(null)
  
  const { 
    status: matchStatus, 
    errorMessage, 
    setStatus: setMatchStatus,
    setErrorMessage,
    resetRetryCount,
    reset: resetMatchState 
  } = useMatchStore()
  
  const { 
    setCurrentUser, 
    setCurrentRoom, 
    setPartnerId, 
    setCurrentPage 
  } = useChatStore()

  // 清理定时器和 AbortController
  useEffect(() => {
    return () => {
      if (matchTimeout) {
        clearTimeout(matchTimeout)
      }
      if (abortController) {
        abortController.abort()
      }
    }
  }, [matchTimeout, abortController])

  // 生成随机用户名
  const handleGenerateRandomName = () => {
    const randomName = generateRandomName(true)
    setUsername(randomName)
    
    // 添加动画效果
    const button = document.querySelector('.random-name-btn') as HTMLElement
    if (button) {
      button.style.transform = 'rotate(180deg) scale(0.9)'
      setTimeout(() => {
        button.style.transform = ''
      }, 200)
    }
  }

  // 开始匹配
  const handleStartMatch = async () => {
    const trimmedUsername = username.trim()
    if (!trimmedUsername) {
      alert('请输入用户名')
      return
    }

    if (isMatching) return

    // 重置状态
    resetMatchState()
    setIsMatching(true)
    setMatchStatus('matching')
    setErrorMessage(null)

    // 设置当前用户
    const user: User = {
      id: trimmedUsername,
      name: trimmedUsername,
      isOnline: true
    }
    setCurrentUser(user)

    // 开始匹配循环
    await attemptMatch(trimmedUsername)
  }

  // 尝试匹配
  const attemptMatch = async (userId: string) => {
    // 创建新的 AbortController
    const controller = new AbortController()
    setAbortController(controller)
    
    try {
      const response = await chatApi.requestMatch(userId, controller.signal)
      
      if (response.matched && response.room_id && response.partner_id) {
        // 匹配成功
        console.log('匹配成功:', response)
        
        setMatchStatus('matched')
        setPartnerId(response.partner_id)
        setCurrentRoom({
          id: response.room_id,
          participants: [
            { id: userId, name: userId },
            { id: response.partner_id, name: response.partner_id }
          ],
          createdAt: new Date(),
          isActive: true
        })
        
        setIsMatching(false)
        setAbortController(null)
        resetRetryCount()
        
        // 延迟一下再跳转，让用户看到成功状态
        setTimeout(() => {
          setCurrentPage('chat')
        }, 500)
        
      } else {
        // 未匹配到，直接提示用户
        setIsMatching(false)
        setAbortController(null)
        setMatchStatus('failed')
        setErrorMessage('未找到可用的聊天伙伴，请再次尝试')
      }
    } catch (error) {
      // 如果是用户取消操作，不显示错误
      if (error instanceof Error && error.message === 'ABORTED') {
        console.log('匹配请求已取消')
        return
      }
      
      console.error('匹配请求失败:', error)
      setIsMatching(false)
      setAbortController(null)
      setMatchStatus('failed')
      setErrorMessage(error instanceof Error ? error.message : '网络错误，请检查网络连接')
    }
  }

  // 停止匹配
  const handleStopMatch = () => {
    // 取消正在进行的 API 请求
    if (abortController) {
      abortController.abort()
      setAbortController(null)
      console.log('已取消匹配请求')
    }
    
    setIsMatching(false)
    resetMatchState()
    if (matchTimeout) {
      clearTimeout(matchTimeout)
      setMatchTimeout(null)
    }
  }

  // 重试匹配
  const handleRetryMatch = () => {
    if (username.trim()) {
      handleStartMatch()
    }
  }

  const isUsernameValid = username.trim().length > 0
  const canStartMatch = isUsernameValid && !isMatching

  return (
    <div className="match-page">
      <div className="input-group">
        <label htmlFor="username">用户名</label>
        <div className="input-with-button">
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="请输入您的用户名"
            maxLength={20}
            disabled={isMatching}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && canStartMatch) {
                handleStartMatch()
              }
            }}
          />
          <button
            className="random-name-btn"
            onClick={handleGenerateRandomName}
            disabled={isMatching}
            title="生成随机用户名"
          >
            🎲
          </button>
        </div>
      </div>

      <button
        className={`match-btn ${isMatching ? 'matching' : ''}`}
        onClick={isMatching ? handleStopMatch : handleStartMatch}
        disabled={!canStartMatch && !isMatching}
      >
        {isMatching ? '停止匹配' : '开始匹配'}
      </button>

      {/* 状态显示 */}
      {(matchStatus !== 'idle' || isMatching) && (
        <div className={`status ${matchStatus}`}>
          {matchStatus === 'matching' && (
            <>
              <div className="loading"></div>
              正在寻找聊天伙伴...
            </>
          )}
          
          {matchStatus === 'matched' && (
            '匹配成功，正在进入聊天室...'
          )}
          
          {matchStatus === 'failed' && errorMessage && (
            <>
              <div className="failed-message">{errorMessage}</div>
              <button
                className="retry-btn"
                onClick={handleRetryMatch}
              >
                重新匹配
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}