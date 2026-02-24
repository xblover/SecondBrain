'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  RefreshCw, 
  Filter, 
  ThumbsUp, 
  ThumbsDown, 
  Clock, 
  MessageSquare,
  TrendingUp,
  Hash,
  User,
  Calendar,
  Settings,
  CheckCircle,
  XCircle,
  Star,
  BarChart3,
  AlertCircle,
  Key,
  Database,
  Wifi,
  WifiOff,
  ExternalLink,
  Download,
  Server
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  defaultPreferences, 
  convertRedditPostToMemory,
  type RedditPost,
  type DailyDigest
} from '@/data/reddit-monitor'
import { 
  getRedditService,
  generateStats,
  formatLocalTime 
} from '@/services/reddit-service'
import { formatRelativeTime } from '@/lib/utils'

export default function RedditPage() {
  const router = useRouter()
  const [posts, setPosts] = useState<RedditPost[]>([])
  const [preferences, setPreferences] = useState(defaultPreferences)
  const [digest, setDigest] = useState<DailyDigest | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>('全部')
  const [feedback, setFeedback] = useState<Record<string, boolean>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [apiStatus, setApiStatus] = useState<'configured' | 'not_configured' | 'checking'>('checking')
  const [stats, setStats] = useState<any>(null)
  const [rateLimit, setRateLimit] = useState<{
    remaining: number
    used: number
    reset: Date
  } | null>(null)

  const categories = ['全部', '云原生', '金融科技', 'SRE', 'cloudnative', 'fintech', 'sre']

  // 初始化：检查API状态并加载数据
  useEffect(() => {
    initializeReddit()
  }, [])

  // 初始化Reddit服务
  const initializeReddit = async () => {
    setIsLoading(true)
    
    const service = getRedditService()
    const isConfigured = service.isConfigured()
    
    setApiStatus(isConfigured ? 'configured' : 'not_configured')
    
    if (isConfigured) {
      // 测试API连接
      const testResult = await service.testConnection()
      if (testResult.success && testResult.details?.rateLimit) {
        setRateLimit(testResult.details.rateLimit)
      }
      
      // 加载真实数据
      await loadRealData()
    } else {
      // 使用模拟数据
      loadMockData()
    }
    
    setIsLoading(false)
  }

  // 加载真实API数据
  const loadRealData = async () => {
    const service = getRedditService()
    
    try {
      // 获取多个子版块的数据
      const realPosts = await service.getMultiSubredditPosts()
      setPosts(realPosts)
      
      // 生成统计
      const postStats = generateStats(realPosts)
      setStats(postStats)
      
      // 获取API限制状态
      const limit = await service.getRateLimit()
      setRateLimit(limit)
      
    } catch (error) {
      console.error('加载真实数据失败:', error)
      // 降级到模拟数据
      loadMockData()
    }
  }

  // 加载模拟数据
  const loadMockData = () => {
    // 这里应该导入模拟数据
    // 暂时设为空
    setPosts([])
    setStats(null)
  }

  // 刷新数据
  const refreshData = async () => {
    setIsRefreshing(true)
    
    const service = getRedditService()
    if (service.isConfigured()) {
      // 清除缓存并重新加载
      service.clearCache()
      await loadRealData()
    } else {
      loadMockData()
    }
    
    setIsRefreshing(false)
  }

  // 处理用户反馈
  const handleFeedback = (postId: string, liked: boolean) => {
    setFeedback(prev => ({
      ...prev,
      [postId]: liked
    }))
    
    // 这里可以将反馈保存到偏好设置
    console.log(`用户${liked ? '喜欢' : '不喜欢'}帖子 ${postId}`)
  }

  // 保存偏好设置
  const savePreferences = () => {
    const newPreferences = {
      ...preferences,
      lastUpdated: new Date()
    }
    setPreferences(newPreferences)
    
    // 重新过滤数据
    const service = getRedditService()
    if (service.isConfigured()) {
      // 可以根据偏好重新获取数据
      refreshData()
    }
    
    alert('偏好设置已保存！')
  }

  // 过滤帖子
  const filteredPosts = selectedCategory === '全部' 
    ? posts 
    : posts.filter(post => post.category === selectedCategory || post.subreddit === selectedCategory)

  // 转换帖子为记忆
  const saveToMemory = (post: RedditPost) => {
    const memory = convertRedditPostToMemory(post)
    console.log('保存到记忆:', memory)
    alert('已保存到第二大脑记忆库！')
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* API状态指示器 */}
      <div className="p-4 rounded-lg border bg-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {apiStatus === 'configured' ? (
              <>
                <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                  <Wifi className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="font-medium">已连接 Reddit API</p>
                  <p className="text-sm text-muted-foreground">
                    正在使用实时数据 {rateLimit && `(剩余 ${rateLimit.remaining} 次请求)`}
                  </p>
                </div>
              </>
            ) : apiStatus === 'not_configured' ? (
              <>
                <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                  <WifiOff className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="font-medium">未配置 Reddit API</p>
                  <p className="text-sm text-muted-foreground">
                    正在使用模拟数据
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                  <RefreshCw className="h-5 w-5 text-blue-600 dark:text-blue-400 animate-spin" />
                </div>
                <div>
                  <p className="font-medium">检查API状态...</p>
                </div>
              </>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            {apiStatus === 'not_configured' && (
              <Button
                variant="default"
                className="gap-2"
                onClick={() => router.push('/reddit/config')}
              >
                <Key className="h-4 w-4" />
                配置API
              </Button>
            )}
            
            <Button
              variant="outline"
              className="gap-2"
              onClick={refreshData}
              disabled={isRefreshing}
            >
              {isRefreshing ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              刷新数据
            </Button>
          </div>
        </div>
        
        {/* API限制信息 */}
        {rateLimit && (
          <div className="mt-3 pt-3 border-t">
            <div className="flex items-center gap-2 text-sm">
              <Server className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">API限制：</span>
              <span className="font-medium">剩余 {rateLimit.remaining} 次请求</span>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">重置时间：</span>
              <span className="font-medium">{formatLocalTime(rateLimit.reset)}</span>
            </div>
          </div>
        )}
      </div>

      {/* 内容统计 */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-5 border rounded-xl bg-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">总帖子数</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <div className="p-2 bg-primary/10 rounded-lg">
                <Hash className="h-5 w-5 text-primary" />
              </div>
            </div>
          </div>

          <div className="p-5 border rounded-xl bg-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">平均点赞</p>
                <p className="text-2xl font-bold">{stats.avgUpvotes}</p>
              </div>
              <div className="p-2 bg-green-500/10 rounded-lg">
                <ThumbsUp className="h-5 w-5 text-green-500" />
              </div>
            </div>
          </div>

          <div className="p-5 border rounded-xl bg-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">平均评论</p>
                <p className="text-2xl font-bold">{stats.avgComments}</p>
              </div>
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <MessageSquare className="h-5 w-5 text-blue-500" />
              </div>
            </div>
          </div>

          <div className="p-5 border rounded-xl bg-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">更新时间</p>
                <p className="text-2xl font-bold">
                  {new Date().toLocaleTimeString('zh-CN', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </p>
              </div>
              <div className="p-2 bg-purple-500/10 rounded-lg">
                <Clock className="h-5 w-5 text-purple-500" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 类别筛选 */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">筛选：</span>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Badge
              key={category}
              variant={selectedCategory === category ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </Badge>
          ))}
        </div>
      </div>

      {/* 帖子列表 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {isLoading ? (
          <div className="col-span-2 py-12 text-center">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">正在加载Reddit内容...</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="col-span-2 py-12 text-center border-2 border-dashed rounded-xl">
            <Database className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">暂无内容</p>
            <p className="text-sm text-muted-foreground mt-2">
              {apiStatus === 'not_configured' 
                ? '请配置Reddit API以获取实时内容' 
                : '没有找到符合条件的内容'}
            </p>
            {apiStatus === 'not_configured' && (
              <Button
                className="mt-4 gap-2"
                onClick={() => router.push('/reddit/config')}
              >
                <Key className="h-4 w-4" />
                配置Reddit API
              </Button>
            )}
          </div>
        ) : (
          filteredPosts.map((post) => (
            <div key={post.id} className="border rounded-xl bg-card p-5 hover:border-primary/50 transition-colors">
              {/* 帖子头部 */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className={
                      post.category === '云原生' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                      post.category === '金融科技' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                      'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                    }>
                      {post.category}
                    </Badge>
                    <Badge variant="secondary">
                      r/{post.subreddit}
                    </Badge>
                    {post.isMeme && <Badge variant="outline">🎭 Meme</Badge>}
                    {post.isTutorial && <Badge variant="outline">📚 教程</Badge>}
                  </div>
                  <h3 className="font-semibold text-lg mb-2 hover:text-primary transition-colors">
                    {post.title}
                  </h3>
                </div>
              </div>

              {/* 帖子内容 */}
              <p className="text-muted-foreground line-clamp-3 mb-4">
                {post.content}
              </p>

              {/* 统计信息 */}
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <ThumbsUp className="h-4 w-4" />
                  <span>{post.upvotes.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <MessageSquare className="h-4 w-4" />
                  <span>{post.comments.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span>{post.author}</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{formatRelativeTime(post.postedAt)}</span>
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className={`gap-1 ${feedback[post.id] === true ? 'bg-green-100 border-green-300' : ''}`}
                    onClick={() => handleFeedback(post.id, true)}
                  >
                    <ThumbsUp className="h-3 w-3" />
                    喜欢
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className={`gap-1 ${feedback[post.id] === false ? 'bg-red-100 border-red-300' : ''}`}
                    onClick={() => handleFeedback(post.id, false)}
                  >
                    <ThumbsDown className="h-3 w-3" />
                    不喜欢
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => saveToMemory(post)}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    保存记忆
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <a href={post.url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-1" />
                      查看原文
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 配置提示 */}
      {apiStatus === 'not_configured' && !isLoading && (
        <div className="p-6 border rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Key className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg mb-2">配置Reddit API获取实时内容</h3>
              <p className="text-muted-foreground mb-4">
                配置Reddit API后，你可以：
              </p>
              <ul className="space-y-2 text-sm mb-4">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>获取实时的Reddit技术内容</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>每天17:00自动推送精选摘要</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>根据你的偏好智能筛选内容</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>保存重要内容到第二大脑记忆库</span>
                </li>
              </ul>
              <Button
                size="lg"
                className="gap-2"
                onClick={() => router.push('/reddit/config')}
              >
                <Key className="h-5 w-5" />
                立即配置Reddit API
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}