'use client'

import { useState } from 'react'
import { Search, Bell, User, Filter, Calendar, Tag as TagIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/date-picker'
import { Badge } from '@/components/ui/badge'

export function Header() {
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center justify-between p-4">
        {/* Left side - Search */}
        <div className="flex-1 max-w-2xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search across all memories, conversations, and notes... (⌘K)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-muted/50 rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 text-xs border rounded-md bg-background">⌘</kbd>
              <kbd className="px-1.5 py-0.5 text-xs border rounded-md bg-background">K</kbd>
            </div>
          </div>
        </div>

        {/* Right side - Actions */}
        <div className="flex items-center gap-2 ml-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="gap-2"
          >
            <Filter className="h-4 w-4" />
            Filters
          </Button>

          <Button variant="outline" size="icon">
            <Calendar className="h-4 w-4" />
          </Button>

          <Button variant="outline" size="icon">
            <TagIcon className="h-4 w-4" />
          </Button>

          <Button variant="outline" size="icon" className="relative">
            <Bell className="h-4 w-4" />
            <span className="absolute -top-1 -right-1 h-2 w-2 bg-red-500 rounded-full" />
          </Button>

          <div className="h-8 w-px bg-border" />

          <Button variant="outline" size="icon">
            <User className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="border-t px-4 py-3 bg-muted/30 animate-slide-down">
          <div className="flex items-center gap-4">
            <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-3">
              {/* Date Range */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  Date Range
                </label>
                <DatePicker />
              </div>

              {/* Type Filter */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  Type
                </label>
                <div className="flex flex-wrap gap-1">
                  {['All', 'Conversation', 'Note', 'Meeting', 'Idea', 'Task'].map((type) => (
                    <Badge
                      key={type}
                      variant={type === 'All' ? 'default' : 'outline'}
                      className="cursor-pointer hover:bg-primary/20"
                    >
                      {type}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  Tags
                </label>
                <div className="flex flex-wrap gap-1">
                  {['work', 'learning', 'tech', 'personal'].map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="cursor-pointer hover:bg-secondary/80"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Source */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  Source
                </label>
                <div className="flex flex-wrap gap-1">
                  {['All', 'Slack', 'Notion', 'Calendar', 'GitHub'].map((source) => (
                    <Badge
                      key={source}
                      variant={source === 'All' ? 'default' : 'outline'}
                      className="cursor-pointer hover:bg-primary/20"
                    >
                      {source}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                Clear
              </Button>
              <Button size="sm">
                Apply Filters
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}