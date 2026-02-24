/**
 * Reddit API 集成模块
 * 使用OAuth2认证和PRAW-like的API调用
 */

export interface RedditAPIConfig {
  clientId: string
  clientSecret: string
  username: string
  password: string
  userAgent: string
}

export interface RedditAPIPost {
  id: string
  title: string
  selftext: string
  url: string
  subreddit: string
  subreddit_name_prefixed: string
  author: string
  score: number
  ups: number
  downs: number
  num_comments: number
  created_utc: number
  permalink: string
  over_18: boolean
  stickied: boolean
  is_original_content: boolean
  is_self: boolean
  is_video: boolean
  link_flair_text?: string
  link_flair_css_class?: string
  thumbnail?: string
  preview?: {
    images: Array<{
      source: {
        url: string
        width: number
        height: number
      }
      resolutions: Array<{
        url: string
        width: number
        height: number
      }>
    }>
  }
}

export interface RedditAPIResponse {
  kind: string
  data: {
    children: Array<{
      kind: string
      data: RedditAPIPost
    }>
    after: string | null
    before: string | null
  }
}

export class RedditAPI {
  private config: RedditAPIConfig
  private accessToken: string | null = null
  private tokenExpiry: Date | null = null

  constructor(config: RedditAPIConfig) {
    this.config = config
  }

  // 获取访问令牌
  async authenticate(): Promise<void> {
    try {
      const auth = btoa(`${this.config.clientId}:${this.config.clientSecret}`)
      
      const response = await fetch('https://www.reddit.com/api/v1/access_token', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': this.config.userAgent
        },
        body: new URLSearchParams({
          grant_type: 'password',
          username: this.config.username,
          password: this.config.password
        })
      })

