'use client'

import { useState } from 'react'
import { Calendar as CalendarIcon, ChevronDown } from 'lucide-react'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface DatePickerProps {
  className?: string
}

export function DatePicker({ className }: DatePickerProps) {
  const [date, setDate] = useState<Date>()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className={cn('relative', className)}>
      <Button
        variant="outline"
        className={cn(
          'w-full justify-start text-left font-normal',
          !date && 'text-muted-foreground'
        )}
        onClick={() => setIsOpen(!isOpen)}
      >
        <CalendarIcon className="mr-2 h-4 w-4" />
        {date ? format(date, 'PPP') : <span>Pick a date</span>}
        <ChevronDown className="ml-auto h-4 w-4" />
      </Button>
      
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-full p-3 bg-popover border rounded-lg shadow-lg z-50">
          <div className="space-y-2">
            <button
              onClick={() => {
                setDate(new Date())
                setIsOpen(false)
              }}
              className="w-full text-left p-2 hover:bg-accent rounded-md text-sm"
            >
              Today
            </button>
            <button
              onClick={() => {
                const yesterday = new Date()
                yesterday.setDate(yesterday.getDate() - 1)
                setDate(yesterday)
                setIsOpen(false)
              }}
              className="w-full text-left p-2 hover:bg-accent rounded-md text-sm"
            >
              Yesterday
            </button>
            <button
              onClick={() => {
                const lastWeek = new Date()
                lastWeek.setDate(lastWeek.getDate() - 7)
                setDate(lastWeek)
                setIsOpen(false)
              }}
              className="w-full text-left p-2 hover:bg-accent rounded-md text-sm"
            >
              Last Week
            </button>
            <button
              onClick={() => {
                const lastMonth = new Date()
                lastMonth.setMonth(lastMonth.getMonth() - 1)
                setDate(lastMonth)
                setIsOpen(false)
              }}
              className="w-full text-left p-2 hover:bg-accent rounded-md text-sm"
            >
              Last Month
            </button>
            <div className="pt-2 border-t">
              <p className="text-xs text-muted-foreground mb-2">Custom Range</p>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  className="flex-1 p-1.5 text-sm border rounded"
                  onChange={(e) => {
                    if (e.target.value) {
                      setDate(new Date(e.target.value))
                      setIsOpen(false)
                    }
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}