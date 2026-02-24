import { Memory, MemoryType } from '@/types'

// 飞书API配置
export interface FeishuConfig {
  appId: string
  appSecret: string
  userId?: string
}

// 飞书消息类型
export interface FeishuMessage {
  message_id: string
  root_id?: string
  parent_id?: string
  create_time: string
  update_time: string
  chat_id: string
  chat_type: 'private' | 'group' | 'p2p'
  message_type: 'text' | 'image' | 'file' | 'audio' | 'media' | 'post' | 'location' | 'sticker' | 'interactive' | 'share_chat' | 'share_user'
  content: string
  mentions?: Array<{
    key: string
    id: {
      user_id: string
      open_id: string
      union_id: string
    }
    name: string
  }>
  sender: {
    sender_id: {
      union_id: string
      user_id: string
      open_id: string
    }
    sender_type: string
    tenant_key: string
  }
}

// 飞书文档
export interface FeishuDoc {
  document_id: string
  revision_id: number
  title: string
  content: string
  create_time: string
  edit_time: string
  owner_id: string
}

// 飞书会议
export interface FeishuMeeting {
  meeting_id: string
  topic: string
  start_time: string
  end_time: string
  host_user: {
    id: string
    name: string
  }
  participants: Array<{
    id: string
    name: string
  }>
  summary?: string
}

// 转换飞书消息为Memory
export function convertFeishuMessageToMemory(
  message: FeishuMessage,
  chatName?: string
): Memory {
  const content = JSON.parse(message.content)
  const text = content.text || ''
  
  // 从消息中提取标签
  const tags = extractTagsFromMessage(text)
  
  // 判断消息类型
  let type: MemoryType = 'conversation'
  if (text.includes('会议') || text.includes('meeting')) type = 'meeting'
  if (text.includes('TODO') || text.includes('任务')) type = 'task'
  if (text.includes('想法') || text.includes('idea')) type = 'idea'
  
  return {
    id: `feishu-msg-${message.message_id}`,
    title: chatName || `飞书对话 (${message.chat_type})`,
    content: text.substring(0, 500), // 限制长度
    type,
    date: new Date(message.create_time),
    tags: ['feishu', message.chat_type, ...tags],
    source: 'Feishu',
    metadata: {
      participants: message.mentions?.map(m => m.name) || [],
      sentiment: analyzeSentiment(text)
    }
  }
}

// 转换飞书文档为Memory
export function convertFeishuDocToMemory(doc: FeishuDoc): Memory {
  const tags = extractTagsFromContent(doc.content)
  
  return {
    id: `feishu-doc-${doc.document_id}`,
    title: doc.title || '未命名文档',
    content: doc.content.substring(0, 1000),
    type: 'document',
    date: new Date(doc.create_time),
    tags: ['feishu', '文档', ...tags],
    source: 'Feishu Docs',
    metadata: {
      attachments: 0
    }
  }
}

// 转换飞书会议为Memory
export function convertFeishuMeetingToMemory(meeting: FeishuMeeting): Memory {
  const duration = new Date(meeting.end_time).getTime() - new Date(meeting.start_time).getTime()
  const durationMinutes = Math.floor(duration / (1000 * 60))
  
  return {
    id: `feishu-meeting-${meeting.meeting_id}`,
    title: meeting.topic || '飞书会议',
    content: meeting.summary || `会议主持人: ${meeting.host_user.name}`,
    type: 'meeting',
    date: new Date(meeting.start_time),
    tags: ['feishu', '会议', '工作'],
    source: 'Feishu Calendar',
    metadata: {
      participants: meeting.participants.map(p => p.name),
      duration: durationMinutes,
      sentiment: 0.7 // 默认会议为中性偏积极
    }
  }
}

// 从文本中提取标签
function extractTagsFromMessage(text: string): string[] {
  const tags: string[] = []
  
  // 项目相关
  if (text.match(/项目|project/i)) tags.push('项目')
  if (text.match(/技术|tech|代码|code/i)) tags.push('技术')
  if (text.match(/需求|requirement|feature/i)) tags.push('需求')
  
  // 时间相关
  if (text.match(/今天|today|紧急|urgent/i)) tags.push('紧急')
  if (text.match(/下周|下周|计划|plan/i)) tags.push('计划')
  
  // 类型相关
  if (text.match(/bug|问题|issue/i)) tags.push('问题')
  if (text.match(/讨论|discuss|会议|meeting/i)) tags.push('讨论')
  if (text.match(/学习|study|资源|resource/i)) tags.push('学习')
  
  return tags
}

