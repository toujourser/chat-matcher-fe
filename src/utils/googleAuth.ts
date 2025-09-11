// Google认证工具函数

export interface GoogleUserProfile {
  id: string
  name: string
  email: string
  imageUrl: string
}

// 声明全局变量
declare global {
  interface Window {
    gapi: any
    google: any
    onGoogleSignIn: (googleUser: any) => void
  }
}

// 检查Google API是否已加载
export const isGoogleApiLoaded = (): boolean => {
  return typeof window.gapi !== 'undefined'
}

// 初始化Google认证
export const initGoogleAuth = async (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!isGoogleApiLoaded()) {
      reject(new Error('Google API未加载，请检查网络连接'))
      return
    }

    // 如果已经初始化过，直接resolve
    if (window.gapi.auth2 && window.gapi.auth2.getAuthInstance()) {
      resolve()
      return
    }

    window.gapi.load('auth2', () => {
      window.gapi.auth2.init({
        client_id: '476763404701-6r7pake3iotn3s4rf7sk8vh905mcdshm.apps.googleusercontent.com', // 这里需要替换为实际的客户端ID
        scope: 'profile email'
      }).then(() => {
        console.log('Google Auth初始化成功')
        resolve()
      }).catch((error: any) => {
        console.error('Google Auth初始化失败:', error)
        reject(error)
      })
    })
  })
}

// 处理Google登录成功
export const handleGoogleSignIn = (googleUser: any): GoogleUserProfile => {
  const profile = googleUser.getBasicProfile()
  const userProfile: GoogleUserProfile = {
    id: profile.getId(),
    name: profile.getName(),
    email: profile.getEmail(),
    imageUrl: profile.getImageUrl()
  }
  
  console.log('Google登录成功:', userProfile)
  return userProfile
}

// Google登出
export const signOutGoogle = async (): Promise<void> => {
  try {
    if (isGoogleApiLoaded() && window.gapi.auth2) {
      const authInstance = window.gapi.auth2.getAuthInstance()
      if (authInstance) {
        await authInstance.signOut()
        console.log('Google登出成功')
      }
    }
  } catch (error) {
    console.error('Google登出失败:', error)
    throw error
  }
}

// 获取当前Google用户
export const getCurrentGoogleUser = (): GoogleUserProfile | null => {
  if (!isGoogleApiLoaded()) {
    return null
  }

  try {
    const authInstance = window.gapi.auth2.getAuthInstance()
    if (authInstance) {
      const currentUser = authInstance.currentUser.get()
      if (currentUser.isSignedIn()) {
        return handleGoogleSignIn(currentUser)
      }
    }
  } catch (error) {
    console.error('获取当前Google用户失败:', error)
  }

  return null
}