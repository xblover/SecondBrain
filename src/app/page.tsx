'use client'

import { useState, useMemo } from 'react'
import { MemoryCard } from '@/components/memory-card'
import { Filter, Grid3x3, List, Calendar, TrendingUp } from 'lucide-react'
import { memories } from '@/data/memories'
import { Memory, MemoryType } from '@/types'
import { format, subDays } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export default function Home() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedType, setSelectedType] = useState<MemoryType | 'all'>('all')
  const [selectedDateRange, setSelectedDateRange] = useState<string>('all')
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  // Filter memories
  const filteredMemories = useMemo(() => {
    let result = memories

    // Filter by type
    if (selectedType !== 'all') {
      result = result.filter(memory => memory.type === selectedType)
    }

    // Filter by date range
    if (selectedDateRange !== 'all') {
      const now = new Date()
      let startDate: Date
      
      switch (selectedDateRange) {
        case 'today':
          startDate = subDays(now, 1)
          break
        case 'week':
          startDate = subDays(now, 7)
          break
        case 'month':
          startDate = subDays(now, 30)
          break
        default:
          startDate = subDays(now, 365)
      }
      
      result = result.filter(memory => new Date(memory.date) >= startDate)
    }

    // Filter by tags
    if (selectedTags.length > 0) {
      result = result.filter(memory => 
        selectedTags.every(tag => memory.tags.includes(tag))
      )
    }

    return result
  }, [selectedType, selectedDateRange, selectedTags])

  // Statistics
  const stats = useMemo(() => {
    const totalMemories = memories.length
    const today = new Date()
    const lastWeek = subDays(today, 7)
    const recentMemories = memories.filter(m => new Date(m.date) >= lastWeek).length
    
    const byType = memories.reduce((acc, memory) => {
      acc[memory.type] = (acc[memory.type] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    
    const allTags = Array.from(new Set(memories.flatMap(m => m.tags)))
    const topTags = allTags.map(tag => ({
      tag,
      count: memories.filter(m => m.tags.includes(tag)).length
    })).sort((a, b) => b.count - a.count).slice(0, 5)

    return {
      totalMemories,
      recentMemories,
      byType,
      topTags
    }
  }, [])

  // Handle memory selection
  const handleMemorySelect = (memory: Memory) => {
    console.log('Selected memory:', memory)
    // In a real app, this would open a detail view or modal
  }

  // Toggle tag selection
  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Second Brain</h1>
          <p className="text-muted-foreground">
            Your personal knowledge hub with {stats.totalMemories} memories
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="icon"
            onClick={() => setViewMode('grid')}
          >
            <Grid3x3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="icon"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Memories</p>
              <p className="text-2xl font-bold">{stats.totalMemories}</p>
            </div>
            <div className="p-2 bg-primary/10 rounded-lg">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {stats.recentMemories} added in the last week
          </p>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Conversations</p>
              <p className="text-2xl font-bold">{stats.byType.conversation || 0}</p>
            </div>
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <span className="text-lg">💬</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Most active: Slack, Teams
          </p>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Notes</p>
              <p className="text-2xl font-bold">{stats.byType.note || 0}</p>
            </div>
            <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
              <span className="text-lg">📝</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Sources: Notion, Google Docs
          </p>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Recent Activity</p>
              <p className="text-2xl font-bold">{format(new Date(), 'MMM d')}</p>
            </div>
            <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <Calendar className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {filteredMemories.length} filtered items
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border bg-card p-4">
        <div className="flex items-center gap-4 mb-4">
          <Filter className="h-5 w-5 text-muted-foreground" />
          <h2 className="font-semibold">Filters</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Type Filter */}
          <div>
            <label className="text-sm font-medium mb-2 block">Type</label>
            <div className="flex flex-wrap gap-2">
              {['all', 'conversation', 'note', 'document', 'meeting', 'idea', 'task'].map((type) => (
                <Badge
                  key={type}
                  variant={selectedType === type ? 'default' : 'outline'}
                  className="cursor-pointer capitalize"
                  onClick={() => setSelectedType(type as MemoryType | 'all')}
                >
                  {type}
                </Badge>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div>
            <label className="text-sm font-medium mb-2 block">Date Range</label>
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'all', label: 'All Time' },
                { value: 'today', label: 'Today' },
                { value: 'week', label: 'This Week' },
                { value: 'month', label: 'This Month' },
                { value: 'year', label: 'This Year' },
              ].map((range) => (
                <Badge
                  key={range.value}
                  variant={selectedDateRange === range.value ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => setSelectedDateRange(range.value)}
                >
                  {range.label}
                </Badge>
              ))}
            </div>
          </div>

          {/* Popular Tags */}
          <div>
            <label className="text-sm font-medium mb-2 block">Popular Tags</label>
            <div className="flex flex-wrap gap-2">
              {stats.topTags.map(({ tag, count }) => (
                <Badge
                  key={tag}
                  variant={selectedTags.includes(tag) ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => toggleTag(tag)}
                >
                  {tag} ({count})
                </Badge>
              ))}
              {selectedTags.length > 0 && (
                <Badge
                  variant="destructive"
                  className="cursor-pointer"
                  onClick={() => setSelectedTags([])}
                >
                  Clear Tags
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Memories Grid/List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">
            Memories ({filteredMemories.length})
          </h2>
          <div className="text-sm text-muted-foreground">
            Sorted by: Most Recent
          </div>
        </div>

        {filteredMemories.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed rounded-xl">
            <div className="text-muted-foreground mb-2">No memories found</div>
            <p className="text-sm text-muted-foreground">
              Try adjusting your filters or search terms
            </p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMemories.map((memory) => (
              <MemoryCard
                key={memory.id}
                memory={memory}
                onSelect={handleMemorySelect}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredMemories.map((memory) => (
              <div
                key={memory.id}
                className="flex items-center gap-4 p-4 rounded-lg border hover:bg-accent cursor-pointer"
                onClick={() => handleMemorySelect(memory)}
              >
                <div className="text-2xl">
                  {memory.type === 'conversation' ? '💬' :
                   memory.type === 'note' ? '📝' :
                   memory.type === 'document' ? '📄' :
                   memory.type === 'meeting' ? '👥' :
                   memory.type === 'idea' ? '💡' : '✅'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold truncate">{memory.title}</h3>
                    <Badge variant="outline" className="text-xs">
                      {memory.source}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {memory.content.substring(0, 120)}...
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    {memory.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {memory.tags.length > 3 && (
                      <span className="text-xs text-muted-foreground">
                        +{memory.tags.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground whitespace-nowrap">
                  {format(new Date(memory.date), 'MMM d, yyyy')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}