// Google认证工具函数
import { authApi, type GoogleUserProfile } from '../api'

// 重新导出类型，保持兼容性
export type { GoogleUserProfile } from '../api'

// Google OAuth配置
const GOOGLE_CLIENT_ID = '476763404701-6r7pake3iotn3s4rf7sk8vh905mcdshm.apps.googleusercontent.com'
const GOOGLE_REDIRECT_URI = window.location.origin + '/auth/google/callback'

// 跳转到Google授权页面
export const redirectToGoogleAuth = (): void => {
  const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${GOOGLE_CLIENT_ID}&redirect_uri=${GOOGLE_REDIRECT_URI}&response_type=code&scope=profile email&access_type=offline`
  window.location.href = googleAuthUrl
}

// 从URL中获取授权码
export const getGoogleAuthCode = (): string | null => {
  const urlParams = new URLSearchParams(window.location.search)
  return urlParams.get('code')
}

// 使用授权码登录后端接口
export const loginWithGoogleCode = async (code: string): Promise<GoogleUserProfile> => {
  return authApi.loginWithGoogle(code)
}

// 检查用户是否已登录
export const isGoogleLoggedIn = (): boolean => {
  const userJson = localStorage.getItem('google_user_profile')
  return !!userJson
}

// Google登出（清除本地存储的信息）
export const signOutGoogle = (): void => {
  // 清除本地存储的用户信息
  localStorage.removeItem('google_user_profile')
  console.log('Google登出成功')
}

// 保存Google用户信息到本地存储
export const saveGoogleUserToStorage = (userProfile: GoogleUserProfile): void => {
  localStorage.setItem('google_user_profile', JSON.stringify(userProfile))
}

// 从本地存储获取Google用户信息
export const getGoogleUserFromStorage = (): GoogleUserProfile | null => {
  try {
    const userJson = localStorage.getItem('google_user_profile')
    
    if (userJson) {
      const user = JSON.parse(userJson)
      return user
    }
  } catch (error) {
    console.error('从本地存储获取Google用户信息失败:', error)
  }
  
  return null
}

// 完整的Google登录流程
export const initiateGoogleLogin = (): void => {
  // 清除之前的认证信息
  signOutGoogle()
  // 跳转到Google授权页面
  redirectToGoogleAuth()
}