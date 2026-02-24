'use client'

import { useState, useRef, useEffect } from 'react'
import { 
  Send, 
  User, 
  Bot, 
  Brain, 
  Search, 
  Sparkles, 
  Copy, 
  ThumbsUp, 
  ThumbsDown,
  RefreshCw,
  Trash2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { memories } from '@/data/memories'
import { Memory } from '@/types'
import { formatRelativeTime } from '@/lib/utils'

interface Message {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
  thinking?: string
  sources?: Memory[]
}

interface ChatProps {
  className?: string
  onClose?: () => void
}

export function AIChat({ className, onClose }: ChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: '你好！我是你的第二大脑助手。我可以帮你搜索记忆、回答问题、生成总结。有什么我可以帮助你的吗？',
      role: 'assistant',
      timestamp: new Date(),
      thinking: '欢迎用户使用第二大脑助手。准备介绍功能和提供帮助。'
    }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [showThinking, setShowThinking] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // 搜索相关记忆
  const searchMemories = (query: string): Memory[] => {
    const searchTerms = query.toLowerCase().split(' ')
    
    return memories.filter(memory => {
      const searchable = [
        memory.title.toLowerCase(),
        memory.content.toLowerCase(),
        ...memory.tags.map(tag => tag.toLowerCase())
      ].join(' ')
      
      return searchTerms.some(term => searchable.includes(term))
    }).slice(0, 5) // 返回前5个相关结果
  }

  // 生成AI回复
  const generateResponse = async (userMessage: string): Promise<{
    content: string
    thinking: string
    sources: Memory[]
  }> => {
    const foundMemories = searchMemories(userMessage)
    
    // 分析问题类型
    const isQuestion = userMessage.includes('?') || userMessage.includes('吗') || userMessage.includes('什么')
    const isSearch = userMessage.includes('搜索') || userMessage.includes('查找') || userMessage.includes('找')
    const isSummary = userMessage.includes('总结') || userMessage.includes('概述') || userMessage.includes('概括')
    
    let thinking = ''
    let content = ''
    
    if (isSearch || foundMemories.length > 0) {
      // 搜索类型问题
      thinking = `用户正在搜索相关内容。找到了 ${foundMemories.length} 个相关记忆。根据这些记忆生成回答。`
      
      if (foundMemories.length > 0) {
        const memoryTitles = foundMemories.map(m => `"${m.title}"`).join('、')
        content = `根据你的搜索，我找到了 ${foundMemories.length} 个相关记忆：\n\n`
        
        foundMemories.forEach((memory, index) => {
          content += `${index + 1}. **${memory.title}**\n`
          content += `   📅 ${formatRelativeTime(memory.date)}\n`
          content += `   🏷️ ${memory.tags.join(', ')}\n`
          content += `   📝 ${memory.content.substring(0, 100)}...\n\n`
        })
        
        if (foundMemories.length === 5) {
          content += '还有更多相关记忆，你可以尝试更具体的搜索词。'
        }
      } else {
        content = '没有找到相关的记忆。你可以尝试：\n1. 使用不同的关键词\n2. 检查拼写\n3. 查看所有记忆列表'
      }
    } else if (isSummary) {
      // 总结类型问题
      thinking = '用户请求总结。分析最近的活动和重要记忆。'
      
      const recentMemories = memories
        .sort((a, b) => b.date.getTime() - a.date.getTime())
        .slice(0, 3)
      
      const memoryStats = memories.reduce((acc, memory) => {
        acc[memory.type] = (acc[memory.type] || 0) + 1
        return acc
      }, {} as Record<string, number>)
      
      content = '## 📊 第二大脑总结\n\n'
      content += `**总记忆数:** ${memories.length} 个\n`
      content += `**最近活动:** ${recentMemories.length} 个近期记忆\n\n`
      content += '### 📈 类型分布\n'
      Object.entries(memoryStats).forEach(([type, count]) => {
        content += `- ${type}: ${count} 个\n`
      })
      
      content += '\n### 🔥 近期重要记忆\n'
      recentMemories.forEach((memory, index) => {
        content += `${index + 1}. **${memory.title}** - ${formatRelativeTime(memory.date)}\n`
      })
      
      content += '\n### 💡 建议\n'
      content += '1. 定期回顾重要记忆\n'
      content += '2. 为记忆添加更多标签\n'
      content += '3. 使用搜索快速找到内容'
      
    } else if (isQuestion) {
      // 一般问题
      thinking = '用户提出了一个问题。根据知识库中的信息回答。'
      
      if (userMessage.includes('功能') || userMessage.includes('能做什么')) {
        content = '## 🤖 我可以帮助你：\n\n'
        content += '### 🔍 **搜索与查找**\n'
        content += '- 搜索特定的记忆、对话、笔记\n'
        content += '- 按类型、标签、时间过滤\n'
        content += '- 模糊搜索相关的内容\n\n'
        
        content += '### 📊 **分析与总结**\n'
        content += '- 生成记忆统计报告\n'
        content += '- 分析活动趋势\n'
        content += '- 识别重要信息\n\n'
        
        content += '### 🗂️ **组织与管理**\n'
        content += '- 建议标签分类\n'
        content += '- 提醒重要事项\n'
        content += '- 帮助整理知识结构\n\n'
        
        content += '### 💬 **对话交互**\n'
        content += '- 回答关于记忆的问题\n'
        content += '- 提供上下文帮助\n'
        content += '- 协助决策和思考'
        
      } else {
        content = '这个问题很好！根据我的知识库：\n\n'
        content += '1. 你的第二大脑目前有 ' + memories.length + ' 个记忆\n'
        content += '2. 最近的活动主要集中在 ' + memories.slice(0, 3).map(m => m.type).join('、') + ' 类型\n'
        content += '3. 最常用的标签是: ' + Array.from(new Set(memories.flatMap(m => m.tags))).slice(0, 5).join('、') + '\n\n'
        content += '如果你有具体的问题，我可以更精确地回答。'
      }
    } else {
      // 一般对话
      thinking = '用户正在聊天。进行友好回应并提供帮助建议。'
      
      content = '收到你的消息了！我可以帮你：\n\n'
      content += '1. **搜索记忆** - 例如："搜索项目会议记录"\n'
      content += '2. **生成报告** - 例如："总结最近一周的活动"\n'
      content += '3. **回答问题** - 例如："我有多少技术相关的笔记？"\n'
      content += '4. **提供建议** - 例如："如何更好地组织记忆？"\n\n'
      content += '试试问我点什么吧！'
    }
    
    return {
      content,
      thinking,
      sources: foundMemories
    }
  }

  // 处理发送消息
  const handleSend = async () => {
    if (!input.trim() || isTyping) return
    
    const userMessage = input.trim()
    setInput('')
    
    // 添加用户消息
    const userMsg: Message = {
      id: Date.now().toString(),
      content: userMessage,
      role: 'user',
      timestamp: new Date()
    }
    
    setMessages(prev => [...prev, userMsg])
    setIsTyping(true)
    setShowThinking(true)
    
    // 模拟AI思考时间
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    try {
      // 生成AI回复
      const response = await generateResponse(userMessage)
      
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        content: response.content,
        role: 'assistant',
        timestamp: new Date(),
        thinking: response.thinking,
        sources: response.sources
      }
      
      setMessages(prev => [...prev, aiMsg])
    } catch (error) {
      console.error('生成回复失败:', error)
      
      const errorMsg: Message = {
        id: (Date.now() + 2).toString(),
        content: '抱歉，我遇到了一些问题。请稍后再试，或者尝试重新提问。',
        role: 'assistant',
        timestamp: new Date(),
        thinking: '生成回复时出现错误。'
      }
      
      setMessages(prev => [...prev, errorMsg])
    } finally {
      setIsTyping(false)
      setShowThinking(false)
      inputRef.current?.focus()
    }
  }

  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // 复制消息
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  // 清空对话
  const clearChat = () => {
    setMessages([
      {
        id: '1',
        content: '你好！我是你的第二大脑助手。我可以帮你搜索记忆、回答问题、生成总结。有什么我可以帮助你的吗？',
        role: 'assistant',
        timestamp: new Date(),
        thinking: '欢迎用户使用第二大脑助手。准备介绍功能和提供帮助。'
      }
    ])
  }

  // 预设问题
  const presetQuestions = [
    '搜索最近的项目会议记录',
    '总结我最近一周的活动',
    '我有多少技术相关的笔记？',
    '显示所有关于学习的记忆',
    '帮我分析记忆类型分布'
  ]

  return (
    <div className={`flex flex-col h-full bg-background border rounded-xl overflow-hidden ${className}`}>
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Brain className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold">第二大脑助手</h2>
            <p className="text-xs text-muted-foreground">智能对话 · 记忆搜索 · 知识分析</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={clearChat}
            title="清空对话"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              title="关闭"
            >
              <span className="text-lg">×</span>
            </Button>
          )}
        </div>
      </div>

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            {/* 头像 */}
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
              message.role === 'user' 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-secondary'
            }`}>
              {message.role === 'user' ? (
                <User className="h-4 w-4" />
              ) : (
                <Bot className="h-4 w-4" />
              )}
            </div>

            {/* 消息内容 */}
            <div className={`flex-1 max-w-[85%] ${message.role === 'user' ? 'text-right' : ''}`}>
              <div className={`rounded-2xl p-4 ${
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted'
              }`}>
                <div className="whitespace-pre-wrap text-sm">
                  {message.content}
                </div>
                
                {/* 思考过程（可展开） */}
                {message.thinking && message.role === 'assistant' && (
                  <div className="mt-3 pt-3 border-t border-white/20">
                    <details className="text-xs">
                      <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                        <Sparkles className="h-3 w-3 inline mr-1" />
                        思考过程
                      </summary>
                      <div className="mt-2 p-2 bg-black/10 rounded text-left">
                        {message.thinking}
                      </div>
                    </details>
                  </div>
                )}
                
                {/* 来源记忆 */}
                {message.sources && message.sources.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/20">
                    <div className="text-xs text-muted-foreground mb-2">
                      <Search className="h-3 w-3 inline mr-1" />
                      参考记忆 ({message.sources.length}个)
                    </div>
                    <div className="space-y-2">
                      {message.sources.map((source, index) => (
                        <div key={index} className="p-2 bg-black/10 rounded text-left text-xs">
                          <div className="font-medium">{source.title}</div>
                          <div className="text-muted-foreground">
                            {formatRelativeTime(source.date)} · {source.type}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              {/* 消息操作 */}
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs text-muted-foreground">
                  {message.timestamp.toLocaleTimeString('zh-CN', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
                
                {message.role === 'assistant' && (
                  <>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => copyToClipboard(message.content)}
                      title="复制"
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      title="有帮助"
                    >
                      <ThumbsUp className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      title="没帮助"
                    >
                      <ThumbsDown className="h-3 w-3" />
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {/* 正在输入 */}
        {isTyping && (
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
              <Bot className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <div className="rounded-2xl p-4 bg-muted">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce" />
                    <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                  </div>
                  <span className="text-sm text-muted-foreground">正在思考...</span>
                </div>
                
                {/* 思考过程 */}
                {showThinking && (
                  <div className="mt-3 pt-3 border-t">
                    <details open className="text-xs">
                      <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                        <Sparkles className="h-3 w-3 inline mr-1" />
                        正在分析
                      </summary>
                      <div className="mt-2 p-2 bg-black/10 rounded">
                        搜索相关记忆... 分析问题类型... 生成回答...
                      </div>
                    </details>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* 预设问题 */}
      <div className="px-4 pb-3">
        <div className="flex flex-wrap gap-2">
          {presetQuestions.map((question, index) => (
            <Badge
              key={index}
              variant="outline"
              className="cursor-pointer hover:bg-accent text-xs"
              onClick={() => {
                setInput(question)
                inputRef.current?.focus()
              }}
            >
              {question}
            </Badge>
          ))}
        </div>
      </div>

      {/* 输入框 */}
      <div className="border-t p-4">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入你的问题或指令..."
            className="flex-1 p-3 bg-muted/50 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/20"
            disabled={isTyping}
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="gap-2"
          >
            {isTyping ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            发送
          </Button>
        </div>
        <div className="text-xs text-muted-foreground mt-2 text-center">
          按 Enter 发送，Shift + Enter 换行
        </div>
      </div>
    </div>
  )
}