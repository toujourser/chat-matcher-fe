import React, { useState, useEffect } from 'react'
import { useMatchStore, useChatStore } from '../stores'
import { chatApi } from '../api'
import { 
  generateRandomName, 
  isGithubLoggedIn, 
  signOutGithub, 
  getGithubUserFromStorage,
  getGithubAuthCode,
  loginWithGithubCode,
  saveGithubUserToStorage
} from '../utils'
import type { User } from '../types'
import './MatchPage.css'

export const MatchPage: React.FC = () => {
  const [username, setUsername] = useState('')
  const [isMatching, setIsMatching] = useState(false)
  const [matchTimeout, setMatchTimeout] = useState<number | null>(null)
  const [abortController, setAbortController] = useState<AbortController | null>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userProfile, setUserProfile] = useState<any>(null)
  const [showUserMenu, setShowUserMenu] = useState(false)
  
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

  // 检查登录状态和处理GitHub回调
  useEffect(() => {
    const checkLoginStatus = () => {
      const loggedIn = isGithubLoggedIn()
      setIsLoggedIn(loggedIn)
      
      if (loggedIn) {
        const profile = getGithubUserFromStorage()
        setUserProfile(profile)
        // 如果已登录且用户名为空，可以使用登录用户的名称
        if (profile && !username) {
          setUsername(profile.name || profile.login)
        }
      }
    }
    
    // 处理GitHub回调
    const handleGithubCallback = async () => {
      const authCode = getGithubAuthCode()
      if (authCode) {
        try {
          console.log('检测到GitHub授权码，开始登录流程:', authCode)
          const userProfile = await loginWithGithubCode(authCode)
          
          // 保存到本地存储
          saveGithubUserToStorage(userProfile)
          
          // 清除URL中的授权码
          window.history.replaceState({}, document.title, window.location.pathname)
          
          // 更新状态
          setIsLoggedIn(true)
          setUserProfile(userProfile)
          
          // 自动填充用户名
          if (!username) {
            setUsername(userProfile.name || userProfile.login)
          }
          
          console.log('GitHub登录成功:', userProfile)
        } catch (error) {
          console.error('GitHub登录失败:', error)
          // 可以在这里添加错误提示
        }
      } else {
        // 没有授权码时，检查常规登录状态
        checkLoginStatus()
      }
    }
    
    handleGithubCallback()
  }, [])

  // 监听存储变化（跨标签页登录同步）
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'github_user_profile') {
        const loggedIn = isGithubLoggedIn()
        setIsLoggedIn(loggedIn)
        
        if (loggedIn) {
          const profile = getGithubUserFromStorage()
          setUserProfile(profile)
          console.log('检测到跨标签页登录，同步状态:', profile)
        } else {
          setUserProfile(null)
          console.log('检测到跨标签页登出，清除状态')
        }
      }
    }
    
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])
  // 点击外部关闭用户菜单
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      if (!target.closest('.user-menu-container')) {
        setShowUserMenu(false)
      }
    }

    if (showUserMenu) {
      document.addEventListener('click', handleClickOutside)
      return () => document.removeEventListener('click', handleClickOutside)
    }
  }, [showUserMenu])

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

  // 处理登录/用户菜单
  const handleAuthAction = () => {
    if (isLoggedIn) {
      // 切换用户菜单显示状态
      setShowUserMenu(!showUserMenu)
    } else {
      // 跳转到登录页面
      setCurrentPage('login')
    }
  }

  // 处理退出登录
  const handleLogout = () => {
    signOutGithub()
    setIsLoggedIn(false)
    setUserProfile(null)
    setShowUserMenu(false)
    console.log('已退出登录')
  }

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
    // 首先检查用户是否已登录
    if (!isLoggedIn) {
      alert('请先登录后再开始匹配')
      setCurrentPage('login')
      return
    }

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
  const canStartMatch = isUsernameValid && !isMatching && isLoggedIn

  return (
    <div className="match-page">
      {/* 登录/用户菜单按钮 */}
      <div className="login-section">
        {isLoggedIn ? (
          <div className="user-menu-container">
            <button
              className="user-avatar-btn"
              onClick={handleAuthAction}
              title="点击查看用户菜单"
            >
              <img 
                src={userProfile?.avatarUrl} 
                alt="用户头像" 
                className="user-avatar"
              />
              <span className="user-name">{userProfile?.name || userProfile?.login}</span>
              <svg 
                className={`dropdown-arrow ${showUserMenu ? 'open' : ''}`}
                width="12" 
                height="12" 
                viewBox="0 0 24 24" 
                fill="currentColor"
              >
                <path d="M7 10l5 5 5-5z"/>
              </svg>
            </button>
            
            {showUserMenu && (
              <div className="user-dropdown-menu">
                <div className="user-info-detail">
                  <img 
                    src={userProfile?.avatarUrl} 
                    alt="用户头像" 
                    className="user-avatar-large"
                  />
                  <div className="user-details">
                    <div className="user-name-large">{userProfile?.name || userProfile?.login}</div>
                    {userProfile?.email && (
                      <div className="user-email">{userProfile.email}</div>
                    )}
                  </div>
                </div>
                <div className="menu-divider"></div>
                <button 
                  className="logout-menu-btn"
                  onClick={handleLogout}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.59L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
                  </svg>
                  退出登录
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            className="login-btn"
            onClick={handleAuthAction}
            title="点击登录"
          >
            登录
          </button>
        )}
      </div>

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
        className={`match-btn ${isMatching ? 'matching' : ''} ${!isLoggedIn ? 'disabled' : ''}`}
        onClick={isMatching ? handleStopMatch : handleStartMatch}
        disabled={!canStartMatch && !isMatching}
        title={!isLoggedIn ? '请先登录后再开始匹配' : ''}
      >
        {isMatching ? '停止匹配' : (!isLoggedIn ? '请先登录' : '开始匹配')}
      </button>

      {/* 状态显示 */}
      {(matchStatus !== 'idle' || isMatching) && (
        <div className={`status ${matchStatus}`}>
          {matchStatus === 'matching' && (
            <>
              <div className="match-loading"></div>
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