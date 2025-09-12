import React, { useState, useEffect } from 'react'
import { 
  initiateGithubLogin,
  getGithubAuthCode,
  loginWithGithubCode,
  saveGithubUserToStorage,
  getGithubUserFromStorage,
  signOutGithub,
  isGithubLoggedIn as checkGithubLoginStatus,
  type GithubUserProfile,
  initiateGoogleLogin,
  getGoogleAuthCode,
  loginWithGoogleCode,
  saveGoogleUserToStorage,
  getGoogleUserFromStorage,
  signOutGoogle,
  isGoogleLoggedIn as checkGoogleLoginStatus,
  type GoogleUserProfile
} from '../utils'
import { useChatStore } from '../stores'
import './LoginPage.css'

export const LoginPage: React.FC = () => {
  const [isGithubLoading, setIsGithubLoading] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isGithubLoggedIn, setIsGithubLoggedIn] = useState(false)
  const [isGoogleLoggedIn, setIsGoogleLoggedIn] = useState(false)
  
  const { setCurrentUser, setCurrentPage } = useChatStore()

  // 初始化时检查登录状态
  useEffect(() => {
    setIsGithubLoggedIn(checkGithubLoginStatus())
    setIsGoogleLoggedIn(checkGoogleLoginStatus())
  }, [])

  // 检查Github回调
  useEffect(() => {
    const handleGithubCallback = async () => {
      const authCode = getGithubAuthCode()
      if (authCode) {
        setIsGithubLoading(true)
        try {
          const userProfile = await loginWithGithubCode(authCode)
          
          // 保存到本地存储
          saveGithubUserToStorage(userProfile)
          
          // 清除URL中的授权码
          window.history.replaceState({}, document.title, window.location.pathname)
          
          setIsGithubLoggedIn(true)
          handleLoginSuccess(userProfile)
        } catch (error) {
          console.error('Github登录失败:', error)
          setError('Github登录失败，请重试')
        } finally {
          setIsGithubLoading(false)
        }
      } else {
        // 检查本地存储中是否有Github用户信息
        const storedGithubUser = getGithubUserFromStorage()
        if (storedGithubUser) {
          setIsGithubLoggedIn(true)
          handleLoginSuccess(storedGithubUser)
        }
      }
    }
    
    handleGithubCallback()
  }, [])

  // 检查Google回调
  useEffect(() => {
    const handleGoogleCallback = async () => {
      const authCode = getGoogleAuthCode()
      if (authCode) {
        setIsGoogleLoading(true)
        try {
          const userProfile = await loginWithGoogleCode(authCode)
          
          // 保存到本地存储
          saveGoogleUserToStorage(userProfile)
          
          // 清除URL中的授权码
          window.history.replaceState({}, document.title, window.location.pathname)
          
          setIsGoogleLoggedIn(true)
          handleLoginSuccess(userProfile)
        } catch (error) {
          console.error('Google登录失败:', error)
          setError('Google登录失败，请重试')
        } finally {
          setIsGoogleLoading(false)
        }
      } else {
        // 检查本地存储中是否有Google用户信息
        const storedGoogleUser = getGoogleUserFromStorage()
        if (storedGoogleUser) {
          setIsGoogleLoggedIn(true)
          handleLoginSuccess(storedGoogleUser)
        }
      }
    }
    
    handleGoogleCallback()
  }, [])

  // 处理登录成功
  const handleLoginSuccess = (userProfile: GithubUserProfile | GoogleUserProfile) => {
    // 设置当前用户
    setCurrentUser({
      id: userProfile.id,
      name: userProfile.name,
      isOnline: true
    })
    
    // 跳转到匹配页面
    setCurrentPage('match')
    
    console.log(`登录成功:`, userProfile)
  }

  // Github登录/登出
  const handleGithubAction = () => {
    if (isGithubLoggedIn) {
      // 当前已登录，执行登出
      signOutGithub()
      setIsGithubLoggedIn(false)
      setError(null)
      console.log('Github登出成功')
    } else {
      // 当前未登录，执行登录
      setIsGithubLoading(true)
      setError(null)
      
      try {
        initiateGithubLogin()
      } catch (error) {
        console.error('Github登录失败:', error)
        setError('Github登录失败，请重试')
        setIsGithubLoading(false)
      }
    }
  }

  // Google登录/登出
  const handleGoogleAction = () => {
    if (isGoogleLoggedIn) {
      // 当前已登录，执行登出
      signOutGoogle()
      setIsGoogleLoggedIn(false)
      setError(null)
      console.log('Google登出成功')
    } else {
      // 当前未登录，执行登录
      setIsGoogleLoading(true)
      setError(null)
      
      try {
        initiateGoogleLogin()
      } catch (error) {
        console.error('Google登录失败:', error)
        setError('Google登录失败，请重试')
        setIsGoogleLoading(false)
      }
    }
  }

  // 返回匹配页面
  const handleBackToMatch = () => {
    setCurrentPage('match')
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <h1>欢迎登录</h1>
          <p>选择您偏好的登录方式</p>
        </div>

        <div className="login-options">
          {/* Github登录/登出按钮 */}
          <button
            className={`login-btn github-btn ${isGithubLoading ? 'loading' : ''} ${isGithubLoggedIn ? 'logout-btn' : ''}`}
            onClick={handleGithubAction}
            disabled={isGithubLoading}
          >
            <div className="btn-icon">
              {isGithubLoading ? (
                <div className="loading-spinner"></div>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                </svg>
              )}
            </div>
            <span>
              {isGithubLoading ? '处理中...' : isGithubLoggedIn ? '退出 Github' : '使用 Github 登录'}
            </span>
          </button>

          {/* Google登录/登出按钮 */}
          <button
            className={`login-btn google-btn ${isGoogleLoading ? 'loading' : ''} ${isGoogleLoggedIn ? 'logout-btn' : ''}`}
            onClick={handleGoogleAction}
            disabled={isGoogleLoading}
          >
            <div className="btn-icon">
              {isGoogleLoading ? (
                <div className="loading-spinner"></div>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z" />
                </svg>
              )}
            </div>
            <span>
              {isGoogleLoading ? '处理中...' : isGoogleLoggedIn ? '退出 Google' : '使用 Google 登录'}
            </span>
          </button>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="error-message">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="error-close">×</button>
          </div>
        )}

        {/* 返回按钮 */}
        <div className="login-footer">
          <button className="back-btn" onClick={handleBackToMatch}>
            返回匹配页面
          </button>
        </div>
      </div>
    </div>
  )
}