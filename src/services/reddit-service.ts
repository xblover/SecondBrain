/**
 * Reddit数据服务
 * 连接真实Reddit API，提供实时数据
 */

import { 
  RedditAPI, 
  getRedditAPI, 
  initializeRedditAPI,
  RedditConfigManager,
  DEFAULT_SUBREDDITS 
} from '@/lib/reddit-api'
import { 
  RedditPost, 
  UserPreference, 
  DailyDigest, 
  generateDailyDigest,
  filterPostsByPreference,
  convertRedditPostToMemory,
  defaultPreferences 
} from '@/data/reddit-monitor'

export class RedditService {
  private api: RedditAPI | null = null
  private cache: Map<string, { data: any, timestamp: number }> = new Map()
  private readonly CACHE_DURATION = 5 * 60 * 1000 // 5分钟缓存

  constructor() {
    this.initialize()
  }

  // 初始化服务
  async initialize(): Promise<boolean> {
    try {
      const api = getRedditAPI()
      if (api) {
        this.api = api
        return true
      }
      
      // 检查是否有保存的配置
      const config = RedditConfigManager.loadConfig()
      if (config) {
        this.api = await initializeRedditAPI(config)
        return true
      }
      
      return false
    } catch (error) {
      console.error('初始化Reddit服务失败:', error)
      return false
    }
  }

  // 检查是否已配置
  isConfigured(): boolean {
    return RedditConfigManager.hasConfig() && this.api !== null
  }

  // 获取缓存键
  private getCacheKey(subreddit: string, type: string, params: any): string {
    return `${subreddit}-${type}-${JSON.stringify(params)}`
  }

  // 从缓存获取
  private getFromCache<T>(key: string): T | null {
    const cached = this.cache.get(key)
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data as T
    }
    return null
  }

  // 设置缓存
  private setCache(key: string, data: any): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    })
  }

  // 清除缓存
  clearCache(): void {
    this.cache.clear()
  }

  // 获取子版块的热门帖子
  async getHotPosts(
    subreddit: string,
    limit: number = 25,
    useCache: boolean = true
  ): Promise<RedditPost[]> {
    // 使用缓存的逻辑
    if (useCache) {
      const cacheKey = this.getCacheKey(subreddit, 'hot', { limit })
      const cached = this.getFromCache<RedditPost[]>(cacheKey)
      if (cached) {
        console.log(`从缓存获取 ${subreddit} 热门帖子`)
        return cached
      }
    }

    // 如果没有API，返回模拟数据
    if (!this.api) {
      console.log('使用模拟数据（API未配置）')
      return this.getMockPosts(subreddit, limit)
    }

    try {
      console.log(`从Reddit API获取 ${subreddit} 热门帖子`)
      
      // 获取API数据
      const apiPosts = await this.api.getSubredditHotPosts(subreddit, limit)
      
      // 转换为应用格式
      const posts = this.api.convertMultipleToAppFormat(apiPosts)
      
      // 缓存结果
      if (useCache) {
        const cacheKey = this.getCacheKey(subreddit, 'hot', { limit })
        this.setCache(cacheKey, posts)
      }
      
      return posts
    } catch (error) {
      console.error(`获取 ${subreddit} 热门帖子失败:`, error)
      // 降级到模拟数据
      return this.getMockPosts(subreddit, limit)
    }
  }

  // 获取多个子版块的帖子
  async getMultiSubredditPosts(
    subreddits: string[] = DEFAULT_SUBREDDITS,
    limitPerSubreddit: number = 10
  ): Promise<RedditPost[]> {
    const allPosts: RedditPost[] = []
    
    for (const subreddit of subreddits) {
      try {
        const posts = await this.getHotPosts(subreddit, limitPerSubreddit)
        allPosts.push(...posts)
        
        // API限制：每获取一个子版块后等待一段时间
        if (this.api) {
          await new Promise(resolve => setTimeout(resolve, 1000))
        }
      } catch (error) {
        console.error(`获取子版块 ${subreddit} 失败:`, error)
      }
    }
    
    return allPosts
  }

  // 根据偏好获取过滤后的帖子
  async getPersonalizedPosts(
    preferences: UserPreference['preferences'] = defaultPreferences,
    subreddits: string[] = DEFAULT_SUBREDDITS
  ): Promise<RedditPost[]> {
    const allPosts = await this.getMultiSubredditPosts(subreddits)
    return filterPostsByPreference(allPosts, preferences)
  }

  // 生成每日摘要
  async generateDailyDigest(
    preferences: UserPreference['preferences'] = defaultPreferences
  ): Promise<DailyDigest> {
    const posts = await this.getPersonalizedPosts(preferences)
    return generateDailyDigest(posts, preferences)
  }

  // 搜索帖子
  async searchPosts(
    query: string,
    subreddit?: string,
    limit: number = 25
  ): Promise<RedditPost[]> {
    // 如果没有API，返回空数组
    if (!this.api) {
      console.log('搜索功能需要Reddit API配置')
      return []
    }

    try {
      const apiPosts = await this.api.searchPosts(query, subreddit, limit)
      return this.api.convertMultipleToAppFormat(apiPosts)
    } catch (error) {
      console.error('搜索帖子失败:', error)
      return []
    }
  }

  // 获取API限制状态
  async getRateLimit(): Promise<{
    remaining: number
    used: number
    reset: Date
  } | null> {
    if (!this.api) return null
    
    try {
      return await this.api.checkRateLimit()
    } catch (error) {
      console.error('获取API限制失败:', error)
      return null
    }
  }

  // 获取模拟数据（降级方案）
  private getMockPosts(subreddit: string, limit: number): RedditPost[] {
    // 这里应该从模拟数据源获取
    // 暂时返回空数组，实际应该调用模拟数据模块
    console.log(`返回 ${subreddit} 的模拟数据`)
    return []
  }

  // 测试API连接
  async testConnection(): Promise<{
    success: boolean
    message: string
    details?: any
  }> {
    if (!this.api) {
      return {
        success: false,
        message: 'Reddit API未配置'
      }
    }

    try {
      // 测试获取API限制
      const rateLimit = await this.api.checkRateLimit()
      
      // 测试获取一个帖子
      const posts = await this.api.getSubredditHotPosts('cloudnative', 1)
      
      return {
        success: true,
        message: `API连接正常，剩余 ${rateLimit.remaining} 次请求`,
        details: {
          rateLimit,
          samplePost: posts[0] ? {
            title: posts[0].title.substring(0, 50) + '...',
            subreddit: posts[0].subreddit,
            score: posts[0].score
          } : null
        }
      }
    } catch (error: any) {
      return {
        success: false,
        message: `API连接失败: ${error.message || '未知错误'}`
      }
    }
  }

  // 获取支持的子版块列表
  getSupportedSubreddits(): string[] {
    return DEFAULT_SUBREDDITS
  }

  // 添加新的监控子版块
  addSubreddit(subreddit: string): void {
    if (!DEFAULT_SUBREDDITS.includes(subreddit)) {
      DEFAULT_SUBREDDITS.push(subreddit)
      // 这里应该保存到本地存储
      this.saveSubredditList()
    }
  }

  // 移除监控子版块
  removeSubreddit(subreddit: string): void {
    const index = DEFAULT_SUBREDDITS.indexOf(subreddit)
    if (index > -1) {
      DEFAULT_SUBREDDITS.splice(index, 1)
      // 这里应该保存到本地存储
      this.saveSubredditList()
    }
  }

  // 保存子版块列表到本地存储
  private saveSubredditList(): void {
    try {
      localStorage.setItem('reddit_subreddits', JSON.stringify(DEFAULT_SUBREDDITS))
    } catch (error) {
      console.error('保存子版块列表失败:', error)
    }
  }

  // 从本地存储加载子版块列表
  loadSubredditList(): string[] {
    try {
      const saved = localStorage.getItem('reddit_subreddits')
      if (saved) {
        return JSON.parse(saved)
      }
    } catch (error) {
      console.error('加载子版块列表失败:', error)
    }
    return DEFAULT_SUBREDDITS
  }
}

