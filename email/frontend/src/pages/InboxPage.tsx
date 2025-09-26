import React, { useState, useEffect, useCallback } from 'react'
import { Email } from '@/entities/Email'
import { InvokeLLM } from '@/integrations/Core'
import EmailList from '@/components/email/EmailList'
import EmailView from '@/components/email/EmailView'
import EmailFilters from '@/components/email/EmailFilters'
import { Mail } from 'lucide-react'

export default function InboxPage() {
  const [emails, setEmails] = useState<any[]>([])
  const [selectedEmail, setSelectedEmail] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ category: 'all', read: 'all', starred: 'all' })

  const loadEmails = useCallback(async () => {
    setLoading(true)
    try {
      let allEmails = await Email.filter({ folder: 'inbox' }, '-received_date')
      if (filters.category !== 'all') allEmails = allEmails.filter((e:any) => e.category === filters.category)
      if (filters.read !== 'all') allEmails = allEmails.filter((e:any) => e.is_read === (filters.read === 'read'))
      if (filters.starred !== 'all') allEmails = allEmails.filter((e:any) => e.is_starred === (filters.starred === 'starred'))
      setEmails(allEmails)
    } catch (e) {
      console.error('Failed to load emails:', e)
    }
    setLoading(false)
  }, [filters])

  useEffect(() => { loadEmails() }, [loadEmails])

  async function categorizeEmail(email: any) {
    try {
      const result = await InvokeLLM({
        prompt: `Analyze this email and categorize it into one of these categories: interested, meeting_booked, not_interested, spam, out_of_office, uncategorized.\n\nEmail details:\nFrom: ${email.from_email}\nSubject: ${email.subject}\nBody: ${email.body_text}\n\nConsider the sender's tone, content, and intent. Return only the category name and a confidence score between 0 and 1.`,
        response_json_schema: { type: 'object' }
      })
      await Email.update(email.id, { category: result.category, confidence_score: result.confidence } as any)
      loadEmails()
    } catch (e) { console.error('Failed to categorize email:', e) }
  }

  async function generateReply(email: any) {
    try {
      const result = await InvokeLLM({
        prompt: `Generate a professional reply to this email. Consider the context and provide an appropriate response.\n\nOriginal Email:\nFrom: ${email.from_email}\nSubject: ${email.subject}\nBody: ${email.body_text}\n\nContext: You are a professional responding to business inquiries. Be courteous, helpful, and professional. If this is a job inquiry, mention availability for interviews. If it's a business inquiry, provide relevant information.`,
        response_json_schema: { type: 'object' }
      })
      await Email.update(email.id, { ai_suggested_reply: result.reply } as any)
      loadEmails()
      return result
    } catch (e) { console.error('Failed to generate reply:', e) }
  }

  async function handleEmailSelect(email: any) {
    setSelectedEmail(email)
    if (!email.is_read) { await Email.update(email.id, { is_read: true } as any); loadEmails() }
  }

  function handleEmailUpdate(updatedEmail: any) {
    setEmails(prev => prev.map(e => e.id === updatedEmail.id ? { ...e, ...updatedEmail } : e))
    setSelectedEmail(prev => prev ? { ...prev, ...updatedEmail } : null)
  }

  return (
    <div className="flex h-full">
      <div className="w-full lg:w-1/2 border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-100 bg-white">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">Inbox</h1>
            <div className="text-sm text-gray-500">{emails.length} emails</div>
          </div>
          <EmailFilters filters={filters} onChange={setFilters} />
        </div>
        <EmailList emails={emails} loading={loading} selectedEmail={selectedEmail} onEmailSelect={handleEmailSelect} onCategorize={categorizeEmail} />
      </div>
      <div className={`${selectedEmail ? 'block' : 'hidden lg:block'} w-full lg:w-1/2`}>
        {selectedEmail ? (
          <EmailView email={selectedEmail} onUpdate={handleEmailUpdate} onGenerateReply={generateReply} onBack={() => setSelectedEmail(null)} />
        ) : (
          <div className="h-full flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 rounded-full flex items-center justify-center"><Mail className="w-8 h-8 text-gray-400" /></div>
              <p className="text-gray-500">Select an email to read</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


