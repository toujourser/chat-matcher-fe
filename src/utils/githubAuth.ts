// Github认证工具函数
import { authApi, type GithubUserProfile } from '../api'

// 重新导出类型，保持兼容性
export type { GithubUserProfile } from '../api'

// Github OAuth配置
const GITHUB_CLIENT_ID = 'Ov23lih1cYB5QWiRjsUs' // 需要替换为实际的客户端ID
const GITHUB_REDIRECT_URI = window.location.origin + '/auth/github/callback'

// 跳转到Github授权页面
export const redirectToGithubAuth = (): void => {
  const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&redirect_uri=${GITHUB_REDIRECT_URI}&scope=user:email`
  window.location.href = githubAuthUrl
}

// 从URL中获取授权码
export const getGithubAuthCode = (): string | null => {
  const urlParams = new URLSearchParams(window.location.search)
  return urlParams.get('code')
}

// 使用授权码登录后端接口
export const loginWithGithubCode = async (code: string): Promise<GithubUserProfile> => {
  return authApi.loginWithGithub(code)
}

// 检查用户是否已登录
export const isGithubLoggedIn = (): boolean => {
  const userJson = localStorage.getItem('github_user_profile')
  return !!userJson
}

// Github登出（清除本地存储的信息）
export const signOutGithub = (): void => {
  // 清除本地存储的用户信息
  localStorage.removeItem('github_user_profile')
  console.log('Github登出成功')
}

// 保存Github用户信息到本地存储
export const saveGithubUserToStorage = (userProfile: GithubUserProfile): void => {
  localStorage.setItem('github_user_profile', JSON.stringify(userProfile))
}

// 从本地存储获取Github用户信息
export const getGithubUserFromStorage = (): GithubUserProfile | null => {
  try {
    const userJson = localStorage.getItem('github_user_profile')
    
    if (userJson) {
      const user = JSON.parse(userJson)
      return user
    }
  } catch (error) {
    console.error('从本地存储获取Github用户信息失败:', error)
  }
  
  return null
}

// 完整的Github登录流程
export const initiateGithubLogin = (): void => {
  // 清除之前的认证信息
  signOutGithub()
  // 跳转到Github授权页面
  redirectToGithubAuth()
}