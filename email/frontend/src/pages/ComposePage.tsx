import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { createPageUrl } from '@/utils'
import { ArrowLeft, Send, Paperclip, Bot, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Email } from '@/entities/Email'
import { EmailAccount } from '@/entities/EmailAccount'
import { InvokeLLM } from '@/integrations/Core'

export default function ComposePage() {
  const navigate = useNavigate()
  const [accounts, setAccounts] = useState<any[]>([])
  const [formData, setFormData] = useState({ from_account: '', to: '', cc: '', bcc: '', subject: '', body: '' })
  const [generating, setGenerating] = useState(false)
  const [aiSuggestion, setAiSuggestion] = useState('')

  useEffect(() => { loadAccounts() }, [])
  async function loadAccounts() {
    const list = await EmailAccount.list(); setAccounts(list)
    if (list.length) setFormData(prev => ({ ...prev, from_account: list[0].id }))
  }

  function handleInputChange(field: string, value: string) { setFormData(prev => ({ ...prev, [field]: value })) }

  async function generateWithAI() {
    if (!formData.subject && !formData.to) return
    setGenerating(true)
    try {
      const result = await InvokeLLM({ prompt: `Generate a professional email based on this information:\nRecipient: ${formData.to}\nSubject: ${formData.subject || 'Professional inquiry'}\nCurrent body: ${formData.body}\n\nPlease write a complete, professional email body.` })
      setAiSuggestion(result.body)
      if (!formData.subject && result.subject) setFormData(prev => ({ ...prev, subject: result.subject }))
    } catch (e) { console.error('Failed to generate AI suggestion:', e) }
    setGenerating(false)
  }

  async function handleSend() {
    try {
      const account = accounts.find(acc => acc.id === formData.from_account)
      await Email.create({ account_id: formData.from_account, from_email: account.email, from_name: account.display_name, to_emails: formData.to.split(',').map((s:string)=>s.trim()), cc_emails: formData.cc ? formData.cc.split(',').map((s:string)=>s.trim()) : [], subject: formData.subject, body_text: formData.body, folder: 'sent', received_date: new Date().toISOString(), is_read: true } as any)
      navigate(createPageUrl('Sent'))
    } catch (e) { console.error('Failed to send email:', e) }
  }

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(createPageUrl('Inbox'))}><ArrowLeft className="w-4 h-4" /></Button>
          <h1 className="text-2xl font-bold text-gray-900">Compose Email</h1>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <label className="text-sm font-medium text-right">To:</label>
            <div className="col-span-3"><Input placeholder="recipient@example.com" value={formData.to} onChange={e=>handleInputChange('to', e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <label className="text-sm font-medium text-right">Subject:</label>
            <div className="col-span-3"><Input placeholder="Email subject" value={formData.subject} onChange={e=>handleInputChange('subject', e.target.value)} /></div>
          </div>
          {aiSuggestion && (
            <Card className="border-blue-200 bg-blue-50"><CardContent className="p-4"><div className="flex items-center justify-between mb-3"><div className="flex items-center gap-2"><Bot className="w-4 h-4 text-blue-600" /><span className="text-sm font-medium text-blue-800">AI Suggested Content</span></div><Button variant="ghost" size="icon" onClick={()=>setAiSuggestion('')}><X className="w-4 h-4" /></Button></div><div className="text-sm text-gray-700 mb-3 p-3 bg-white rounded border">{aiSuggestion}</div><Button size="sm" onClick={()=>{ handleInputChange('body', aiSuggestion); setAiSuggestion('') }}>Use This Content</Button></CardContent></Card>
          )}
          <div className="grid grid-cols-4 items-start gap-4">
            <label className="text-sm font-medium text-right pt-2">Message:</label>
            <div className="col-span-3">
              <div className="space-y-2">
                <div className="flex justify-end"><Button variant="outline" size="sm" onClick={generateWithAI} disabled={generating}><Bot className="w-4 h-4 mr-2" />{generating ? 'Generating...' : 'Generate with AI'}</Button></div>
                <Textarea placeholder="Type your message here..." value={formData.body} onChange={e=>handleInputChange('body', e.target.value)} rows={12} className="resize-none" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-gray-100 p-6 bg-gray-50">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2"><Button variant="outline" size="sm"><Paperclip className="w-4 h-4 mr-2" />Attach Files</Button></div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={()=>navigate(createPageUrl('Inbox'))}>Save Draft</Button>
            <Button onClick={handleSend} disabled={!formData.to || !formData.subject || !formData.body} className="bg-blue-600 hover:bg-blue-700"><Send className="w-4 h-4 mr-2" />Send Email</Button>
          </div>
        </div>
      </div>
    </div>
  )
}


