import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).format(date)
}

export function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diffInMs = now.getTime() - date.getTime()
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60))
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60))
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24))

  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`
  } else if (diffInHours < 24) {
    return `${diffInHours}h ago`
  } else if (diffInDays < 7) {
    return `${diffInDays}d ago`
  } else {
    return formatDate(date)
  }
}

export function getTypeColor(type: string): string {
  const colors: Record<string, string> = {
    conversation: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    note: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    document: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    meeting: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    idea: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    task: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  }
  return colors[type] || 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
}

export function getTypeIcon(type: string): string {
  const icons: Record<string, string> = {
    conversation: '💬',
    note: '📝',
    document: '📄',
    meeting: '👥',
    idea: '💡',
    task: '✅',
  }
  return icons[type] || '📌'
}