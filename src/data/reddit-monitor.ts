import { Memory } from '@/types'

export interface RedditPost {
  id: string
  title: string
  content: string
  subreddit: string
  url: string
  upvotes: number
  comments: number
  postedAt: Date
  author: string
  category: '云原生' | '金融科技' | 'SRE' | '其他'
  tags: string[]
  isMeme?: boolean
  isTutorial?: boolean
  isDiscussion?: boolean
  isNews?: boolean
}

export interface UserPreference {
  userId: string
  preferences: {
    // 内容类型偏好
    likeMemes: boolean
    likeTutorials: boolean
    likeDiscussions: boolean
    likeNews: boolean
    
    // 主题偏好
    preferredTopics: string[]
    excludedTopics: string[]
    
    // 质量偏好
    minUpvotes: number
    minComments: number
    
    // 时间偏好
    maxAgeDays: number
    
    // 格式偏好
    preferShortPosts: boolean
    preferLongContent: boolean
    
    // 更新时间
    lastUpdated: Date
  }
  feedbackHistory: Array<{
    postId: string
    liked: boolean
    reason?: string
    timestamp: Date
  }>
}

export interface DailyDigest {
  id: string
  date: Date
  posts: RedditPost[]
  stats: {
    totalPosts: number
    bySubreddit: Record<string, number>
    byCategory: Record<string, number>
    avgUpvotes: number
    avgComments: number
  }
  recommendations: string[]
}

