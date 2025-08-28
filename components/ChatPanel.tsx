'use client'

import { useState, useRef, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Send, Bot, User, Sparkles, FileText, Calendar } from 'lucide-react'
import { formatDateTime } from '@/lib/utils'

interface Message {
  id: string
  content: string
  kind: 'TEXT' | 'AI' | 'SYSTEM'
  user: {
    name: string | null
  }
  createdAt: string
}

interface ChatPanelProps {
  classId: string
  messages: Message[]
  onSendMessage: (content: string) => Promise<void>
  onAIAction: (action: 'summarize' | 'assess' | 'meeting') => Promise<void>
}

export function ChatPanel({ classId, messages, onSendMessage, onAIAction }: ChatPanelProps) {
  const [newMessage, setNewMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async () => {
    if (!newMessage.trim() || isLoading) return

    setIsLoading(true)
    try {
      await onSendMessage(newMessage)
      setNewMessage('')
    } catch (error) {
      console.error('Failed to send message:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAIAction = async (action: 'summarize' | 'assess' | 'meeting') => {
    setIsLoading(true)
    try {
      await onAIAction(action)
    } catch (error) {
      console.error('AI action failed:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-5 w-5" />
          AI Chat Assistant
        </CardTitle>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleAIAction('summarize')}
            disabled={isLoading}
          >
            <Sparkles className="h-4 w-4 mr-1" />
            Summarize
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleAIAction('assess')}
            disabled={isLoading}
          >
            <FileText className="h-4 w-4 mr-1" />
            Create Quiz
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleAIAction('meeting')}
            disabled={isLoading}
          >
            <Calendar className="h-4 w-4 mr-1" />
            Meeting Agenda
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.kind === 'AI' ? 'bg-muted/50 p-3 rounded-lg' : ''
              }`}
            >
              <div className="flex-shrink-0">
                {message.kind === 'AI' ? (
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                    <Bot className="h-4 w-4 text-primary-foreground" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                    <User className="h-4 w-4 text-secondary-foreground" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium">
                    {message.kind === 'AI' ? 'AI Assistant' : message.user.name || 'User'}
                  </span>
                  {message.kind === 'AI' && (
                    <Badge variant="secondary" className="text-xs">
                      AI
                    </Badge>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(message.createdAt)}
                  </span>
                </div>
                <div className="text-sm prose prose-sm max-w-none">
                  {message.content.split('\n').map((line, index) => (
                    <p key={index} className={index > 0 ? 'mt-2' : ''}>
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-3 bg-muted/50 p-3 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <Bot className="h-4 w-4 text-primary-foreground animate-pulse" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium mb-1">AI Assistant</div>
                <div className="text-sm text-muted-foreground">Thinking...</div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t p-4">
          <div className="flex gap-2">
            <Textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask the AI assistant anything about this class..."
              className="flex-1 min-h-[60px] resize-none"
              disabled={isLoading}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || isLoading}
              size="icon"
              className="self-end"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}