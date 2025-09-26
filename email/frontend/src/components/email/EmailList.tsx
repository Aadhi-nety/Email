import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import { Star, Paperclip, Bot, ChevronRight, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

const categoryColors: Record<string, string> = {
  interested: 'bg-green-100 text-green-800 border-green-200',
  meeting_booked: 'bg-blue-100 text-blue-800 border-blue-200',
  not_interested: 'bg-red-100 text-red-800 border-red-200',
  spam: 'bg-gray-100 text-gray-800 border-gray-200',
  out_of_office: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  uncategorized: 'bg-purple-100 text-purple-800 border-purple-200'
}

export default function EmailList({ emails, loading, selectedEmail, onEmailSelect, onCategorize }: any) {
  if (loading) {
    return (
      <div className="flex-1 overflow-y-auto">
        {Array(10).fill(0).map((_, i) => (
          <div key={i} className="p-4 border-b border-gray-100">
            <div className="flex items-start gap-3">
              <Skeleton className="w-8 h-8 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (!emails || emails.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <Mail className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500">No emails found</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto bg-white">
      <AnimatePresence>
        {emails.map((email: any) => (
          <motion.div
            key={email.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`group border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-all duration-200 ${selectedEmail?.id === email.id ? 'bg-blue-50 border-blue-200' : ''} ${!email.is_read ? 'bg-gradient-to-r from-blue-50/30 to-transparent' : ''}`}
            onClick={() => onEmailSelect(email)}
          >
            <div className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xs font-medium">{(email.from_name?.[0] || email.from?.[0] || 'U').toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`font-medium text-sm ${!email.is_read ? 'text-gray-900' : 'text-gray-700'}`}>{email.from_name || email.from}</span>
                    {email.is_starred && (<Star className="w-3 h-3 text-yellow-400 fill-current" />)}
                    {(email.attachments?.length || 0) > 0 && (<Paperclip className="w-3 h-3 text-gray-400" />)}
                  </div>
                  <h3 className={`text-sm mb-1 ${!email.is_read ? 'font-semibold text-gray-900' : 'text-gray-800'}`}>{email.subject}</h3>
                  <p className="text-xs text-gray-500 line-clamp-2 mb-2">{email.body_text || email.snippet}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {email.category && email.category !== 'uncategorized' && (
                        <Badge variant="secondary" className={`text-xs ${categoryColors[email.category]}`}>{String(email.category).replace('_', ' ')}</Badge>
                      )}
                      {email.ai_suggested_reply && (
                        <Badge variant="outline" className="text-xs"><Bot className="w-3 h-3 mr-1" />AI Reply</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">{formatDistanceToNow(new Date(email.date || email.received_date), { addSuffix: true })}</span>
                      <ChevronRight className="w-3 h-3 text-gray-300 group-hover:text-gray-400" />
                    </div>
                  </div>
                </div>
              </div>
              {(!email.category || email.category === 'uncategorized') && onCategorize && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); onCategorize(email) }} className="text-xs">
                    <Bot className="w-3 h-3 mr-1" />Categorize with AI
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}


