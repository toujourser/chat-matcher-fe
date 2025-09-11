import { appConfig, defaultRequestConfig } from './config'

// 认证相关类型定义
export interface GithubLoginRequest {
  code: string
}

export interface GoogleLoginRequest {
  credential: string
}

export interface GithubLoginResponse {
  code: number
  msg: string
  data: {
    avatar_url: string
    bio: string
    company: string
    created_at: string
    email: string
    followers: number
    following: number
    id: number
    location: string
    login: string
    name: string
    [key: string]: any
  }
}

export interface GoogleLoginResponse {
  code: number
  msg: string
  data: {
    id: number
    name: string
    email: string
    picture: string
    [key: string]: any
  }
}

export interface GithubUserProfile {
  id: string
  name: string
  email: string
  avatarUrl: string
  login: string
  bio?: string
  company?: string
  location?: string
  followers?: number
  following?: number
}

export interface GoogleUserProfile {
  id: string
  name: string
  email: string
  imageUrl: string
}

/**
 * 认证 API 类
 */
export class AuthAPI {
  private static instance: AuthAPI
  
  private constructor() {}
  
  public static getInstance(): AuthAPI {
    if (!AuthAPI.instance) {
      AuthAPI.instance = new AuthAPI()
    }
    return AuthAPI.instance
  }
  
  /**
   * GitHub 登录
   * @param code GitHub 授权码
   * @returns 用户信息
   */
  async loginWithGithub(code: string): Promise<GithubUserProfile> {
    try {
      const response = await fetch(`${appConfig.backendUrl}/api/github/login`, {
        ...defaultRequestConfig,
        method: 'POST',
        body: JSON.stringify({ code } satisfies GithubLoginRequest),
      })

      if (!response.ok) {
        throw new Error(`GitHub 登录请求失败: ${response.status} ${response.statusText}`)
      }

      const data: GithubLoginResponse = await response.json()
      
      if (data.code === 1) {
        // 转换为本地用户信息格式
        const userProfile: GithubUserProfile = {
          id: data.data.id.toString(),
          name: data.data.name || data.data.login,
          email: data.data.email || '',
          avatarUrl: data.data.avatar_url,
          login: data.data.login,
          bio: data.data.bio || '',
          company: data.data.company || '',
          location: data.data.location || '',
          followers: data.data.followers || 0,
          following: data.data.following || 0,
        }
        
        console.log('GitHub 登录成功:', userProfile)
        return userProfile
      } else {
        throw new Error(data.msg || 'GitHub 登录失败')
      }
    } catch (error) {
      console.error('GitHub 登录失败:', error)
      if (error instanceof Error) {
        throw error
      }
      throw new Error('网络错误，请重试')
    }
  }

  /**
   * Google 登录
   * @param credential Google ID Token
   * @returns 用户信息
   */
  async loginWithGoogle(credential: string): Promise<GoogleUserProfile> {
    try {
      const response = await fetch(`${appConfig.backendUrl}/api/google/login`, {
        ...defaultRequestConfig,
        method: 'POST',
        body: JSON.stringify({ credential } satisfies GoogleLoginRequest),
      })

      if (!response.ok) {
        throw new Error(`Google 登录请求失败: ${response.status} ${response.statusText}`)
      }

      const data: GoogleLoginResponse = await response.json()
      
      if (data.code === 1) {
        // 转换为本地用户信息格式
        const userProfile: GoogleUserProfile = {
          id: data.data.id.toString(),
          name: data.data.name,
          email: data.data.email,
          imageUrl: data.data.picture,
        }
        
        console.log('Google 登录成功:', userProfile)
        return userProfile
      } else {
        throw new Error(data.msg || 'Google 登录失败')
      }
    } catch (error) {
      console.error('Google 登录失败:', error)
      if (error instanceof Error) {
        throw error
      }
      throw new Error('网络错误，请重试')
    }
  }

  // 可以在这里添加其他认证相关的 API 方法
  // 例如：微信登录、Facebook 登录等
}

// 导出单例实例
export const authApi = AuthAPI.getInstance()