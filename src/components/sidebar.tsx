'use client'

import { useState } from 'react'
import { 
  Search, 
  Home, 
  MessageSquare, 
  FileText, 
  Users, 
  Lightbulb, 
  CheckSquare,
  Calendar,
  Tag,
  Settings,
  ChevronLeft,
  ChevronRight,
  Brain,
  Bot
} from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'

const navigation = [
  { name: 'Dashboard', icon: Home, count: 12, path: '/' },
  { name: 'AI助手', icon: Bot, count: null, path: '/chat' },
  { name: 'Conversations', icon: MessageSquare, count: 45, path: '/' },
  { name: 'Notes', icon: FileText, count: 89, path: '/' },
  { name: 'Meetings', icon: Users, count: 23, path: '/' },
  { name: 'Ideas', icon: Lightbulb, count: 17, path: '/' },
  { name: 'Tasks', icon: CheckSquare, count: 8, path: '/' },
  { name: 'Calendar', icon: Calendar, count: null, path: '/' },
  { name: 'Tags', icon: Tag, count: 32, path: '/' },
]

const recentSearches = [
  'project planning',
  'technical debt',
  'learning resources',
  'client requirements',
]

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [activeItem, setActiveItem] = useState('Dashboard')

  return (
    <div className={cn(
      "flex flex-col border-r bg-card transition-all duration-300",
      collapsed ? "w-20" : "w-64"
    )}>
      {/* Logo */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className={cn(
          "flex items-center gap-3",
          collapsed ? "justify-center" : ""
        )}>
          <div className="p-2 bg-primary/10 rounded-lg">
            <Brain className="h-5 w-5 text-primary" />
          </div>
          {!collapsed && (
            <div>
              <h1 className="font-semibold text-lg">Second Brain</h1>
              <p className="text-xs text-muted-foreground">Knowledge Hub</p>
            </div>
          )}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 hover:bg-accent rounded-md"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon
          const isActive = activeItem === item.name
          
          return (
          <Link
            key={item.name}
            href={item.path}
            className={cn(
              "flex items-center w-full p-3 rounded-lg transition-colors",
              "hover:bg-accent",
              isActive ? "bg-primary/10 text-primary" : "text-muted-foreground",
              collapsed ? "justify-center" : "justify-between"
            )}
            onClick={() => setActiveItem(item.name)}
          >
            <div className="flex items-center gap-3">
              <Icon className="h-5 w-5" />
              {!collapsed && <span className="font-medium">{item.name}</span>}
            </div>
            {!collapsed && item.count && (
              <span className={cn(
                "text-xs px-2 py-1 rounded-full",
                isActive ? "bg-primary text-primary-foreground" : "bg-muted"
              )}>
                {item.count}
              </span>
            )}
          </Link>
        )
        })}
      </nav>

      {/* Recent Searches */}
      {!collapsed && (
        <div className="p-4 border-t">
          <h3 className="font-medium text-sm mb-3">Recent Searches</h3>
          <div className="space-y-2">
            {recentSearches.map((search) => (
              <button
                key={search}
                className="flex items-center gap-2 w-full p-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
              >
                <Search className="h-3 w-3" />
                <span className="truncate">{search}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Settings */}
      <div className={cn(
        "p-4 border-t",
        collapsed ? "flex justify-center" : ""
      )}>
        <button className={cn(
          "flex items-center gap-3 p-3 rounded-lg w-full transition-colors",
          "hover:bg-accent text-muted-foreground hover:text-foreground",
          collapsed ? "justify-center" : ""
        )}>
          <Settings className="h-5 w-5" />
          {!collapsed && <span className="font-medium">Settings</span>}
        </button>
      </div>
    </div>
  )
}