'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Key, 
  Shield, 
  CheckCircle, 
  AlertCircle, 
  RefreshCw,
  Eye,
  EyeOff,
  Save,
  TestTube,
  Database,
  Server
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { RedditConfigManager, initializeRedditAPI, getRedditAPI, DEFAULT_SUBREDDITS } from '@/lib/reddit-api'

export default function RedditConfigPage() {
  const router = useRouter()
  const [config, setConfig] = useState({
    clientId: '',
    clientSecret: '',
    username: '',
    password: '',
    userAgent: 'SecondBrain-Monitor/v1.0'
  })
  
  const [showSecret, setShowSecret] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [isTesting, setIsTesting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [testResults, setTestResults] = useState<{
    success: boolean
    message: string
    details?: any
  } | null>(null)
  
  const [rateLimit, setRateLimit] = useState<{
    remaining: number
    used: number
    reset: Date
  } | null>(null)

  // 加载已保存的配置
  useEffect(() => {
    const saved = RedditConfigManager.loadConfig()
    if (saved) {
      setConfig(saved)
    }
  }, [])

  // 测试API连接
  const testAPI = async () => {
    if (!config.clientId || !config.clientSecret || !config.username || !config.password) {
      setTestResults({
        success: false,
        message: '请填写所有必填字段'
      })
      return
    }

    setIsTesting(true)
    setTestResults(null)

    try {
      const api = await initializeRedditAPI(config)
      
      // 测试获取API限制
      const limit = await api.checkRateLimit()
      setRateLimit(limit)
      
      // 测试获取子版块
      const posts = await api.getSubredditHotPosts('cloudnative', 5)
      
      setTestResults({
        success: true,
        message: `API连接成功！获取到 ${posts.length} 个帖子`,
        details: {
          rateLimit: limit,
          samplePosts: posts.slice(0, 3)
        }
      })
      
    } catch (error: any) {
      console.error('API测试失败:', error)
      setTestResults({
        success: false,
        message: `连接失败: ${error.message || '未知错误'}`
      })
    } finally {
      setIsTesting(false)
    }
  }

  // 保存配置
  const saveConfig = async () => {
    if (!config.clientId || !config.clientSecret || !config.username || !config.password) {
      alert('请填写所有必填字段')
      return
    }

    setIsSaving(true)
    
    try {
      RedditConfigManager.saveConfig(config)
      
      // 测试连接
      await testAPI()
      
      setTimeout(() => {
        router.push('/reddit')
      }, 1500)
      
    } catch (error) {
      console.error('保存配置失败:', error)
      alert('保存配置失败，请检查网络连接')
    } finally {
      setIsSaving(false)
    }
  }

  // 清除配置
  const clearConfig = () => {
    if (confirm('确定要清除Reddit API配置吗？')) {
      RedditConfigManager.clearConfig()
      setConfig({
        clientId: '',
        clientSecret: '',
        username: '',
        password: '',
        userAgent: 'SecondBrain-Monitor/v1.0'
      })
      setTestResults(null)
      setRateLimit(null)
      alert('配置已清除')
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Reddit API 配置</h1>
          <p className="text-muted-foreground">
            配置真实的Reddit API凭证，获取实时内容
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => router.push('/reddit')}
        >
          返回监控面板
        </Button>
      </div>

      {/* 配置说明 */}
      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
        <div className="flex items-start gap-3">
          <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
          <div className="space-y-2">
            <h3 className="font-medium">如何获取Reddit API凭证</h3>
            <ol className="text-sm text-muted-foreground space-y-1 ml-4 list-decimal">
              <li>访问 <a href="https://www.reddit.com/prefs/apps" target="_blank" className="text-blue-600 hover:underline">Reddit应用设置</a></li>
              <li>点击 "create another app..." 或 "create app"</li>
              <li>填写应用信息：名称、描述、重定向URI</li>
              <li>选择应用类型：<code className="bg-gray-100 px-1 rounded">script</code></li>
              <li>保存后获取 <code className="bg-gray-100 px-1 rounded">client_id</code> 和 <code className="bg-gray-100 px-1 rounded">client_secret</code></li>
            </ol>
          </div>
        </div>
      </div>

      {/* 配置表单 */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-2 block">
              Client ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={config.clientId}
              onChange={(e) => setConfig({...config, clientId: e.target.value})}
              placeholder="如：abcdefghijklmn"
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
            <p className="text-xs text-muted-foreground mt-1">
              显示在Reddit应用名称下方的字符串
            </p>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Client Secret <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showSecret ? 'text' : 'password'}
                value={config.clientSecret}
                onChange={(e) => setConfig({...config, clientSecret: e.target.value})}
                placeholder="如：opqrstuvwxyz0123456789"
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary pr-10"
              />
              <button
                type="button"
                onClick={() => setShowSecret(!showSecret)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              显示为"secret"的字符串
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-2 block">
              Reddit用户名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={config.username}
              onChange={(e) => setConfig({...config, username: e.target.value})}
              placeholder="你的Reddit用户名"
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Reddit密码 <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={config.password}
                onChange={(e) => setConfig({...config, password: e.target.value})}
                placeholder="你的Reddit密码"
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">
            User Agent
          </label>
          <input
            type="text"
            value={config.userAgent}
            onChange={(e) => setConfig({...config, userAgent: e.target.value})}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
          <p className="text-xs text-muted-foreground mt-1">
            用于标识你的应用，格式：应用名/版本号 (by /u/用户名)
          </p>
        </div>
      </div>

      {/* 测试结果 */}
      {testResults && (
        <div className={`p-4 rounded-lg border ${
          testResults.success 
            ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
            : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
        }`}>
          <div className="flex items-start gap-3">
            {testResults.success ? (
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
            )}
            <div>
              <p className="font-medium">
                {testResults.success ? '测试成功' : '测试失败'}
              </p>
              <p className="text-sm mt-1">{testResults.message}</p>
              
              {testResults.success && testResults.details && (
                <div className="mt-3 space-y-2">
                  {rateLimit && (
                    <div className="text-sm">
                      <span className="font-medium">API限制：</span>
                      <span>剩余 {rateLimit.remaining} 次请求，已使用 {rateLimit.used} 次</span>
                    </div>
                  )}
                  
                  {testResults.details.samplePosts && (
                    <div className="text-sm">
                      <span className="font-medium">示例帖子：</span>
                      <ul className="mt-1 space-y-1">
                        {testResults.details.samplePosts.map((post: any, index: number) => (
                          <li key={index} className="truncate">
                            • {post.title.substring(0, 60)}...
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 操作按钮 */}
      <div className="flex flex-wrap gap-3 pt-4">
        <Button
          onClick={testAPI}
          disabled={isTesting || isSaving}
          variant="outline"
          className="gap-2"
        >
          {isTesting ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <TestTube className="h-4 w-4" />
          )}
          {isTesting ? '测试中...' : '测试连接'}
        </Button>
        
        <Button
          onClick={saveConfig}
          disabled={isSaving || isTesting}
          className="gap-2"
        >
          {isSaving ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {isSaving ? '保存中...' : '保存并应用'}
        </Button>
        
        <Button
          onClick={clearConfig}
          variant="outline"
          className="gap-2"
        >
          <Key className="h-4 w-4" />
          清除配置
        </Button>
      </div>

      {/* 默认子版块信息 */}
      <div className="border rounded-lg p-4">
        <div className="flex items-center gap-3 mb-3">
          <Database className="h-5 w-5" />
          <h3 className="font-medium">默认监控的子版块</h3>
        </div>
        
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            系统会监控以下子版块的内容：
          </p>
          
          <div className="flex flex-wrap gap-2">
            {DEFAULT_SUBREDDITS.map((subreddit) => (
              <span
                key={subreddit}
                className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-sm"
              >
                r/{subreddit}
              </span>
            ))}
          </div>
          
          <p className="text-xs text-muted-foreground mt-2">
            配置完成后，系统会自动从这些子版块获取热门技术内容
          </p>
        </div>
      </div>

      {/* API限制说明 */}
      <div className="border rounded-lg p-4">
        <div className="flex items-center gap-3 mb-3">
          <Server className="h-5 w-5" />
          <h3 className="font-medium">API使用限制说明</h3>
        </div>
        
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="text-green-600">•</span>
            <span>每分钟最多60次请求</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-yellow-600">•</span>
            <span>OAuth2令牌有效期为1小时，会自动刷新</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>免费账户可以访问所有公开内容</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600">•</span>
            <span>系统会智能缓存数据，减少API调用</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-red-600">•</span>
            <span>请勿过度频繁调用，避免被限制</span>
          </li>
        </ul>
      </div>

      {/* 隐私说明 */}
      <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
        <div className="flex items-start gap-2">
          <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium">隐私与安全提示</p>
            <p className="text-muted-foreground mt-1">
              所有凭证都存储在本地浏览器中，不会发送到任何服务器。
              建议使用Reddit的专用应用密码，而不是主账户密码。
              定期轮换凭证以确保安全。
            </p>
          </div>
        </div>
      </div>

      {/* 快速开始指南 */}
      <div className="border rounded-lg p-4">
        <h3 className="font-medium mb-3">快速开始</h3>
        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center">
              <span className="text-xs font-medium">1</span>
            </div>
            <span>获取Reddit API凭证并填写到上方表单</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center">
              <span className="text-xs font-medium">2</span>
            </div>
            <span>点击"测试连接"验证凭证有效性</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center">
              <span className="text-xs font-medium">3</span>
            </div>
            <span>点击"保存并应用"启用实时Reddit内容</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center">
              <span className="text-xs font-medium">4</span>
            </div>
            <span>返回Reddit监控面板查看实时内容</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center">
              <span className="text-xs font-medium">5</span>
            </div>
            <span>系统会每天17:00自动生成摘要并推送</span>
          </div>
        </div>
      </div>
    </div>
  )
}