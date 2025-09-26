import React, { useState, useEffect } from 'react'
import { Email } from '@/entities/Email'
import EmailList from '@/components/email/EmailList'
import EmailView from '@/components/email/EmailView'
import { FileText } from 'lucide-react'

export default function DraftsPage() {
  const [emails, setEmails] = useState<any[]>([])
  const [selectedEmail, setSelectedEmail] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadEmails() }, [])

  async function loadEmails() {
    setLoading(true)
    try {
      const draftEmails = await Email.filter({ folder: 'drafts' }, '-received_date')
      setEmails(draftEmails)
    } catch (e) { console.error('Failed to load draft emails:', e) }
    setLoading(false)
  }

  function handleEmailSelect(email: any) { setSelectedEmail(email) }
  function handleEmailUpdate(updatedEmail: any) {
    setEmails(prev => prev.map(e => e.id === updatedEmail.id ? { ...e, ...updatedEmail } : e))
    setSelectedEmail(prev => prev ? { ...prev, ...updatedEmail } : null)
  }

  return (
    <div className="flex h-full">
      <div className="w-full lg:w-1/2 border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-100 bg-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center"><FileText className="w-4 h-4 text-yellow-600" /></div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Drafts</h1>
              <p className="text-sm text-gray-500">{emails.length} draft emails</p>
            </div>
          </div>
        </div>
        <EmailList emails={emails} loading={loading} selectedEmail={selectedEmail} onEmailSelect={handleEmailSelect} />
      </div>
      <div className={`${selectedEmail ? 'block' : 'hidden lg:block'} w-full lg:w-1/2`}>
        {selectedEmail ? (
          <EmailView email={selectedEmail} onUpdate={handleEmailUpdate} onBack={() => setSelectedEmail(null)} />
        ) : (
          <div className="h-full flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 rounded-full flex items-center justify-center"><FileText className="w-8 h-8 text-gray-400" /></div>
              <p className="text-gray-500">Select a draft to view or edit</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