// 模拟数据 - 实际使用时需要连接Reddit API
export const mockRedditPosts: RedditPost[] = [
  {
    id: 'reddit-1',
    title: 'Kubernetes最佳实践：如何优化资源分配',
    content: '详细介绍了Kubernetes资源请求和限制的最佳实践，以及如何避免资源浪费。',
    subreddit: 'cloudnative',
    url: 'https://reddit.com/r/cloudnative/comments/xxx',
    upvotes: 1250,
    comments: 89,
    postedAt: new Date('2025-02-23'),
    author: 'k8s_expert',
    category: '云原生',
    tags: ['kubernetes', 'devops', '最佳实践', '性能优化'],
    isTutorial: true,
    isDiscussion: true
  },
  {
    id: 'reddit-2',
    title: '金融科技中的区块链应用：现状与未来',
    content: '讨论了区块链在金融科技领域的应用案例和发展趋势。',
    subreddit: 'fintech',
    url: 'https://reddit.com/r/fintech/comments/xxx',
    upvotes: 980,
    comments: 120,
    postedAt: new Date('2025-02-22'),
    author: 'blockchain_enthusiast',
    category: '金融科技',
    tags: ['区块链', '金融科技', '数字货币', 'DeFi'],
    isNews: true,
    isDiscussion: true
  },
  {
    id: 'reddit-3',
    title: 'SRE每日 checklist',
    content: '分享了我们团队的SRE每日检查清单，确保系统稳定运行。',
    subreddit: 'sre',
    url: 'https://reddit.com/r/sre/comments/xxx',
    upvotes: 750,
    comments: 45,
    postedAt: new Date('2025-02-23'),
    author: 'senior_sre',
    category: 'SRE',
    tags: ['SRE', '运维', '监控', 'checklist'],
    isTutorial: true
  },
  {
    id: 'reddit-4',
    title: '云原生监控方案比较：Prometheus vs Datadog',
    content: '对比了Prometheus和Datadog在云原生环境中的监控能力。',
    subreddit: 'cloudnative',
    url: 'https://reddit.com/r/cloudnative/comments/xxx',
    upvotes: 1100,
    comments: 78,
    postedAt: new Date('2025-02-21'),
    author: 'monitoring_guru',
    category: '云原生',
    tags: ['监控', 'prometheus', 'datadog', '可观测性'],
    isDiscussion: true
  },
  {
    id: 'reddit-5',
    title: 'Open Banking API设计指南',
    content: '开放银行API的设计原则和安全性考虑。',
    subreddit: 'fintech',
    url: 'https://reddit.com/r/fintech/comments/xxx',
    upvotes: 850,
    comments: 65,
    postedAt: new Date('2025-02-23'),
    author: 'api_designer',
    category: '金融科技',
    tags: ['open-banking', 'API', '安全性', '金融'],
    isTutorial: true
  },
  {
    id: 'reddit-6',
    title: 'SRE如何管理on-call压力',
    content: '讨论了SRE团队管理on-call压力和避免倦怠的策略。',
    subreddit: 'sre',
    url: 'https://reddit.com/r/sre/comments/xxx',
    upvotes: 920,
    comments: 112,
    postedAt: new Date('2025-02-22'),
    author: 'sre_psychology',
    category: 'SRE',
    tags: ['SRE', '心理健康', 'on-call', '团队管理'],
    isDiscussion: true
  },
  {
    id: 'reddit-7',
    title: '云原生安全最佳实践',
    content: '容器安全和云原生环境的安全防护策略。',
    subreddit: 'cloudnative',
    url: 'https://reddit.com/r/cloudnative/comments/xxx',
    upvotes: 1050,
    comments: 82,
    postedAt: new Date('2025-02-23'),
    author: 'security_expert',
    category: '云原生',
    tags: ['安全', '容器安全', 'devsecops', '云安全'],
    isTutorial: true
  },
  {
    id: 'reddit-8',
    title: 'AI在金融风控中的应用',
    content: '探讨了人工智能在金融风险控制中的最新应用。',
    subreddit: 'fintech',
    url: 'https://reddit.com/r/fintech/comments/xxx',
    upvotes: 1200,
    comments: 95,
    postedAt: new Date('2025-02-23'),
    author: 'ai_fintech',
    category: '金融科技',
    tags: ['AI', '机器学习', '风控', '金融科技'],
    isNews: true,
    isDiscussion: true
  },
  {
    id: 'reddit-9',
    title: 'Service Mesh选型：Istio vs Linkerd',
    content: '对比了Istio和Linkerd在服务网格实现上的差异。',
    subreddit: 'cloudnative',
    url: 'https://reddit.com/r/cloudnative/comments/xxx',
    upvotes: 880,
    comments: 71,
    postedAt: new Date('2025-02-22'),
    author: 'service_mesh',
    category: '云原生',
    tags: ['service-mesh', 'istio', 'linkerd', '微服务'],
    isDiscussion: true
  },
  {
    id: 'reddit-10',
    title: 'SRE Metrics Dashboard设计',
    content: '如何设计有效的SRE指标仪表板来监控系统健康度。',
    subreddit: 'sre',
    url: 'https://reddit.com/r/sre/comments/xxx',
    upvotes: 680,
    comments: 38,
    postedAt: new Date('2025-02-23'),
    author: 'metrics_geek',
    category: 'SRE',
    tags: ['SRE', '监控', 'dashboard', '指标'],
    isTutorial: true
  },
  {
    id: 'reddit-11',
    title: 'Kubernetes Meme - When your pod keeps crashing',
    content: '搞笑的Kubernetes meme图片',
    subreddit: 'cloudnative',
    url: 'https://reddit.com/r/cloudnative/comments/xxx',
    upvotes: 2500,
    comments: 150,
    postedAt: new Date('2025-02-23'),
    author: 'meme_creator',
    category: '云原生',
    tags: ['meme', '搞笑', 'kubernetes'],
    isMeme: true
  },
  {
    id: 'reddit-12',
    title: '金融科技 meme - 当API又挂了',
    content: '金融科技相关的搞笑meme',
    subreddit: 'fintech',
    url: 'https://reddit.com/r/fintech/comments/xxx',
    upvotes: 1800,
    comments: 120,
    postedAt: new Date('2025-02-23'),
    author: 'fintech_humor',
    category: '金融科技',
    tags: ['meme', '搞笑', '金融科技'],
    isMeme: true
  }
]

// 默认用户偏好
export const defaultPreferences: UserPreference['preferences'] = {
  likeMemes: false, // 默认排除meme
  likeTutorials: true,
  likeDiscussions: true,
  likeNews: true,
  preferredTopics: ['云原生', '金融科技', 'SRE', 'kubernetes', 'devops', '区块链', 'AI'],
  excludedTopics: ['招聘', '求职', '广告'],
  minUpvotes: 100,
  minComments: 10,
  maxAgeDays: 7,
  preferShortPosts: false,
  preferLongContent: true,
  lastUpdated: new Date()
}