      if (!response.ok) {
        throw new Error(`认证失败: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      this.accessToken = data.access_token
      this.tokenExpiry = new Date(Date.now() + data.expires_in * 1000)
      
      console.log('Reddit API认证成功')
    } catch (error) {
      console.error('Reddit API认证失败:', error)
      throw error
    }
  }

  // 检查令牌是否有效
  private async ensureAuthenticated(): Promise<void> {
    if (!this.accessToken || !this.tokenExpiry || this.tokenExpiry <= new Date()) {
      await this.authenticate()
    }
  }

  // 获取子版块的热门帖子
  async getSubredditHotPosts(
    subreddit: string,
    limit: number = 25,
    time: 'hour' | 'day' | 'week' | 'month' | 'year' | 'all' = 'day'
  ): Promise<RedditAPIPost[]> {
    await this.ensureAuthenticated()

    try {
      const response = await fetch(
        `https://oauth.reddit.com/r/${subreddit}/hot?limit=${limit}&t=${time}`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'User-Agent': this.config.userAgent
          }
        }
      )

      if (!response.ok) {
        throw new Error(`获取帖子失败: ${response.status} ${response.statusText}`)
      }

      const data: RedditAPIResponse = await response.json()
      return data.data.children.map(child => child.data)
    } catch (error) {
      console.error(`获取子版块 ${subreddit} 帖子失败:`, error)
      return []
    }
  }

  // 获取子版块的最新帖子
  async getSubredditNewPosts(
    subreddit: string,
    limit: number = 25
  ): Promise<RedditAPIPost[]> {
    await this.ensureAuthenticated()

    try {
      const response = await fetch(
        `https://oauth.reddit.com/r/${subreddit}/new?limit=${limit}`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'User-Agent': this.config.userAgent
          }
        }
      )

      if (!response.ok) {
        throw new Error(`获取最新帖子失败: ${response.status} ${response.statusText}`)
      }

      const data: RedditAPIResponse = await response.json()
      return data.data.children.map(child => child.data)
    } catch (error) {
      console.error(`获取子版块 ${subreddit} 最新帖子失败:`, error)
      return []
    }
  }

  // 搜索帖子
  async searchPosts(
    query: string,
    subreddit?: string,
    limit: number = 25,
    sort: 'relevance' | 'hot' | 'top' | 'new' | 'comments' = 'relevance',
    time: 'hour' | 'day' | 'week' | 'month' | 'year' | 'all' = 'all'
  ): Promise<RedditAPIPost[]> {
    await this.ensureAuthenticated()

    try {
      let url = `https://oauth.reddit.com/search?q=${encodeURIComponent(query)}&limit=${limit}&sort=${sort}&t=${time}`
      if (subreddit) {
        url = `https://oauth.reddit.com/r/${subreddit}/search?q=${encodeURIComponent(query)}&limit=${limit}&sort=${sort}&t=${time}`
      }

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'User-Agent': this.config.userAgent
        }
      })

      if (!response.ok) {
        throw new Error(`搜索失败: ${response.status} ${response.statusText}`)
      }

      const data: RedditAPIResponse = await response.json()
      return data.data.children.map(child => child.data)
    } catch (error) {
      console.error('搜索帖子失败:', error)
      return []
    }
  }

  // 获取多个子版块的帖子
  async getMultiSubredditPosts(
    subreddits: string[],
    limitPerSubreddit: number = 10
  ): Promise<RedditAPIPost[]> {
    const allPosts: RedditAPIPost[] = []
    
    for (const subreddit of subreddits) {
      try {
        const posts = await this.getSubredditHotPosts(subreddit, limitPerSubreddit)
        allPosts.push(...posts)
        
        // Reddit API限制：每次请求后等待1秒
        await new Promise(resolve => setTimeout(resolve, 1000))
      } catch (error) {
        console.error(`获取子版块 ${subreddit} 失败:`, error)
      }
    }

    return allPosts
  }

  // 获取帖子详情
  async getPostDetails(postId: string): Promise<RedditAPIPost | null> {
    await this.ensureAuthenticated()

    try {
      const response = await fetch(
        `https://oauth.reddit.com/api/info?id=t3_${postId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'User-Agent': this.config.userAgent
          }
        }
      )

      if (!response.ok) {
        throw new Error(`获取帖子详情失败: ${response.status} ${response.statusText}`)
      }

      const data: RedditAPIResponse = await response.json()
      return data.data.children[0]?.data || null
    } catch (error) {
      console.error(`获取帖子 ${postId} 详情失败:`, error)
      return null
    }
  }

  // 获取评论
  async getPostComments(
    postId: string,
    limit: number = 50,
    depth: number = 2
  ): Promise<any[]> {
    await this.ensureAuthenticated()

    try {
      const response = await fetch(
        `https://oauth.reddit.com/comments/${postId}?limit=${limit}&depth=${depth}`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'User-Agent': this.config.userAgent
          }
        }
      )

      if (!response.ok) {
        throw new Error(`获取评论失败: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      return data[1]?.data?.children || []
    } catch (error) {
      console.error(`获取帖子 ${postId} 评论失败:`, error)
      return []
    }
  }

  // 分类帖子
  categorizePost(post: RedditAPIPost): {
    category: '云原生' | '金融科技' | 'SRE' | '其他'
    tags: string[]
    isMeme: boolean
    isTutorial: boolean
    isDiscussion: boolean
    isNews: boolean
  } {
    const title = post.title.toLowerCase()
    const content = post.selftext.toLowerCase()
    const subreddit = post.subreddit.toLowerCase()
    const linkFlair = post.link_flair_text?.toLowerCase() || ''

    // 确定类别
    let category: '云原生' | '金融科技' | 'SRE' | '其他' = '其他'
    
    if (subreddit.includes('cloudnative') || 
        title.includes('kubernetes') || 
        title.includes('docker') ||
        title.includes('container') ||
        title.includes('云原生') ||
        title.includes('微服务')) {
      category = '云原生'
    } else if (subreddit.includes('fintech') ||
               title.includes('finance') ||
               title.includes('blockchain') ||
               title.includes('crypto') ||
               title.includes('banking') ||
               title.includes('金融') ||
               title.includes('支付')) {
      category = '金融科技'
    } else if (subreddit.includes('sre') ||
               title.includes('devops') ||
               title.includes('运维') ||
               title.includes('监控') ||
               title.includes('可靠性') ||
               title.includes('站点可靠性')) {
      category = 'SRE'
    }

    // 提取标签
    const tags: string[] = []
    const keywords = [
      'kubernetes', 'docker', '容器', '云原生', '微服务',
      '区块链', '金融科技', '支付', '银行', '数字货币',
      'sre', 'devops', '监控', '可观测性', '运维',
      '教程', '指南', 'howto', 'best practice',
      '讨论', 'question', 'ask', 'help',
      '新闻', 'announcement', 'release', '更新',
      '安全', 'security', '性能', 'performance'
    ]

    keywords.forEach(keyword => {
      if (title.includes(keyword) || content.includes(keyword)) {
        tags.push(keyword)
      }
    })

    // 添加子版块作为标签
    tags.push(subreddit)

    // 确定内容类型
    const isMeme = title.includes('meme') || 
                   linkFlair.includes('meme') || 
                   title.includes('搞笑') ||
                   title.includes('humor')
    
    const isTutorial = title.includes('tutorial') ||
                       title.includes('教程') ||
                       title.includes('guide') ||
                       title.includes('指南') ||
                       title.includes('how to') ||
                       linkFlair.includes('tutorial')
    
    const isDiscussion = title.includes('discussion') ||
                         title.includes('讨论') ||
                         title.includes('question') ||
                         title.includes('ask') ||
                         linkFlair.includes('discussion')
    
    const isNews = title.includes('news') ||
                   title.includes('新闻') ||
                   title.includes('announcement') ||
                   title.includes('公告') ||
                   linkFlair.includes('news')

    return {
      category,
      tags: [...new Set(tags)], // 去重
      isMeme,
      isTutorial,
      isDiscussion,
      isNews
    }
  }

  // 转换API响应为应用格式
  convertToAppFormat(apiPost: RedditAPIPost): any {
    const categorization = this.categorizePost(apiPost)
    
    return {
      id: `reddit-${apiPost.id}`,
      title: apiPost.title,
      content: apiPost.selftext || apiPost.url,
      subreddit: apiPost.subreddit,
      url: `https://reddit.com${apiPost.permalink}`,
      upvotes: apiPost.score,
      comments: apiPost.num_comments,
      postedAt: new Date(apiPost.created_utc * 1000),
      author: apiPost.author,
      ...categorization,
      rawData: apiPost // 保留原始数据
    }
  }

  // 批量转换
  convertMultipleToAppFormat(apiPosts: RedditAPIPost[]): any[] {
    return apiPosts.map(post => this.convertToAppFormat(post))
  }

  // 检查API限制状态
  async checkRateLimit(): Promise<{
    remaining: number
    used: number
    reset: Date
  }> {
    await this.ensureAuthenticated()

    try {
      const response = await fetch('https://oauth.reddit.com/api/v1/me', {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'User-Agent': this.config.userAgent
        }
      })

      const remaining = parseInt(response.headers.get('x-ratelimit-remaining') || '60')
      const used = parseInt(response.headers.get('x-ratelimit-used') || '0')
      const resetSeconds = parseInt(response.headers.get('x-ratelimit-reset') || '60')
      const reset = new Date(Date.now() + resetSeconds * 1000)

      return {
        remaining,
        used,
        reset
      }
    } catch (error) {
      console.error('检查API限制失败:', error)
      return {
        remaining: 60,
        used: 0,
        reset: new Date(Date.now() + 60000)
      }
    }
  }
}

