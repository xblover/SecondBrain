import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { CommandMenu } from '@/components/command-menu'
import { Sidebar } from '@/components/sidebar'
import { Header } from '@/components/header'
import { AIChatMini } from '@/components/ai-chat-mini'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Second Brain - Your Personal Knowledge Hub',
  description: 'A system to review all your notes, conversations, and memories',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} antialiased`}>
        <div className="min-h-screen bg-background">
          <div className="flex h-screen">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
              <Header />
              <main className="flex-1 overflow-y-auto p-6">
                {children}
              </main>
            </div>
          </div>
          <CommandMenu />
          <AIChatMini />
        </div>
      </body>
    </html>
  )
}