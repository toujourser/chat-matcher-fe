// Google OAuth2 认证工具函数

export interface GoogleUserProfile {
  id: string
  name: string
  email: string
  imageUrl: string
}

// Google OAuth2 弹窗登录响应
export interface GoogleAuthResponse {
  access_token: string
  token_type: string
  expires_in: number
  scope: string
}

// 声明全局变量
declare global {
  interface Window {
    google: {
      accounts: {
        id: {
          initialize: (config: any) => void
          prompt: () => void
          renderButton: (element: HTMLElement, config: any) => void
          disableAutoSelect: () => void
          revoke: (email: string, callback: (response: any) => void) => void
        }
        oauth2: {
          initTokenClient: (config: any) => any
        }
      }
    }
    handleCredentialResponse: (response: any) => void
  }
}

// Google客户端ID
const GOOGLE_CLIENT_ID = '476763404701-6r7pake3iotn3s4rf7sk8vh905mcdshm.apps.googleusercontent.com'

// Google OAuth2 作用域
const GOOGLE_SCOPES = 'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email'

// 检查Google Identity Services API是否已加载
export const isGoogleApiLoaded = (): boolean => {
  return typeof window.google !== 'undefined' && 
         typeof window.google.accounts !== 'undefined' &&
         typeof window.google.accounts.oauth2 !== 'undefined'
}

// 使用OAuth2获取用户信息
const fetchGoogleUserProfile = async (accessToken: string): Promise<GoogleUserProfile> => {
  try {
    const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    })
    
    if (!response.ok) {
      throw new Error('获取用户信息失败')
    }
    
    const data = await response.json()
    
    return {
      id: data.id,
      name: data.name,
      email: data.email,
      imageUrl: data.picture
    }
  } catch (error) {
    console.error('获取Google用户信息失败:', error)
    throw new Error('无法获取用户信息')
  }
}

// OAuth2 Token 客户端
let tokenClient: any = null

// 初始化Google OAuth2认证
export const initGoogleAuth = async (onSuccess: (userProfile: GoogleUserProfile) => void): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!isGoogleApiLoaded()) {
      reject(new Error('Google Identity Services API未加载，请检查网络连接'))
      return
    }

    try {
      // 初始化OAuth2 Token客户端
      tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: GOOGLE_SCOPES,
        callback: async (response: GoogleAuthResponse) => {
          try {
            if (response.access_token) {
              const userProfile = await fetchGoogleUserProfile(response.access_token)
              console.log('Google登录成功:', userProfile)
              onSuccess(userProfile)
            } else {
              console.error('未获取到访问令牌')
            }
          } catch (error) {
            console.error('处理Google登录响应失败:', error)
          }
        },
      })

      console.log('Google OAuth2初始化成功')
      resolve()
    } catch (error) {
      console.error('Google OAuth2初始化失败:', error)
      reject(error)
    }
  })
}

// 触发Google OAuth2弹窗登录
export const promptGoogleLogin = (): void => {
  if (!tokenClient) {
    console.error('Google OAuth2客户端未初始化')
    return
  }

  try {
    // 请求访问令牌（弹窗方式）
    tokenClient.requestAccessToken({ prompt: 'consent' })
  } catch (error) {
    console.error('Google OAuth2登录失败:', error)
  }
}

// 显示Google登录按钮（保留兼容性，但不推荐使用）
export const renderGoogleSignInButton = (element: HTMLElement, options?: any): void => {
  console.warn('renderGoogleSignInButton已废弃，请使用OAuth2弹窗登录')
  
  if (!isGoogleApiLoaded()) {
    console.error('Google Identity Services API未加载')
    return
  }

  const defaultOptions = {
    type: 'standard',
    shape: 'rectangular',
    theme: 'outline',
    text: 'signin_with',
    size: 'large',
    logo_alignment: 'left',
    width: '100%'
  }

  // 这里不再使用window.google.accounts.id.renderButton
  // 而是创建一个自定义按钮来触发OAuth2登录
  element.innerHTML = '<button onclick="window.promptGoogleLogin()" style="width: 100%; padding: 10px; border: 1px solid #dadce0; border-radius: 4px; background: white; cursor: pointer;">使用 Google 登录</button>'
  
  // 设置全局函数
  ;(window as any).promptGoogleLogin = promptGoogleLogin
}

// 显示One Tap登录提示（已废弃）
export const promptGoogleOneTap = (): void => {
  console.warn('One Tap登录已废弃，使用OAuth2弹窗登录')
  promptGoogleLogin()
}

// 禁用自动选择
export const disableGoogleAutoSelect = (): void => {
  // OAuth2方式不需要禁用自动选择
  console.log('OAuth2方式不需要禁用自动选择')
}

// Google登出（清除本地状态）
export const signOutGoogle = async (email: string): Promise<void> => {
  return new Promise((resolve) => {
    try {
      // OAuth2方式的登出主要是清除本地状态
      // 实际的令牌撤销需要调用Google的撤销端点
      console.log('Google登出成功')
      resolve()
    } catch (error) {
      console.error('Google登出失败:', error)
      resolve() // 即使失败也resolve，因为本地状态可以清除
    }
  })
}