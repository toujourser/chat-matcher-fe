import { useEffect } from 'react'
import { ThemeToggleWithStore } from './components'
import { MatchPage, ChatPage, LoginPage } from './pages'
import { useChatStore, useThemeStore, initializeTheme } from './stores'
import './App.css'

function App() {
  const { currentPage } = useChatStore()
  const { mode } = useThemeStore()

  // 初始化主题
  useEffect(() => {
    initializeTheme()
  }, [])

  // 页面离开前的警告
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // 只有在聊天页面时才显示警告
      if (currentPage === 'chat') {
        const message = '您正在聊天中，离开页面将断开连接。确定要离开吗？'
        e.preventDefault()
        e.returnValue = message
        return message
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [currentPage])

  return (
    <div className={`app ${mode === 'dark' ? '' : 'light-theme'}`} data-theme={mode === 'light' ? 'light' : undefined}>
      <div className="container">
        {/* Logo 和主题切换 */}
        <div className="logo">
          <ThemeToggleWithStore />
          <h1>💬 聊天室</h1>
          <p>随机匹配，畅聊无限</p>
        </div>

        {/* 页面内容 */}
        {currentPage === 'match' && <MatchPage />}
        {currentPage === 'chat' && <ChatPage />}
        {currentPage === 'login' && <LoginPage />}
      </div>
    </div>
  )
}

export default App