// 配置管理
export class RedditConfigManager {
  private static STORAGE_KEY = 'reddit_api_config'

  static saveConfig(config: RedditAPIConfig): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(config))
    } catch (error) {
      console.error('保存Reddit配置失败:', error)
    }
  }

  static loadConfig(): RedditAPIConfig | null {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY)
      return saved ? JSON.parse(saved) : null
    } catch (error) {
      console.error('加载Reddit配置失败:', error)
      return null
    }
  }

  static clearConfig(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY)
    } catch (error) {
      console.error('清除Reddit配置失败:', error)
    }
  }

  static hasConfig(): boolean {
    return this.loadConfig() !== null
  }
}

// 默认子版块配置
export const DEFAULT_SUBREDDITS = ['cloudnative', 'fintech', 'sre', 'devops', 'kubernetes']

// 单例实例
let redditAPIInstance: RedditAPI | null = null

export function getRedditAPI(): RedditAPI | null {
  if (!redditAPIInstance) {
    const config = RedditConfigManager.loadConfig()
    if (config) {
      redditAPIInstance = new RedditAPI(config)
    }
  }
  return redditAPIInstance
}

export async function initializeRedditAPI(config: RedditAPIConfig): Promise<RedditAPI> {
  RedditConfigManager.saveConfig(config)
  redditAPIInstance = new RedditAPI(config)
  await redditAPIInstance.authenticate()
  return redditAPIInstance
}