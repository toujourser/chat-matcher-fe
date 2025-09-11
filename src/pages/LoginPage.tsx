import React, { useState, useEffect, useRef } from 'react'
import { 
  initGoogleAuth, 
  renderGoogleSignInButton,
  disableGoogleAutoSelect,
  signOutGoogle,
  initiateGithubLogin,
  getGithubAuthCode,
  loginWithGithubCode,
  saveGithubUserToStorage,
  getGithubUserFromStorage,
  signOutGithub,
  isGithubLoggedIn as checkGithubLoginStatus,
  type GoogleUserProfile,
  type GithubUserProfile
} from '../utils'
import { useChatStore } from '../stores'
import './LoginPage.css'

export const LoginPage: React.FC = () => {
  const [isGithubLoading, setIsGithubLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isGoogleInitialized, setIsGoogleInitialized] = useState(false)
  const [isGithubLoggedIn, setIsGithubLoggedIn] = useState(false)
  const [currentGoogleUser, setCurrentGoogleUser] = useState<GoogleUserProfile | null>(null)
  const googleButtonRef = useRef<HTMLDivElement>(null)
  
  const { setCurrentUser, setCurrentPage } = useChatStore()

  // 初始化时检查Github登录状态
  useEffect(() => {
    setIsGithubLoggedIn(checkGithubLoginStatus())
  }, [])

  // 初始化Google认证
  useEffect(() => {
    const initGoogle = async () => {
      try {
        // 等待Google Identity Services API加载
        const maxWaitTime = 10000 // 最多等待10秒
        const checkInterval = 100
        let waitTime = 0
        
        while (waitTime < maxWaitTime && typeof window.google === 'undefined') {
          await new Promise(resolve => setTimeout(resolve, checkInterval))
          waitTime += checkInterval
        }
        
        if (typeof window.google !== 'undefined') {
          await initGoogleAuth(handleGoogleLoginSuccess)
          setIsGoogleInitialized(true)
          
          // 渲染Google登录按钮
          if (googleButtonRef.current) {
            renderGoogleSignInButton(googleButtonRef.current, {
              theme: 'outline',
              size: 'large',
              text: 'signin_with',
              shape: 'rectangular',
              logo_alignment: 'left'
            })
          }
        } else {
          console.warn('Google Identity Services API加载超时')
          setError('Google登录服务加载失败，请刷新页面重试')
        }
      } catch (error) {
        console.error('Google认证初始化失败:', error)
        setError('Google认证初始化失败，请刷新页面重试')
      }
    }
    
    initGoogle()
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
          handleLoginSuccess(userProfile, 'github')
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
          handleLoginSuccess(storedGithubUser, 'github')
        }
      }
    }
    
    handleGithubCallback()
  }, [])

  // 设置Google登录成功回调
  const handleGoogleLoginSuccess = (userProfile: GoogleUserProfile) => {
    setCurrentGoogleUser(userProfile)
    handleLoginSuccess(userProfile, 'google')
  }

  // 设置Google登录成功回调
  useEffect(() => {
    // 清理函数：在组件卸载时禁用自动选择
    return () => {
      if (typeof window.google !== 'undefined') {
        disableGoogleAutoSelect()
      }
    }
  }, [])

  // 处理登录成功
  const handleLoginSuccess = (userProfile: GoogleUserProfile | GithubUserProfile, provider: 'google' | 'github') => {
    // 设置当前用户
    setCurrentUser({
      id: userProfile.id,
      name: userProfile.name,
      isOnline: true
    })
    
    // 跳转到匹配页面
    setCurrentPage('match')
    
    console.log(`${provider}登录成功:`, userProfile)
  }

  // Google登出
  const handleGoogleLogout = async () => {
    if (currentGoogleUser) {
      try {
        await signOutGoogle(currentGoogleUser.email)
        setCurrentGoogleUser(null)
        setError(null)
        console.log('Google登出成功')
      } catch (error) {
        console.error('Google登出失败:', error)
        setError('Google登出失败，请重试')
      }
    }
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
          {/* Google登录按钮 */}
          <div className="google-login-container">
            {currentGoogleUser ? (
              <div className="google-user-info">
                <div className="user-profile">
                  <img src={currentGoogleUser.imageUrl} alt={currentGoogleUser.name} className="user-avatar" />
                  <div className="user-details">
                    <p className="user-name">{currentGoogleUser.name}</p>
                    <p className="user-email">{currentGoogleUser.email}</p>
                  </div>
                </div>
                <button 
                  className="logout-btn"
                  onClick={handleGoogleLogout}
                >
                  退出Google
                </button>
              </div>
            ) : (
              <div 
                ref={googleButtonRef} 
                className="google-signin-button"
                style={{ 
                  display: isGoogleInitialized ? 'block' : 'none',
                  minHeight: '44px',
                  width: '100%'
                }}
              />
            )}
            
            {!isGoogleInitialized && (
              <div className="google-loading">
                <div className="loading-spinner"></div>
                <span>正在加载Google登录...</span>
              </div>
            )}
          </div>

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