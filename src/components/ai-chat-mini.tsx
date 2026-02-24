'use client'

import { useState, useRef, useEffect } from 'react'
import { 
  MessageSquare, 
  X, 
  Minimize2, 
  Maximize2,
  Send,
  Bot,
  User
} from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ChatMessage {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
}

export function AIChatMini() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      content: '你好！我是你的第二大脑助手。点击这里开始对话吧！',
      role: 'assistant',
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 自动滚动
  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isOpen, isMinimized])

  // 处理发送消息
  const handleSend = async () => {
    if (!input.trim() || isTyping) return
    
    const userMessage = input.trim()
    setInput('')
    
    // 添加用户消息
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      content: userMessage,
      role: 'user',
      timestamp: new Date()
    }
    
    setMessages(prev => [...prev, userMsg])
    setIsTyping(true)
    
    // 模拟AI回复
    setTimeout(() => {
      let response = ''
      
      if (userMessage.includes('搜索') || userMessage.includes('查找')) {
        response = '我可以帮你搜索记忆！试试问："搜索项目会议记录" 或 "查找技术笔记"'
      } else if (userMessage.includes('总结') || userMessage.includes('报告')) {
        response = '我可以生成总结报告！试试问："总结最近一周的活动" 或 "生成记忆统计"'
      } else {
        response = `收到：${userMessage}\n\n我可以帮你：\n1. 搜索特定记忆\n2. 生成分析报告\n3. 回答问题\n4. 提供建议\n\n试试问我具体的问题吧！`
      }
      
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: response,
        role: 'assistant',
        timestamp: new Date()
      }
      
      setMessages(prev => [...prev, aiMsg])
      setIsTyping(false)
    }, 1000)
  }

  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // 快速问题
  const quickQuestions = [
    '搜索项目会议',
    '总结我的活动',
    '显示技术笔记',
    '我有多少记忆？'
  ]

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 p-4 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 z-50"
        title="打开AI助手"
      >
        <MessageSquare className="h-6 w-6" />
      </button>
    )
  }

  return (
    <div className={`fixed bottom-6 right-6 z-50 transition-all duration-300 ${
      isMinimized ? 'w-64' : 'w-80 md:w-96'
    }`}>
      <div className="bg-card border rounded-xl shadow-2xl overflow-hidden">
        {/* 头部 */}
        <div className="flex items-center justify-between p-3 border-b bg-primary/5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-primary/10 rounded-lg">
              <Bot className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="font-medium text-sm">第二大脑助手</p>
              <p className="text-xs text-muted-foreground">在线 · 可对话</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setIsMinimized(!isMinimized)}
              title={isMinimized ? '展开' : '最小化'}
            >
              {isMinimized ? (
                <Maximize2 className="h-3 w-3" />
              ) : (
                <Minimize2 className="h-3 w-3" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setIsOpen(false)}
              title="关闭"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* 聊天内容 */}
        {!isMinimized && (
          <>
            <div className="h-64 overflow-y-auto p-3 space-y-3">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-2 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                    message.role === 'user' 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-secondary'
                  }`}>
                    {message.role === 'user' ? (
                      <User className="h-3 w-3" />
                    ) : (
                      <Bot className="h-3 w-3" />
                    )}
                  </div>
                  
                  <div className={`max-w-[80%] rounded-lg p-2 text-sm ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  }`}>
                    <div className="whitespace-pre-wrap">
                      {message.content}
                    </div>
                    <div className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString('zh-CN', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex gap-2">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-secondary flex items-center justify-center">
                    <Bot className="h-3 w-3" />
                  </div>
                  <div className="bg-muted rounded-lg p-2">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1">
                        <div className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-bounce" />
                        <div className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                        <div className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                      </div>
                      <span className="text-xs text-muted-foreground">正在思考...</span>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* 快速问题 */}
            <div className="p-2 border-t">
              <div className="flex flex-wrap gap-1 mb-2">
                {quickQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setInput(question)
                      setTimeout(() => {
                        const inputEl = document.querySelector('input[type="text"]') as HTMLInputElement
                        if (inputEl) {
                          inputEl.focus()
                        }
                      }, 100)
                    }}
                    className="text-xs px-2 py-1 bg-muted hover:bg-accent rounded-md transition-colors"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>

            {/* 输入框 */}
            <div className="border-t p-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="输入问题..."
                  className="flex-1 p-2 text-sm bg-muted/50 rounded-lg border focus:outline-none focus:ring-1 focus:ring-primary/20"
                  disabled={isTyping}
                />
                <Button
                  size="icon"
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className="h-9 w-9"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        )}

        {/* 最小化状态 */}
        {isMinimized && (
          <div className="p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-primary/10 rounded">
                  <Bot className="h-3 w-3 text-primary" />
                </div>
                <span className="text-sm font-medium">AI助手在线</span>
              </div>
              <span className="text-xs text-muted-foreground">
                {messages.length} 条消息
              </span>
            </div>
            <div className="mt-2 text-xs text-muted-foreground truncate">
              最后消息: {messages[messages.length - 1]?.content.substring(0, 30)}...
            </div>
          </div>
        )}
      </div>
    </div>
  )
}