// 单例实例
let redditServiceInstance: RedditService | null = null

export function getRedditService(): RedditService {
  if (!redditServiceInstance) {
    redditServiceInstance = new RedditService()
  }
  return redditServiceInstance
}

// 工具函数：格式化为本地时间
export function formatLocalTime(date: Date): string {
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 工具函数：计算帖子热度
export function calculatePostHeat(post: RedditPost): number {
  const upvoteWeight = Math.log10(post.upvotes + 1)
  const commentWeight = Math.log10(post.comments + 1) * 0.5
  const timeWeight = Math.max(0, 1 - (Date.now() - post.postedAt.getTime()) / (7 * 24 * 60 * 60 * 1000))
  
  return (upvoteWeight + commentWeight) * timeWeight
}

// 工具函数：生成摘要统计
export function generateStats(posts: RedditPost[]): {
  total: number
  bySubreddit: Record<string, number>
  byCategory: Record<string, number>
  avgUpvotes: number
  avgComments: number
  topPosts: RedditPost[]
} {
  const total = posts.length
  const bySubreddit: Record<string, number> = {}
  const byCategory: Record<string, number> = {}
  
  let totalUpvotes = 0
  let totalComments = 0
  
  posts.forEach(post => {
    // 统计子版块
    bySubreddit[post.subreddit] = (bySubreddit[post.subreddit] || 0) + 1
    
    // 统计类别
    byCategory[post.category] = (byCategory[post.category] || 0) + 1
    
    // 累计数据
    totalUpvotes += post.upvotes
    totalComments += post.comments
  })
  
  // 按热度排序
  const topPosts = [...posts]
    .sort((a, b) => calculatePostHeat(b) - calculatePostHeat(a))
    .slice(0, 10)
  
  return {
    total,
    bySubreddit,
    byCategory,
    avgUpvotes: total > 0 ? Math.round(totalUpvotes / total) : 0,
    avgComments: total > 0 ? Math.round(totalComments / total) : 0,
    topPosts
  }
}