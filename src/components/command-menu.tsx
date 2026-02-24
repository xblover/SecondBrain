'use client'

import { useState, useEffect } from 'react'
import { Search, MessageSquare, FileText, Users, Lightbulb, CheckSquare, Calendar, Tag, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { memories } from '@/data/memories'

export function CommandMenu() {
  const [open, setOpen] = useState(false)

  // Toggle the menu on ⌘K
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }

    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  const [searchQuery, setSearchQuery] = useState('')

  return (
    <>
      {/* Simple Search Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20">
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="relative w-full max-w-2xl animate-slide-down">
            <div className="overflow-hidden rounded-lg border bg-popover shadow-2xl">
              {/* Search Input */}
              <div className="flex items-center border-b px-3">
                <Search className="mr-2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search across all memories, conversations, and notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex h-12 w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
                  autoFocus
                />
                <kbd className="ml-auto inline-flex h-5 items-center gap-1 rounded border px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                  <span className="text-xs">ESC</span>
                </kbd>
              </div>

              {/* Results */}
              <div className="max-h-[400px] overflow-y-auto p-2">
                {searchQuery === '' ? (
                  <>
                    {/* Quick Actions */}
                    <div className="mb-4">
                      <h3 className="text-xs font-medium text-muted-foreground px-3 mb-2">Quick Actions</h3>
                      <div className="space-y-1">
                        <button
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent cursor-pointer w-full"
                        >
                          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
                            <MessageSquare className="h-4 w-4 text-primary" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">New Conversation</p>
                            <p className="text-xs text-muted-foreground">Start a new discussion</p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        </button>
                        
                        <button
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent cursor-pointer w-full"
                        >
                          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-green-100 dark:bg-green-900">
                            <FileText className="h-4 w-4 text-green-600 dark:text-green-400" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">New Note</p>
                            <p className="text-xs text-muted-foreground">Create a quick note</p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        </button>
                      </div>
                    </div>

                    {/* Recent Memories */}
                    <div className="mb-4">
                      <h3 className="text-xs font-medium text-muted-foreground px-3 mb-2">Recent Memories</h3>
                      <div className="space-y-1">
                        {memories.slice(0, 5).map((memory) => (
                          <button
                            key={memory.id}
                            onClick={() => {
                              console.log('Selected memory:', memory)
                              setOpen(false)
                            }}
                            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent cursor-pointer w-full"
                          >
                            <div className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-md",
                              {
                                'bg-blue-100 dark:bg-blue-900': memory.type === 'conversation',
                                'bg-green-100 dark:bg-green-900': memory.type === 'note',
                                'bg-purple-100 dark:bg-purple-900': memory.type === 'document',
                                'bg-orange-100 dark:bg-orange-900': memory.type === 'meeting',
                                'bg-yellow-100 dark:bg-yellow-900': memory.type === 'idea',
                                'bg-red-100 dark:bg-red-900': memory.type === 'task',
                              }
                            )}>
                              <span className="text-sm">
                                {memory.type === 'conversation' ? '💬' :
                                 memory.type === 'note' ? '📝' :
                                 memory.type === 'document' ? '📄' :
                                 memory.type === 'meeting' ? '👥' :
                                 memory.type === 'idea' ? '💡' : '✅'}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{memory.title}</p>
                              <p className="text-xs text-muted-foreground truncate">
                                {memory.content.substring(0, 60)}...
                              </p>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {new Date(memory.date).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric'
                              })}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Search By Type */}
                    <div>
                      <h3 className="text-xs font-medium text-muted-foreground px-3 mb-2">Search By Type</h3>
                      <div className="grid grid-cols-3 gap-2 p-2">
                        {[
                          { icon: MessageSquare, label: 'Conversations', color: 'text-blue-600', count: 45 },
                          { icon: FileText, label: 'Notes', color: 'text-green-600', count: 89 },
                          { icon: Users, label: 'Meetings', color: 'text-orange-600', count: 23 },
                          { icon: Lightbulb, label: 'Ideas', color: 'text-yellow-600', count: 17 },
                          { icon: CheckSquare, label: 'Tasks', color: 'text-red-600', count: 8 },
                          { icon: Calendar, label: 'Calendar', color: 'text-purple-600', count: null },
                        ].map((item) => (
                          <button
                            key={item.label}
                            onClick={() => setOpen(false)}
                            className="flex flex-col items-center justify-center rounded-lg border p-3 hover:bg-accent cursor-pointer"
                          >
                            <item.icon className={cn("h-5 w-5 mb-2", item.color)} />
                            <span className="text-xs font-medium">{item.label}</span>
                            {item.count !== null && (
                              <span className="text-xs text-muted-foreground mt-1">{item.count}</span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="py-6 text-center text-sm text-muted-foreground">
                    Search results for: "{searchQuery}"
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between border-t px-3 py-2">
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <span className="rounded border px-1">↑↓</span>
                    <span>Navigate</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="rounded border px-1">↵</span>
                    <span>Select</span>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Press <kbd className="rounded border px-1">ESC</kbd> to close
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}