import { Memory } from '@/types'
import { subDays, subHours } from 'date-fns'

export const memories: Memory[] = [
  {
    id: '1',
    title: 'Project Planning Meeting',
    content: 'Discussed the new product roadmap with the team. Key decisions: prioritize mobile app development, allocate budget for user testing, schedule bi-weekly sync meetings.',
    type: 'meeting',
    date: subHours(new Date(), 2),
    tags: ['work', 'planning', 'team'],
    source: 'Calendar + Notes',
    metadata: {
      participants: ['Alice', 'Bob', 'Charlie'],
      duration: 60,
      sentiment: 0.8
    }
  },
  {
    id: '2',
    title: 'Learning Resources Collection',
    content: 'Curated list of AI/ML resources: 1. Fast.ai courses 2. Andrew Ng ML specialization 3. Hugging Face transformers course 4. Research papers on transformers',
    type: 'note',
    date: subDays(new Date(), 1),
    tags: ['learning', 'ai', 'resources'],
    source: 'Personal Notes'
  },
  {
    id: '3',
    title: 'Technical Architecture Discussion',
    content: 'Conversation about migrating to microservices architecture. Pros: better scalability, independent deployments. Cons: increased complexity, network latency.',
    type: 'conversation',
    date: subDays(new Date(), 3),
    tags: ['tech', 'architecture', 'discussion'],
    source: 'Slack',
    metadata: {
      participants: ['Dave', 'Eve'],
      sentiment: 0.6
    }
  },
  {
    id: '4',
    title: 'Product Feature Idea',
    content: 'New feature: AI-powered search that understands context and intent. Could use embeddings + semantic search. Need to validate with user research.',
    type: 'idea',
    date: subDays(new Date(), 5),
    tags: ['product', 'ai', 'innovation'],
    source: 'Notion'
  },
  {
    id: '5',
    title: 'Weekly Team Update',
    content: 'Team progress: frontend 80% complete, backend 60% complete. Blockers: API integration needs refinement. Next week: focus on testing and documentation.',
    type: 'document',
    date: subDays(new Date(), 7),
    tags: ['work', 'update', 'progress'],
    source: 'Google Docs',
    metadata: {
      attachments: 3
    }
  },
  {
    id: '6',
    title: 'Code Review Feedback',
    content: 'PR #123: Good work on the authentication flow. Suggestions: add more error handling, improve test coverage, refactor duplicate logic.',
    type: 'conversation',
    date: subDays(new Date(), 2),
    tags: ['code', 'review', 'feedback'],
    source: 'GitHub'
  },
  {
    id: '7',
    title: 'Book Summary - Atomic Habits',
    content: 'Key takeaways: 1. Small changes compound 2. Focus on systems not goals 3. Make habits obvious, attractive, easy, satisfying 4. Environment design is crucial',
    type: 'note',
    date: subDays(new Date(), 10),
    tags: ['books', 'productivity', 'learning'],
    source: 'Kindle Notes'
  },
  {
    id: '8',
    title: 'Client Meeting Notes',
    content: 'Client requirements: need real-time analytics dashboard, export functionality, mobile responsiveness. Timeline: 3 months. Budget: $50k.',
    type: 'meeting',
    date: subDays(new Date(), 4),
    tags: ['client', 'requirements', 'project'],
    source: 'Zoom + Notes',
    metadata: {
      participants: ['Client A', 'Sales Team'],
      duration: 90,
      sentiment: 0.7
    }
  },
  {
    id: '9',
    title: 'Personal Goals Q1',
    content: 'Health: exercise 4x weekly, sleep 7+ hours. Learning: complete ML course, read 12 books. Career: lead a project, mentor junior team members.',
    type: 'note',
    date: subDays(new Date(), 15),
    tags: ['goals', 'personal', 'planning'],
    source: 'Personal Journal'
  },
  {
    id: '10',
    title: 'Technical Debt Discussion',
    content: 'Identified areas needing refactoring: legacy authentication system, database query optimization, frontend component library consistency.',
    type: 'conversation',
    date: subDays(new Date(), 6),
    tags: ['tech-debt', 'refactoring', 'architecture'],
    source: 'Teams',
    metadata: {
      participants: ['Engineering Team'],
      sentiment: 0.4
    }
  },
  {
    id: '11',
    title: 'Conference Notes - AI Summit',
    content: 'Interesting talks: 1. Multi-modal AI applications 2. Ethical AI considerations 3. Open source AI tools 4. Future of prompt engineering',
    type: 'note',
    date: subDays(new Date(), 12),
    tags: ['conference', 'ai', 'trends'],
    source: 'Conference Notes'
  },
  {
    id: '12',
    title: 'Bug Investigation',
    content: 'Issue: users experiencing slow page loads. Root cause: unoptimized images + excessive API calls. Solution: implement lazy loading + caching.',
    type: 'task',
    date: subDays(new Date(), 1),
    tags: ['bug', 'performance', 'fix'],
    source: 'Jira'
  }
]

export const allTags = Array.from(new Set(memories.flatMap(m => m.tags))).sort()
export const memoryTypes = ['conversation', 'note', 'document', 'meeting', 'idea', 'task'] as const