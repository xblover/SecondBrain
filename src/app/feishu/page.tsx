'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Settings, Database, Brain, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FeishuImport } from '@/components/feishu-import'
import { Memory } from '@/types'

export default function FeishuPage() {
  const router = useRouter()
  const [showImport, setShowImport] = useState(false)
  const [importedMemories, setImportedMemories] = useState<Memory[]>([])

  const handleImportComplete = (memories: Memory[]) => {
    setImportedMemories(memories)
    setShowImport(false)
    // 在实际应用中，这里应该将记忆保存到数据库或状态管理
    console.log('导入的记忆:', memories)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.push('/')}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">飞书数据连接</h1>
            <p className="text-muted-foreground">将你的飞书对话、文档和会议导入Second Brain</p>
          </div>
        </div>
        <Button
          variant="outline"
          className="gap-2"
          onClick={() => setShowImport(true)}
          disabled={showImport}
        >
          <Database className="h-4 w-4" />
          导入数据
        </Button>
      </div>

      {/* 导入面板 */}
      {showImport && (
        <div className="border rounded-xl bg-card">
          <FeishuImport
            onImportComplete={handleImportComplete}
            onCancel={() => setShowImport(false)}
          />
        </div>
      )}

      {/* 功能介绍 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 border rounded-xl bg-card space-y-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-900 w-fit rounded-lg">
            <Brain className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <h3 className="font-semibold">智能解析</h3>
          <p className="text-sm text-muted-foreground">
            自动识别对话类型，提取关键信息，智能添加标签，让记忆更有条理
          </p>
        </div>

        <div className="p-5 border rounded-xl bg-card space-y-3">
          <div className="p-2 bg-green-100 dark:bg-green-900 w-fit rounded-lg">
            <Database className="h-5 w-5 text-green-600 dark:text-green-400" />
          </div>
          <h3 className="font-semibold">多源数据</h3>
          <p className="text-sm text-muted-foreground">
            支持飞书消息、文档、会议记录等多种数据类型，统一管理所有知识资产
          </p>
        </div>

        <div className="p-5 border rounded-xl bg-card space-y-3">
          <div className="p-2 bg-purple-100 dark:bg-purple-900 w-fit rounded-lg">
            <Shield className="h-5 w-5 text-purple-600 dark:text-purple-400" />
          </div>
          <h3 className="font-semibold">安全同步</h3>
          <p className="text-sm text-muted-foreground">
            使用飞书官方API，数据加密传输，确保你的信息安全。支持增量同步
          </p>
        </div>
      </div>

      {/* 配置指南 */}
      <div className="border rounded-xl bg-card p-5">
        <div className="flex items-center gap-3 mb-4">
          <Settings className="h-5 w-5" />
          <h2 className="font-semibold text-lg">配置指南</h2>
        </div>
        
        <div className="space-y-4">
          <div className="p-4 bg-muted/30 rounded-lg">
            <h3 className="font-medium mb-2">1. 创建飞书自建应用</h3>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>• 访问飞书开放平台: open.feishu.cn</li>
              <li>• 创建企业自建应用</li>
              <li>• 获取 App ID 和 App Secret</li>
            </ul>
          </div>

          <div className="p-4 bg-muted/30 rounded-lg">
            <h3 className="font-medium mb-2">2. 配置权限</h3>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>• 消息与群组: 获取用户发来的消息</li>
              <li>• 云文档: 读取用户创建的文档</li>
              <li>• 日历: 读取会议信息</li>
              <li>• 通讯录: 获取用户信息</li>
            </ul>
          </div>

          <div className="p-4 bg-muted/30 rounded-lg">
            <h3 className="font-medium mb-2">3. 启用功能</h3>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>• 启用机器人能力</li>
              <li>• 配置事件订阅（可选）</li>
              <li>• 发布版本并启用</li>
            </ul>
          </div>

          <div className="p-4 bg-muted/30 rounded-lg">
            <h3 className="font-medium mb-2">4. 测试连接</h3>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>• 在下方输入App ID和Secret</li>
              <li>• 选择要导入的数据类型</li>
              <li>• 开始导入测试数据</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t">
          <h3 className="font-medium mb-2">数据安全承诺</h3>
          <p className="text-sm text-muted-foreground">
            所有数据均在本地处理，不会上传到任何第三方服务器。
            飞书API密钥仅用于数据读取，不会用于其他用途。
          </p>
        </div>
      </div>

      {/* 导入结果预览 */}
      {importedMemories.length > 0 && (
        <div className="border rounded-xl bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg">导入结果预览</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push('/')}
            >
              查看所有记忆
            </Button>
          </div>
          
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-primary/10 rounded-lg text-center">
                <p className="text-2xl font-bold">{importedMemories.length}</p>
                <p className="text-xs text-muted-foreground">总记忆数</p>
              </div>
              <div className="p-3 bg-blue-500/10 rounded-lg text-center">
                <p className="text-2xl font-bold">
                  {importedMemories.filter(m => m.type === 'conversation').length}
                </p>
                <p className="text-xs text-muted-foreground">对话记录</p>
              </div>
              <div className="p-3 bg-green-500/10 rounded-lg text-center">
                <p className="text-2xl font-bold">
                  {importedMemories.filter(m => m.type === 'document').length}
                </p>
                <p className="text-xs text-muted-foreground">文档笔记</p>
              </div>
            </div>

            <div className="border rounded-lg p-3">
              <p className="text-sm font-medium mb-2">最近导入的记忆:</p>
              <div className="space-y-2">
                {importedMemories.slice(0, 3).map((memory) => (
                  <div key={memory.id} className="flex items-center gap-3 p-2 hover:bg-accent rounded-md">
                    <span className="text-lg">
                      {memory.type === 'conversation' ? '💬' :
                       memory.type === 'note' ? '📝' :
                       memory.type === 'document' ? '📄' :
                       memory.type === 'meeting' ? '👥' :
                       memory.type === 'idea' ? '💡' : '✅'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{memory.title}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {memory.content.substring(0, 60)}...
                      </p>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(memory.date).toLocaleDateString('zh-CN', {
                        month: 'short',
                        day: 'numeric'
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}