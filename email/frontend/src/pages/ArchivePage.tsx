import React, { useState, useEffect } from 'react'
import { Email } from '@/entities/Email'
import EmailList from '@/components/email/EmailList'
import EmailView from '@/components/email/EmailView'
import { Archive } from 'lucide-react'

export default function ArchivePage() {
  const [emails, setEmails] = useState<any[]>([])
  const [selectedEmail, setSelectedEmail] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadEmails() }, [])

  async function loadEmails() {
    setLoading(true)
    try {
      const archivedEmails = await Email.filter({ folder: 'archive' }, '-received_date')
      setEmails(archivedEmails)
    } catch (e) { console.error('Failed to load archived emails:', e) }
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
            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center"><Archive className="w-4 h-4 text-gray-600" /></div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Archived Emails</h1>
              <p className="text-sm text-gray-500">{emails.length} archived emails</p>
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
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 rounded-full flex items-center justify-center"><Archive className="w-8 h-8 text-gray-400" /></div>
              <p className="text-gray-500">Select an archived email to view</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


