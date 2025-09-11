// 随机名称生成工具

// 中文形容词
const chineseAdjectives = [
  '快乐的', '聪明的', '勇敢的', '温柔的', '活泼的', '可爱的', '优雅的', '幽默的',
  '热情的', '友善的', '机智的', '淡定的', '开朗的', '文艺的', '神秘的', '阳光的',
  '睿智的', '潇洒的', '清新的', '灵动的', '温暖的', '浪漫的', '自信的', '独特的',
  '安静的', '沉稳的', '活力的', '优秀的', '善良的', '纯真的', '梦幻的', '酷炫的',
  '慵懒的', '俏皮的', '典雅的', '淘气的', '呆萌的', '迷人的', '乖巧的', '灿烂的'
]

// 中文名词
const chineseNouns = [
  '小猫', '小狗', '熊猫', '兔子', '松鼠', '海豚', '企鹅', '狐狸',
  '小鸟', '蝴蝶', '独角兽', '星星', '月亮', '太阳', '彩虹', '云朵',
  '花朵', '树叶', '雪花', '露珠', '微风', '晨光', '夕阳', '流星',
  '小鹿', '天鹅', '蜜蜂', '萤火虫', '海星', '贝壳', '珊瑚', '水母',
  '樱花', '玫瑰', '向日葵', '薰衣草', '茉莉', '百合', '牡丹', '荷花'
]

// 英文形容词
const englishAdjectives = [
  'Happy', 'Smart', 'Brave', 'Gentle', 'Cute', 'Sunny', 'Active', 'Elegant',
  'Mystery', 'Calm', 'Funny', 'Kind', 'Clever', 'Warm', 'Cool', 'Strong',
  'Dream', 'Sweet', 'Fresh', 'Magic', 'Wild', 'Swift', 'Quiet', 'Bright',
  'Epic', 'Royal', 'Noble', 'Lucky', 'Pure', 'Wise', 'Bold', 'Silent'
]

// 英文名词
const englishNouns = [
  'Cat', 'Dog', 'Rabbit', 'Panda', 'Tiger', 'Lion', 'Elephant', 'Giraffe',
  'Penguin', 'Dolphin', 'Butterfly', 'Bee', 'Bird', 'Swan', 'Peacock', 'Phoenix',
  'Unicorn', 'Dragon', 'Fox', 'Squirrel', 'Deer', 'Hippo', 'Koala', 'Kangaroo',
  'Octopus', 'Starfish', 'Shell', 'Coral', 'Rainbow', 'Star', 'Moon', 'Sun'
]

/**
 * 生成随机用户名
 * @param preferChinese 是否偏好中文名称
 * @returns 随机生成的用户名
 */
export const generateRandomName = (preferChinese = true): string => {
  const adjectives = preferChinese 
    ? [...chineseAdjectives, ...englishAdjectives.slice(0, 10)]
    : [...englishAdjectives, ...chineseAdjectives.slice(0, 10)]
    
  const nouns = preferChinese
    ? [...chineseNouns, ...englishNouns.slice(0, 10)]
    : [...englishNouns, ...chineseNouns.slice(0, 10)]
    
  const randomAdjective = adjectives[Math.floor(Math.random() * adjectives.length)]
  const randomNoun = nouns[Math.floor(Math.random() * nouns.length)]
  
  return `${randomAdjective}${randomNoun}`
}

/**
 * 获取随机数
 * @param min 最小值
 * @param max 最大值
 * @returns 随机整数
 */
export const getRandomInt = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// 时间格式化工具

/**
 * 格式化时间为 HH:MM 格式
 * @param date 日期对象
 * @returns 格式化后的时间字符串
 */
export const formatTime = (date: Date): string => {
  return date.toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false
  })
}

/**
 * 格式化日期为可读字符串
 * @param date - 要格式化的日期
 * @returns 格式化后的日期字符串
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

/**
 * 格式化时间为详细格式
 * @param date 日期对象
 * @returns 格式化后的时间字符串
 */
export const formatDateTime = (date: Date): string => {
  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()
  
  if (isToday) {
    return `今天 ${formatTime(date)}`
  }
  
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  const isYesterday = date.toDateString() === yesterday.toDateString()
  
  if (isYesterday) {
    return `昨天 ${formatTime(date)}`
  }
  
  return date.toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 文件处理工具

/**
 * 格式化文件大小
 * @param bytes 字节数
 * @returns 格式化后的文件大小字符串
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * 检查是否为移动端设备
 * @returns 是否为移动端
 */
export const isMobile = (): boolean => {
  if (typeof window === 'undefined') return false
  
  return window.innerWidth <= 768 || 
         /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
}

/**
 * 生成随机 ID
 * @param length - ID 长度，默认为 8
 * @returns 随机 ID 字符串
 */
export function generateId(length: number = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

/**
 * 防抖函数
 * @param func - 要防抖的函数
 * @param wait - 等待时间（毫秒）
 * @returns 防抖后的函数
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

/**
 * 节流函数
 * @param func - 要节流的函数
 * @param limit - 限制时间（毫秒）
 * @returns 节流后的函数
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean = false
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// 文本处理工具

/**
 * 截断文本
 * @param text 原始文本
 * @param maxLength 最大长度
 * @param suffix 后缀
 * @returns 截断后的文本
 */
export const truncateText = (text: string, maxLength: number, suffix = '...'): string => {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength - suffix.length) + suffix
}

// CSS 类名处理工具

/**
 * 合并CSS类名
 * @param classes 类名数组
 * @returns 合并后的类名字符串
 */
export const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes.filter(Boolean).join(' ')
}

// 导出认证工具
export * from './googleAuth'
export * from './githubAuth'