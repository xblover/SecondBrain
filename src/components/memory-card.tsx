'use client'

import { Memory } from '@/types'
import { formatRelativeTime, getTypeColor, getTypeIcon } from '@/lib/utils'
import { MessageSquare, Users, Clock, Tag as TagIcon, ExternalLink } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface MemoryCardProps {
  memory: Memory
  onSelect?: (memory: Memory) => void
}

export function MemoryCard({ memory, onSelect }: MemoryCardProps) {
  const handleClick = () => {
    if (onSelect) {
      onSelect(memory)
    }
  }

  return (
    <div 
      className="group cursor-pointer p-4 rounded-xl border bg-card hover:border-primary/50 hover:shadow-md transition-all duration-200 animate-fade-in"
      onClick={handleClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{getTypeIcon(memory.type)}</span>
            <Badge variant="outline" className={getTypeColor(memory.type)}>
              {memory.type.charAt(0).toUpperCase() + memory.type.slice(1)}
            </Badge>
            <Badge variant="secondary" className="text-xs">
              {memory.source}
            </Badge>
          </div>
          <h3 className="font-semibold text-lg truncate group-hover:text-primary transition-colors">
            {memory.title}
          </h3>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>{formatRelativeTime(memory.date)}</span>
        </div>
      </div>

      {/* Content */}
      <p className="text-muted-foreground line-clamp-3 mb-4">
        {memory.content}
      </p>

      {/* Tags */}
      <div className="flex flex-wrap gap-1 mb-4">
        {memory.tags.map((tag) => (
          <Badge key={tag} variant="outline" className="text-xs">
            <TagIcon className="h-3 w-3 mr-1" />
            {tag}
          </Badge>
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t">
        <div className="flex items-center gap-4">
          {memory.metadata?.participants && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>{memory.metadata.participants.length} people</span>
            </div>
          )}
          {memory.metadata?.duration && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{memory.metadata.duration} min</span>
            </div>
          )}
          {memory.metadata?.sentiment !== undefined && (
            <div className="flex items-center gap-1">
              <div className="h-2 w-16 bg-muted rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full ${
                    memory.metadata.sentiment > 0.7 ? 'bg-green-500' : 
                    memory.metadata.sentiment > 0.4 ? 'bg-yellow-500' : 
                    'bg-red-500'
                  }`}
                  style={{ width: `${memory.metadata.sentiment * 100}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground">
                {Math.round(memory.metadata.sentiment * 100)}%
              </span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button className="p-1.5 hover:bg-accent rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
            <ExternalLink className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}