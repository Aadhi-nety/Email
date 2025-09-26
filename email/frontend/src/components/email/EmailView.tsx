import React, { useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { ArrowLeft, Star, Archive, Trash2, Reply, Forward, Paperclip, Bot, Send, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Email } from '@/entities/Email'

const categoryColors: Record<string, string> = {
  interested: 'bg-green-100 text-green-800 border-green-200',
  meeting_booked: 'bg-blue-100 text-blue-800 border-blue-200',
  not_interested: 'bg-red-100 text-red-800 border-red-200',
  spam: 'bg-gray-100 text-gray-800 border-gray-200',
  out_of_office: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  uncategorized: 'bg-purple-100 text-purple-800 border-purple-200'
}

export default function EmailView({ email, onUpdate, onGenerateReply, onBack }: any) {
  const [showReplyBox, setShowReplyBox] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [generating, setGenerating] = useState(false)

  async function handleStar() {
    const updated = await Email.update(email.id, { is_starred: !email.is_starred } as any)
    onUpdate(updated)
  }

  async function handleArchive() {
    const updated = await Email.update(email.id, { folder: 'archive' } as any)
    onUpdate(updated)
    onBack()
  }

  async function handleGenerateReply() {
    setGenerating(true)
    try {
      const result = await onGenerateReply?.(email)
      if (result) {
        setReplyText(result.reply)
        setShowReplyBox(true)
      }
    } finally {
      setGenerating(false)
    }
  }

  function handleSendReply() {
    // Placeholder: wire to send API if needed
    console.log('Sending reply:', replyText)
    setShowReplyBox(false)
    setReplyText('')
  }

  const fromName = (email.from_name || email.from || '') as string
  const when = formatDistanceToNow(new Date(email.received_date || email.date), { addSuffix: true })

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-4 mb-4">
          <Button variant="ghost" size="icon" onClick={onBack} className="lg:hidden">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-xl font-semibold text-gray-900 mb-1">{email.subject}</h1>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">From: {fromName}</span>
              <span className="text-xs text-gray-400">•</span>
              <span className="text-xs text-gray-400">{when}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handleStar} className={email.is_starred ? 'text-yellow-500' : ''}>
              <Star className={`w-4 h-4 ${email.is_starred ? 'fill-current' : ''}`} />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleArchive}>
              <Archive className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon">
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {email.category && email.category !== 'uncategorized' && (
            <Badge variant="secondary" className={categoryColors[email.category] || ''}>
              {String(email.category).replace('_', ' ')}
            </Badge>
          )}
          {email.confidence_score && (
            <Badge variant="outline" className="text-xs">{Math.round((email.confidence_score as number) * 100)}% confidence</Badge>
          )}
          {(email.attachments?.length || 0) > 0 && (
            <Badge variant="outline" className="text-xs"><Paperclip className="w-3 h-3 mr-1" />{email.attachments.length} attachments</Badge>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="prose prose-sm max-w-none">
          <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
            {email.body_html || email.htmlBody ? (
              <div dangerouslySetInnerHTML={{ __html: email.body_html || email.htmlBody }} />
            ) : (
              email.body_text || email.textBody || email.snippet
            )}
          </div>
        </div>
        {email.ai_suggested_reply && (
          <Card className="mt-6 border-blue-200 bg-blue-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3"><Bot className="w-4 h-4 text-blue-600" /><span className="text-sm font-medium text-blue-800">AI Suggested Reply</span></div>
              <div className="text-sm text-gray-700 mb-3 p-3 bg-white rounded border">{email.ai_suggested_reply}</div>
              <Button size="sm" onClick={() => { setReplyText(email.ai_suggested_reply); setShowReplyBox(true) }}>Use This Reply</Button>
            </CardContent>
          </Card>
        )}
      </div>

      {showReplyBox && (
        <div className="border-t border-gray-200 p-6 bg-gray-50">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-gray-900">Reply</h3>
            <Button variant="ghost" size="icon" onClick={() => setShowReplyBox(false)}><X className="w-4 h-4" /></Button>
          </div>
          <Textarea placeholder="Type your reply..." value={replyText} onChange={e=>setReplyText(e.target.value)} className="mb-3" rows={4} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowReplyBox(false)}>Cancel</Button>
            <Button onClick={handleSendReply} disabled={!replyText.trim()}><Send className="w-4 h-4 mr-2" />Send Reply</Button>
          </div>
        </div>
      )}

      <div className="border-t border-gray-100 p-4 bg-white">
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" onClick={() => setShowReplyBox(true)} className="flex-1 sm:flex-none"><Reply className="w-4 h-4 mr-2" />Reply</Button>
          <Button variant="outline" onClick={handleGenerateReply} disabled={generating} className="flex-1 sm:flex-none"><Bot className="w-4 h-4 mr-2" />{generating ? 'Generating...' : 'AI Reply'}</Button>
          <Button variant="outline"><Forward className="w-4 h-4 mr-2" />Forward</Button>
        </div>
      </div>
    </div>
  )
}