// 根据用户偏好过滤帖子
export function filterPostsByPreference(
  posts: RedditPost[], 
  preferences: UserPreference['preferences']
): RedditPost[] {
  return posts.filter(post => {
    // 排除meme（根据用户偏好）
    if (!preferences.likeMemes && post.isMeme) {
      return false
    }
    
    // 内容类型过滤
    if (!preferences.likeTutorials && post.isTutorial) {
      return false
    }
    if (!preferences.likeDiscussions && post.isDiscussion) {
      return false
    }
    if (!preferences.likeNews && post.isNews) {
      return false
    }
    
    // 质量过滤
    if (post.upvotes < preferences.minUpvotes) {
      return false
    }
    if (post.comments < preferences.minComments) {
      return false
    }
    
    // 时间过滤
    const ageInDays = (new Date().getTime() - post.postedAt.getTime()) / (1000 * 60 * 60 * 24)
    if (ageInDays > preferences.maxAgeDays) {
      return false
    }
    
    // 主题过滤
    const hasExcludedTopic = preferences.excludedTopics.some(topic => 
      post.title.toLowerCase().includes(topic.toLowerCase()) ||
      post.content.toLowerCase().includes(topic.toLowerCase()) ||
      post.tags.some(tag => tag.toLowerCase().includes(topic.toLowerCase()))
    )
    
    if (hasExcludedTopic) {
      return false
    }
    
    // 偏好主题匹配（加分项，不是必需）
    const hasPreferredTopic = preferences.preferredTopics.some(topic =>
      post.title.toLowerCase().includes(topic.toLowerCase()) ||
      post.content.toLowerCase().includes(topic.toLowerCase()) ||
      post.tags.some(tag => tag.toLowerCase().includes(topic.toLowerCase()))
    )
    
    return hasPreferredTopic
  })
}

// 生成每日摘要
export function generateDailyDigest(
  posts: RedditPost[],
  preferences: UserPreference['preferences']
): DailyDigest {
  const filteredPosts = filterPostsByPreference(posts, preferences)
  
  // 按点赞数排序
  const sortedPosts = [...filteredPosts].sort((a, b) => b.upvotes - a.upvotes)
  
  // 生成统计
  const stats = {
    totalPosts: sortedPosts.length,
    bySubreddit: sortedPosts.reduce((acc, post) => {
      acc[post.subreddit] = (acc[post.subreddit] || 0) + 1
      return acc
    }, {} as Record<string, number>),
    byCategory: sortedPosts.reduce((acc, post) => {
      acc[post.category] = (acc[post.category] || 0) + 1
      return acc
    }, {} as Record<string, number>),
    avgUpvotes: Math.round(sortedPosts.reduce((sum, post) => sum + post.upvotes, 0) / sortedPosts.length || 0),
    avgComments: Math.round(sortedPosts.reduce((sum, post) => sum + post.comments, 0) / sortedPosts.length || 0)
  }
  
  // 生成推荐
  const recommendations: string[] = []
  
  if (stats.totalPosts === 0) {
    recommendations.push('今日没有找到符合偏好的帖子，建议调整筛选条件。')
  }
  
  if (stats.byCategory['云原生'] > stats.byCategory['金融科技'] && stats.byCategory['云原生'] > stats.byCategory['SRE']) {
    recommendations.push('今日云原生内容较多，建议重点关注。')
  }
  
  if (stats.avgUpvotes > 1000) {
    recommendations.push('今日内容质量很高，平均点赞超过1000。')
  }
  
  return {
    id: `digest-${new Date().toISOString().split('T')[0]}`,
    date: new Date(),
    posts: sortedPosts.slice(0, 15), // 最多15个帖子
    stats,
    recommendations
  }
}

// 转换Reddit帖子为Memory
export function convertRedditPostToMemory(post: RedditPost): Memory {
  return {
    id: post.id,
    title: post.title,
    content: `来自 r/${post.subreddit} 的热门帖子\n\n${post.content}\n\n👍 ${post.upvotes} 点赞 | 💬 ${post.comments} 评论`,
    type: 'document',
    date: post.postedAt,
    tags: ['reddit', post.subreddit, post.category, ...post.tags],
    source: 'Reddit',
    metadata: {
      participants: [post.author],
      sentiment: calculatePostSentiment(post.upvotes, post.comments)
    }
  }
}

// 计算帖子情感分数
function calculatePostSentiment(upvotes: number, comments: number): number {
  const upvoteScore = Math.min(upvotes / 2000, 1) // 2000点赞为满分
  const commentScore = Math.min(comments / 200, 1) // 200评论为满分
  return (upvoteScore * 0.7 + commentScore * 0.3) * 0.8 + 0.2 // 加权计算，保持0.2-1之间
}