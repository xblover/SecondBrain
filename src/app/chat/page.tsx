'use client'

import { AIChat } from '@/components/ai-chat'
import { ArrowLeft, Brain, Zap, Search, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function ChatPage() {
  const router = useRouter()
  const [chatMode, setChatMode] = useState<'general' | 'search' | 'analysis'>('general')

  return (
    <div className="h-screen flex flex-col">
      {/* 头部 */}
      <div className="border-b p-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => router.push('/')}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Brain className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">第二大脑助手</h1>
                  <p className="text-sm text-muted-foreground">智能对话 · 记忆搜索 · 知识分析</p>
                </div>
              </div>
            </div>

            {/* 模式选择 */}
            <div className="flex items-center gap-2">
              <Button
                variant={chatMode === 'general' ? 'default' : 'outline'}
                size="sm"
                className="gap-2"
                onClick={() => setChatMode('general')}
              >
                <Zap className="h-4 w-4" />
                智能对话
              </Button>
              <Button
                variant={chatMode === 'search' ? 'default' : 'outline'}
                size="sm"
                className="gap-2"
                onClick={() => setChatMode('search')}
              >
                <Search className="h-4 w-4" />
                记忆搜索
              </Button>
              <Button
                variant={chatMode === 'analysis' ? 'default' : 'outline'}
                size="sm"
                className="gap-2"
                onClick={() => setChatMode('analysis')}
              >
                <BarChart3 className="h-4 w-4" />
                数据分析
              </Button>
            </div>
          </div>

          {/* 模式说明 */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className={`p-3 rounded-lg border ${chatMode === 'general' ? 'bg-primary/10 border-primary/20' : 'bg-muted/30'}`}>
              <div className="flex items-center gap-2 mb-1">
                <Zap className="h-4 w-4" />
                <span className="font-medium">智能对话</span>
              </div>
              <p className="text-xs text-muted-foreground">
                自然语言对话，回答问题，提供帮助和建议
              </p>
            </div>
            
            <div className={`p-3 rounded-lg border ${chatMode === 'search' ? 'bg-primary/10 border-primary/20' : 'bg-muted/30'}`}>
              <div className="flex items-center gap-2 mb-1">
                <Search className="h-4 w-4" />
                <span className="font-medium">记忆搜索</span>
              </div>
              <p className="text-xs text-muted-foreground">
                精确搜索记忆内容，按类型、标签、时间过滤
              </p>
            </div>
            
            <div className={`p-3 rounded-lg border ${chatMode === 'analysis' ? 'bg-primary/10 border-primary/20' : 'bg-muted/30'}`}>
              <div className="flex items-center gap-2 mb-1">
                <BarChart3 className="h-4 w-4" />
                <span className="font-medium">数据分析</span>
              </div>
              <p className="text-xs text-muted-foreground">
                生成统计报告，分析趋势，提供洞察和建议
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 聊天界面 */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full max-w-6xl mx-auto p-4">
          <AIChat className="h-full" />
        </div>
      </div>

      {/* 使用技巧 */}
      <div className="border-t p-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              💡 <span className="font-medium">使用技巧：</span> 尝试问 "搜索最近的项目会议" 或 "总结我的活动"
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <span className="rounded border px-1">↑</span>
                <span>查看历史</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="rounded border px-1">Tab</span>
                <span>切换模式</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="rounded border px-1">ESC</span>
                <span>返回</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}