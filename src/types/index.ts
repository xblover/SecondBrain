export type MemoryType = 'conversation' | 'note' | 'document' | 'meeting' | 'idea' | 'task'

export interface Memory {
  id: string
  title: string
  content: string
  type: MemoryType
  date: Date
  tags: string[]
  source: string
  metadata?: {
    participants?: string[]
    location?: string
    duration?: number
    attachments?: number
    sentiment?: number
  }
}

export interface FilterOptions {
  type?: MemoryType
  dateRange?: {
    start: Date
    end: Date
  }
  tags?: string[]
  search?: string
}

export interface SearchResult {
  memory: Memory
  score: number
  matches: {
    field: string
    text: string
  }[]
}