import { 
  mockRedditPosts, 
  defaultPreferences, 
  generateDailyDigest, 
  filterPostsByPreference,
  convertRedditPostToMemory,
  type RedditPost,
  type UserPreference,
  type DailyDigest
} from '@/data/reddit-monitor'

// Reddit监控管理器
export class RedditMonitor {
  private preferences: UserPreference['preferences']
  private feedbackHistory: Map<string, boolean> = new Map()
  
  constructor(initialPreferences = defaultPreferences) {
    this.preferences = initialPreferences
    this.loadPreferences()
  }
  
  // 加载用户偏好
  private loadPreferences() {
    try {
      const saved = localStorage.getItem('reddit_preferences')
      if (saved) {
        this.preferences = JSON.parse(saved)
      }
      
      const feedback = localStorage.getItem('reddit_feedback')
      if (feedback) {
        this.feedbackHistory = new Map(JSON.parse(feedback))
      }
    } catch (error) {
      console.error('加载偏好失败:', error)
    }
  }
  
  // 保存用户偏好
  private savePreferences() {
    try {
      localStorage.setItem('reddit_preferences', JSON.stringify(this.preferences))
      localStorage.setItem('reddit_feedback', JSON.stringify(Array.from(this.feedbackHistory.entries())))
    } catch (error) {
      console.error('保存偏好失败:', error)
    }
  }
  
  // 记录用户反馈
  recordFeedback(postId: string, liked: boolean) {
    this.feedbackHistory.set(postId, liked)
    this.learnFromFeedback(postId, liked)
    this.savePreferences()
  }
  
  // 从反馈中学习
  private learnFromFeedback(postId: string, liked: boolean) {
    // 找到对应的帖子
    const post = mockRedditPosts.find(p => p.id === postId)
    if (!post) return
    
    // 根据反馈调整偏好
    if (liked) {
      // 用户喜欢的内容类型
      if (post.isTutorial) {
        this.preferences.likeTutorials = true
      }
      if (post.isDiscussion) {
        this.preferences.likeDiscussions = true
      }
      if (post.isNews) {
        this.preferences.likeNews = true
      }
      if (post.isMeme) {
        this.preferences.likeMemes = true
      }
      
      // 用户喜欢的主题
      post.tags.forEach(tag => {
        if (!this.preferences.preferredTopics.includes(tag)) {
          this.preferences.preferredTopics.push(tag)
        }
      })
    } else {
      // 用户不喜欢的内容类型
      if (post.isMeme && this.preferences.likeMemes) {
        // 如果用户明确不喜欢meme，关闭meme显示
        this.preferences.likeMemes = false
      }
      
      // 用户不喜欢的主题
      post.tags.forEach(tag => {
        if (!this.preferences.excludedTopics.includes(tag)) {
          this.preferences.excludedTopics.push(tag)
        }
      })
    }
    
    this.preferences.lastUpdated = new Date()
  }
  
  // 获取今日摘要
  getDailyDigest(): DailyDigest {
    return generateDailyDigest(mockRedditPosts, this.preferences)
  }
  
  // 获取过滤后的帖子
  getFilteredPosts(): RedditPost[] {
    return filterPostsByPreference(mockRedditPosts, this.preferences)
  }
  
  // 转换帖子为记忆
  convertToMemory(post: RedditPost) {
    return convertRedditPostToMemory(post)
  }
  
  // 获取统计数据
  getStats() {
    const digest = this.getDailyDigest()
    const feedbackStats = {
      liked: Array.from(this.feedbackHistory.values()).filter(v => v === true).length,
      disliked: Array.from(this.feedbackHistory.values()).filter(v => v === false).length,
      total: this.feedbackHistory.size
    }
    
    return {
      digest,
      feedback: feedbackStats,
      preferences: this.preferences
    }
  }
  
  // 重置偏好
  resetPreferences() {
    this.preferences = defaultPreferences
    this.feedbackHistory.clear()
    this.savePreferences()
  }
  
  // 更新偏好设置
  updatePreferences(newPreferences: Partial<UserPreference['preferences']>) {
    this.preferences = {
      ...this.preferences,
      ...newPreferences,
      lastUpdated: new Date()
    }
    this.savePreferences()
  }
}

// 每日任务管理器
export class DailyDigestScheduler {
  private monitor: RedditMonitor
  private isRunning: boolean = false
  
  constructor(monitor: RedditMonitor) {
    this.monitor = monitor
  }
  
