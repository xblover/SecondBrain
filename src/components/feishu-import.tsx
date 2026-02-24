'use client'

import { useState } from 'react'
import { 
  MessageSquare, 
  FileText, 
  Calendar, 
  Users, 
  Download, 
  RefreshCw, 
  Check,
  AlertCircle,
  Brain
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Memory } from '@/types'
import { 
  FeishuClient, 
  convertFeishuMessageToMemory,
  convertFeishuDocToMemory,
  convertFeishuMeetingToMemory
} from '@/lib/feishu'

interface ImportStats {
  total: number
  messages: number
  documents: number
  meetings: number
  success: number
  failed: number
}

interface FeishuImportProps {
  onImportComplete: (memories: Memory[]) => void
  onCancel: () => void
}

export function FeishuImport({ onImportComplete, onCancel }: FeishuImportProps) {
  const [isImporting, setIsImporting] = useState(false)
  const [importProgress, setImportProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState('')
  const [stats, setStats] = useState<ImportStats>({
    total: 0,
    messages: 0,
    documents: 0,
    meetings: 0,
    success: 0,
    failed: 0
  })
  const [importedMemories, setImportedMemories] = useState<Memory[]>([])
  const [config, setConfig] = useState({
    appId: '',
    appSecret: '',
    importMessages: true,
    importDocuments: true,
    importMeetings: true,
    limit: 50
  })

  const handleImport = async () => {
    setIsImporting(true)
    setImportProgress(0)
    setStats({
      total: 0,
      messages: 0,
      documents: 0,
      meetings: 0,
      success: 0,
      failed: 0
    })

    const client = new FeishuClient({
      appId: config.appId || 'demo_app_id',
      appSecret: config.appSecret || 'demo_app_secret'
    })

    const allMemories: Memory[] = []

    try {
      // 导入消息
      if (config.importMessages) {
        setCurrentStep('导入飞书消息...')
        const messages = await client.getRecentMessages(config.limit)
        const messageMemories = messages.map(msg => 
          convertFeishuMessageToMemory(msg, '飞书对话')
        )
        allMemories.push(...messageMemories)
        
        setStats(prev => ({
          ...prev,
          messages: messageMemories.length,
          success: prev.success + messageMemories.length
        }))
        setImportProgress(33)
      }

      // 导入文档
      if (config.importDocuments) {
        setCurrentStep('导入飞书文档...')
        const documents = await client.getRecentDocuments(Math.floor(config.limit / 2))
        const docMemories = documents.map(doc => convertFeishuDocToMemory(doc))
        allMemories.push(...docMemories)
        
        setStats(prev => ({
          ...prev,
          documents: docMemories.length,
          success: prev.success + docMemories.length
        }))
        setImportProgress(66)
      }

      // 导入会议
      if (config.importMeetings) {
        setCurrentStep('导入飞书会议...')
        const meetings = await client.getRecentMeetings(Math.floor(config.limit / 5))
        const meetingMemories = meetings.map(meeting => 
          convertFeishuMeetingToMemory(meeting)
        )
        allMemories.push(...meetingMemories)
        
        setStats(prev => ({
          ...prev,
          meetings: meetingMemories.length,
          success: prev.success + meetingMemories.length,
          total: prev.messages + prev.documents + meetingMemories.length
        }))
        setImportProgress(100)
      }

      setImportedMemories(allMemories)
      setCurrentStep('导入完成！')
      
      // 等待一下显示完成状态
      setTimeout(() => {
        onImportComplete(allMemories)
      }, 1500)

    } catch (error) {
      console.error('导入失败:', error)
      setCurrentStep('导入失败')
    } finally {
      setTimeout(() => {
        setIsImporting(false)
      }, 2000)
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* 标题 */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
          <Brain className="h-6 w-6 text-blue-600 dark:text-blue-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold">连接飞书数据</h2>
          <p className="text-muted-foreground">导入你的飞书对话、文档和会议记录</p>
        </div>
      </div>

      {/* 配置表单 */}
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">飞书应用配置</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <input
                type="text"
                placeholder="App ID"
                value={config.appId}
                onChange={(e) => setConfig({...config, appId: e.target.value})}
                className="w-full p-2 border rounded-md"
                disabled={isImporting}
              />
            </div>
            <div>
              <input
                type="password"
                placeholder="App Secret"
                value={config.appSecret}
                onChange={(e) => setConfig({...config, appSecret: e.target.value})}
                className="w-full p-2 border rounded-md"
                disabled={isImporting}
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            留空使用演示数据，实际使用时填写真实的App ID和Secret
          </p>
        </div>

        {/* 导入选项 */}
        <div>
          <label className="text-sm font-medium mb-2 block">导入内容</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-accent">
              <input
                type="checkbox"
                checked={config.importMessages}
                onChange={(e) => setConfig({...config, importMessages: e.target.checked})}
                className="rounded"
                disabled={isImporting}
              />
              <MessageSquare className="h-5 w-5 text-blue-600" />
              <div>
                <p className="font-medium">消息</p>
                <p className="text-xs text-muted-foreground">对话记录</p>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-accent">
              <input
                type="checkbox"
                checked={config.importDocuments}
                onChange={(e) => setConfig({...config, importDocuments: e.target.checked})}
                className="rounded"
                disabled={isImporting}
              />
              <FileText className="h-5 w-5 text-green-600" />
              <div>
                <p className="font-medium">文档</p>
                <p className="text-xs text-muted-foreground">笔记和文档</p>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-accent">
              <input
                type="checkbox"
                checked={config.importMeetings}
                onChange={(e) => setConfig({...config, importMeetings: e.target.checked})}
                className="rounded"
                disabled={isImporting}
              />
              <Calendar className="h-5 w-5 text-orange-600" />
              <div>
                <p className="font-medium">会议</p>
                <p className="text-xs text-muted-foreground">会议记录</p>
              </div>
            </label>
          </div>
        </div>

        {/* 数量限制 */}
        <div>
          <label className="text-sm font-medium mb-2 block">
            导入数量限制: {config.limit} 条
          </label>
          <input
            type="range"
            min="10"
            max="200"
            step="10"
            value={config.limit}
            onChange={(e) => setConfig({...config, limit: parseInt(e.target.value)})}
            className="w-full"
            disabled={isImporting}
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>少量</span>
            <span>适中</span>
            <span>大量</span>
          </div>
        </div>
      </div>

      {/* 导入进度 */}
      {isImporting && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span className="font-medium">{currentStep}</span>
            </div>
            <span className="text-sm">{importProgress}%</span>
          </div>
          
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${importProgress}%` }}
            />
          </div>

          {/* 统计信息 */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="p-3 bg-card border rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <MessageSquare className="h-4 w-4 text-blue-600" />
                <span className="text-sm">消息</span>
              </div>
              <p className="text-2xl font-bold">{stats.messages}</p>
            </div>
            
            <div className="p-3 bg-card border rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <FileText className="h-4 w-4 text-green-600" />
                <span className="text-sm">文档</span>
              </div>
              <p className="text-2xl font-bold">{stats.documents}</p>
            </div>
            
            <div className="p-3 bg-card border rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Users className="h-4 w-4 text-orange-600" />
                <span className="text-sm">会议</span>
              </div>
              <p className="text-2xl font-bold">{stats.meetings}</p>
            </div>
          </div>
        </div>
      )}

      {/* 导入结果 */}
      {!isImporting && importedMemories.length > 0 && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <div className="flex items-center gap-3">
            <Check className="h-5 w-5 text-green-600" />
            <div>
              <p className="font-medium">导入成功！</p>
              <p className="text-sm text-muted-foreground">
                成功导入 {importedMemories.length} 个记忆到你的Second Brain
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 操作按钮 */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t">
        <Button
          variant="outline"
          onClick={onCancel}
          disabled={isImporting}
        >
          取消
        </Button>
        
        <Button
          onClick={handleImport}
          disabled={isImporting}
          className="gap-2"
        >
          {isImporting ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              导入中...
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              开始导入
            </>
          )}
        </Button>
      </div>

      {/* 提示信息 */}
      <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
        <div className="flex items-start gap-2">
          <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium">提示</p>
            <p className="text-muted-foreground">
              演示模式下使用模拟数据。实际使用时需要：
              1. 创建飞书自建应用 2. 获取App ID和Secret 3. 配置相应权限 4. 启用API访问
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}