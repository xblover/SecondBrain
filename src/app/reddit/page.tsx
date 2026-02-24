'use client'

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
  WifiOff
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
  const [posts, setPosts] = useState<RedditPost[]>(mockRedditPosts)
  const [preferences, setPreferences] = useState(defaultPreferences)
  const [digest, setDigest] = useState<DailyDigest | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>('全部')
  const [feedback, setFeedback] = useState<Record<string, boolean>>({})
  const [isGenerating, setIsGenerating] = useState(false)

  // 生成每日摘要
  const generateDigest = () => {
    setIsGenerating(true)
    setTimeout(() => {
      const newDigest = generateDailyDigest(posts, preferences)
      setDigest(newDigest)
      setIsGenerating(false)
    }, 1000)
  }

  // 初始化时生成摘要
  useEffect(() => {
    generateDigest()
  }, [])

  // 处理用户反馈
  const handleFeedback = (postId: string, liked: boolean) => {
    setFeedback(prev => ({
      ...prev,
      [postId]: liked
    }))
    
    // 在这里可以将反馈保存到偏好设置
    console.log(`用户${liked ? '喜欢' : '不喜欢'}帖子 ${postId}`)
  }

  // 保存偏好设置
  const savePreferences = () => {
    const newPreferences = {
      ...preferences,
      lastUpdated: new Date()
    }
    setPreferences(newPreferences)
    
    // 重新生成摘要
    generateDigest()
    
    // 显示成功消息
    alert('偏好设置已保存！')
  }

  // 过滤帖子
  const filteredPosts = selectedCategory === '全部' 
    ? posts 
    : posts.filter(post => post.category === selectedCategory || post.subreddit === selectedCategory)

  const categories = ['全部', '云原生', '金融科技', 'SRE', 'cloudnative', 'fintech', 'sre']

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reddit内容监控</h1>
          <p className="text-muted-foreground">
            每日精选 /r/cloudnative, /r/fintech, /r/sre 的热门内容
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-4 w-4" />
            筛选设置
          </Button>
          <Button
            className="gap-2"
            onClick={generateDigest}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            刷新摘要
          </Button>
        </div>
      </div>

      {/* 摘要统计 */}
      {digest && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-5 border rounded-xl bg-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">今日精选</p>
                <p className="text-2xl font-bold">{digest.stats.totalPosts}</p>
              </div>
              <div className="p-2 bg-primary/10 rounded-lg">
                <Hash className="h-5 w-5 text-primary" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              来自3个子版块
            </p>
          </div>

          <div className="p-5 border rounded-xl bg-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">平均点赞</p>
                <p className="text-2xl font-bold">{digest.stats.avgUpvotes}</p>
              </div>
              <div className="p-2 bg-green-500/10 rounded-lg">
                <ThumbsUp className="h-5 w-5 text-green-500" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              高质量内容筛选
            </p>
          </div>

          <div className="p-5 border rounded-xl bg-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">平均评论</p>
                <p className="text-2xl font-bold">{digest.stats.avgComments}</p>
              </div>
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <MessageSquare className="h-5 w-5 text-blue-500" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              讨论活跃度
            </p>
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
            <p className="text-xs text-muted-foreground mt-2">
              每日17:00自动更新
            </p>
          </div>
        </div>
      )}

      {/* 筛选面板 */}
      {showFilters && (
        <div className="border rounded-xl bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">内容筛选设置</h2>
            <Button size="sm" onClick={savePreferences}>
              保存偏好
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 内容类型 */}
            <div>
              <h3 className="text-sm font-medium mb-3">内容类型</h3>
              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={preferences.likeTutorials}
                    onChange={(e) => setPreferences({...preferences, likeTutorials: e.target.checked})}
                    className="rounded"
                  />
                  <span className="text-sm">教程/指南</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={preferences.likeDiscussions}
                    onChange={(e) => setPreferences({...preferences, likeDiscussions: e.target.checked})}
                    className="rounded"
                  />
                  <span className="text-sm">讨论/问答</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={preferences.likeNews}
                    onChange={(e) => setPreferences({...preferences, likeNews: e.target.checked})}
                    className="rounded"
                  />
                  <span className="text-sm">新闻/资讯</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={preferences.likeMemes}
                    onChange={(e) => setPreferences({...preferences, likeMemes: e.target.checked})}
                    className="rounded"
                  />
                  <span className="text-sm">Meme/搞笑内容</span>
                </label>
              </div>
            </div>

            {/* 质量过滤 */}
            <div>
              <h3 className="text-sm font-medium mb-3">质量要求</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">
                    最低点赞数: {preferences.minUpvotes}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="5000"
                    step="100"
                    value={preferences.minUpvotes}
                    onChange={(e) => setPreferences({...preferences, minUpvotes: parseInt(e.target.value)})}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">
                    最低评论数: {preferences.minComments}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="500"
                    step="10"
                    value={preferences.minComments}
                    onChange={(e) => setPreferences({...preferences, minComments: parseInt(e.target.value)})}
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            {/* 时间过滤 */}
            <div>
              <h3 className="text-sm font-medium mb-3">时间范围</h3>
              <div className="space-y-2">
                <label className="text-xs text-muted-foreground mb-1 block">
                  最大天数: {preferences.maxAgeDays} 天
                </label>
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={preferences.maxAgeDays}
                  onChange={(e) => setPreferences({...preferences, maxAgeDays: parseInt(e.target.value)})}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>1天</span>
                  <span>7天</span>
                  <span>30天</span>
                </div>
              </div>
            </div>
          </div>

          {/* 主题偏好 */}
          <div className="mt-6 pt-4 border-t">
            <h3 className="text-sm font-medium mb-3">主题偏好</h3>
            <div className="flex flex-wrap gap-2">
              {['kubernetes', 'devops', '区块链', 'AI', '微服务', '监控', '安全', 'API'].map((topic) => (
                <Badge
                  key={topic}
                  variant={preferences.preferredTopics.includes(topic) ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => {
                    const newTopics = preferences.preferredTopics.includes(topic)
                      ? preferences.preferredTopics.filter(t => t !== topic)
                      : [...preferences.preferredTopics, topic]
                    setPreferences({...preferences, preferredTopics: newTopics})
                  }}
                >
                  {topic}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 推荐摘要 */}
      {digest && digest.recommendations.length > 0 && (
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
          <div className="flex items-start gap-3">
            <Star className="h-5 w-5 text-blue-600 mt-0.5" />
            <div className="space-y-1">
              {digest.recommendations.map((rec, index) => (
                <p key={index} className="text-sm">{rec}</p>
              ))}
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
        {filteredPosts.map((post) => (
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

            {/* 标签 */}
            <div className="flex flex-wrap gap-1 mb-4">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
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
                  onClick={() => {
                    const memory = convertRedditPostToMemory(post)
                    console.log('保存到记忆:', memory)
                    alert('已保存到第二大脑记忆库！')
                  }}
                >
                  <CheckCircle className="h-4 w-4 mr-1" />
                  保存记忆
                </Button>
                <Button variant="outline" size="sm">
                  查看原文
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 统计数据 */}
      {digest && (
        <div className="border rounded-xl bg-card p-5">
          <div className="flex items-center gap-3 mb-4">
            <BarChart3 className="h-5 w-5" />
            <h2 className="font-semibold">今日统计</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-3">
              <h3 className="text-sm font-medium">按版块分布</h3>
              {Object.entries(digest.stats.bySubreddit).map(([subreddit, count]) => (
                <div key={subreddit} className="flex items-center justify-between">
                  <span className="text-sm">r/{subreddit}</span>
                  <span className="font-medium">{count}</span>
                </div>
              ))}
            </div>
            
            <div className="space-y-3">
              <h3 className="text-sm font-medium">按类别分布</h3>
              {Object.entries(digest.stats.byCategory).map(([category, count]) => (
                <div key={category} className="flex items-center justify-between">
                  <span className="text-sm">{category}</span>
                  <span className="font-medium">{count}</span>
                </div>
              ))}
            </div>
            
            <div className="space-y-3">
              <h3 className="text-sm font-medium">质量指标</h3>
              <div className="flex items-center justify-between">
                <span className="text-sm">平均点赞</span>
                <span className="font-medium">{digest.stats.avgUpvotes}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">平均评论</span>
                <span className="font-medium">{digest.stats.avgComments}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">总帖子数</span>
                <span className="font-medium">{digest.stats.totalPosts}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 反馈收集 */}
      <div className="border rounded-xl bg-card p-5">
        <div className="flex items-center gap-3 mb-4">
          <Settings className="h-5 w-5" />
          <h2 className="font-semibold">偏好学习</h2>
        </div>
        
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            系统会根据你的反馈（喜欢/不喜欢）学习你的偏好，优化每日摘要的内容推荐。
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="font-medium">已标记喜欢的帖子</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {Object.values(feedback).filter(v => v === true).length} 个
              </p>
            </div>
            
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <XCircle className="h-4 w-4 text-red-600" />
                <span className="font-medium">已标记不喜欢的帖子</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {Object.values(feedback).filter(v => v === false).length} 个
              </p>
            </div>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setFeedback({})
              alert('反馈记录已清空，重新开始学习你的偏好！')
            }}
          >
            清空反馈记录
          </Button>
        </div>
      </div>
    </div>
  )
}