// 从文档内容中提取标签
function extractTagsFromContent(content: string): string[] {
  const tags: string[] = ['文档']
  
  if (content.match(/会议记录|meeting notes/i)) {
    tags.push('会议', '记录')
  }
  
  if (content.match(/技术文档|technical/i)) {
    tags.push('技术', '文档')
  }
  
  if (content.match(/需求|requirement/i)) {
    tags.push('需求', '产品')
  }
  
  if (content.match(/设计|design/i)) {
    tags.push('设计', 'UI/UX')
  }
  
  return tags
}

// 简单情感分析
function analyzeSentiment(text: string): number {
  const positiveWords = ['好', '优秀', '完成', '成功', '感谢', '同意', '支持', '完美', '棒', '👍']
  const negativeWords = ['问题', '错误', '失败', '不好', '不同意', '反对', 'bug', '❌', '⚠️']
  
  const textLower = text.toLowerCase()
  let score = 0.5 // 中性
  
  positiveWords.forEach(word => {
    if (textLower.includes(word)) score += 0.1
  })
  
  negativeWords.forEach(word => {
    if (textLower.includes(word)) score -= 0.1
  })
  
  return Math.max(0, Math.min(1, score)) // 保持在0-1之间
}

// 模拟API调用 - 实际使用时需要替换为真实API
export class FeishuClient {
  private config: FeishuConfig
  
  constructor(config: FeishuConfig) {
    this.config = config
  }
  
  // 获取最近的消息
  async getRecentMessages(limit: number = 50): Promise<FeishuMessage[]> {
    // 这里应该是真实的API调用
    // 返回模拟数据用于演示
    return Array.from({ length: limit }, (_, i) => ({
      message_id: `msg_${Date.now()}_${i}`,
      create_time: new Date(Date.now() - i * 3600000).toISOString(),
      update_time: new Date(Date.now() - i * 3600000).toISOString(),
      chat_id: `chat_${i % 3}`,
      chat_type: i % 3 === 0 ? 'private' : i % 3 === 1 ? 'group' : 'p2p',
      message_type: 'text',
      content: JSON.stringify({
        text: `模拟飞书消息 ${i + 1}: 这是第 ${i + 1} 条测试消息，包含一些关键词如项目、技术讨论等。`
      }),
      sender: {
        sender_id: {
          union_id: 'union_123',
          user_id: 'user_456',
          open_id: 'open_789'
        },
        sender_type: 'user',
        tenant_key: 'tenant_123'
      }
    }))
  }
  
  // 获取文档
  async getRecentDocuments(limit: number = 20): Promise<FeishuDoc[]> {
    return Array.from({ length: limit }, (_, i) => ({
      document_id: `doc_${Date.now()}_${i}`,
      revision_id: 1,
      title: `飞书文档 ${i + 1}`,
      content: `这是第 ${i + 1} 个飞书文档的内容，可能包含会议记录、技术文档或需求说明等。`,
      create_time: new Date(Date.now() - i * 86400000).toISOString(),
      edit_time: new Date(Date.now() - i * 43200000).toISOString(),
      owner_id: 'user_456'
    }))
  }
  
  // 获取会议
  async getRecentMeetings(limit: number = 10): Promise<FeishuMeeting[]> {
    return Array.from({ length: limit }, (_, i) => ({
      meeting_id: `meeting_${Date.now()}_${i}`,
      topic: `项目会议 ${i + 1}`,
      start_time: new Date(Date.now() - i * 172800000).toISOString(),
      end_time: new Date(Date.now() - i * 172800000 + 3600000).toISOString(),
      host_user: {
        id: 'user_456',
        name: '张伟'
      },
      participants: [
        { id: 'user_456', name: '张伟' },
        { id: 'user_789', name: '李娜' },
        { id: 'user_012', name: '王刚' }
      ],
      summary: `第 ${i + 1} 次项目会议，讨论了进度、问题和下一步计划。`
    }))
  }
}