  // 开始每日任务
  startDailySchedule() {
    if (this.isRunning) return
    
    // 立即执行一次
    this.runDailyTask()
    
    // 设置每日17:00执行
    const now = new Date()
    const targetTime = new Date()
    targetTime.setHours(17, 0, 0, 0) // 17:00
    
    // 如果今天已经过了17:00，安排到明天
    if (now > targetTime) {
      targetTime.setDate(targetTime.getDate() + 1)
    }
    
    const timeUntilTarget = targetTime.getTime() - now.getTime()
    
    // 设置定时器
    setTimeout(() => {
      this.runDailyTask()
      // 之后每24小时执行一次
      setInterval(() => this.runDailyTask(), 24 * 60 * 60 * 1000)
    }, timeUntilTarget)
    
    this.isRunning = true
    console.log(`已安排每日摘要任务，下次执行: ${targetTime.toLocaleString('zh-CN')}`)
  }
  
  // 执行每日任务
  private runDailyTask() {
    console.log('执行每日Reddit摘要任务...')
    
    try {
      // 生成今日摘要
      const digest = this.monitor.getDailyDigest()
      
      // 在这里可以：
      // 1. 发送通知
      // 2. 保存到数据库
      // 3. 发送邮件
      // 4. 更新UI
      
      console.log(`生成摘要完成，共 ${digest.posts.length} 个帖子`)
      console.log('统计数据:', digest.stats)
      
      // 触发更新事件
      this.triggerDigestUpdate(digest)
      
    } catch (error) {
      console.error('执行每日任务失败:', error)
    }
  }
  
  // 触发摘要更新事件
  private triggerDigestUpdate(digest: DailyDigest) {
    // 创建自定义事件
    const event = new CustomEvent('reddit-digest-update', {
      detail: { digest, timestamp: new Date() }
    })
    
    // 触发事件
    window.dispatchEvent(event)
    
    // 也可以发送到服务器
    this.sendDigestToServer(digest)
  }
  
  // 发送摘要到服务器
  private async sendDigestToServer(digest: DailyDigest) {
    try {
      // 这里可以实现API调用，将摘要保存到服务器
      // await fetch('/api/reddit/digest', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(digest)
      // })
    } catch (error) {
      console.error('发送摘要到服务器失败:', error)
    }
  }
  
  // 手动触发任务
  runNow() {
    console.log('手动触发每日摘要任务...')
    this.runDailyTask()
  }
  
  // 停止任务
  stop() {
    this.isRunning = false
    // 清除定时器的逻辑需要根据具体实现调整
  }
}

// 导出单例实例
export const redditMonitor = new RedditMonitor()
export const digestScheduler = new DailyDigestScheduler(redditMonitor)

// 工具函数：获取问候语
export function getGreeting(): string {
  const hour = new Date().getHours()
  
  if (hour >= 5 && hour < 12) {
    return '早上好！这是今天的Reddit精选摘要。'
  } else if (hour >= 12 && hour < 18) {
    return '下午好！今日Reddit热门内容已更新。'
  } else {
    return '晚上好！今日Reddit精选内容。'
  }
}

// 工具函数：格式化摘要消息
export function formatDigestMessage(digest: DailyDigest): string {
  const greeting = getGreeting()
  const dateStr = digest.date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
  
  let message = `📰 ${greeting}\n`
  message += `📅 ${dateStr}\n\n`
  message += `📊 今日统计：\n`
  message += `• 精选帖子：${digest.stats.totalPosts} 个\n`
  message += `• 平均点赞：${digest.stats.avgUpvotes}\n`
  message += `• 平均评论：${digest.stats.avgComments}\n\n`
  
  Object.entries(digest.stats.byCategory).forEach(([category, count]) => {
    message += `• ${category}：${count} 个\n`
  })
  
  if (digest.recommendations.length > 0) {
    message += '\n💡 推荐关注：\n'
    digest.recommendations.forEach(rec => {
      message += `• ${rec}\n`
    })
  }
  
  message += '\n🔍 热门帖子：\n'
  digest.posts.slice(0, 3).forEach((post, index) => {
    message += `${index + 1}. ${post.title}\n`
    message += `   👍 ${post.upvotes} | 💬 ${post.comments} | r/${post.subreddit}\n\n`
  })
  
  return message
}

// 初始化函数
export function initializeRedditMonitor() {
  // 加载存储的偏好
  redditMonitor.loadPreferences()
  
  // 在生产环境中，这里可以连接真实的Reddit API
  // 目前使用模拟数据
  
  return {
    monitor: redditMonitor,
    scheduler: digestScheduler
  }
}