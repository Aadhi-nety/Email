import React, { useState, useEffect } from 'react'
import { Email } from '@/entities/Email'
import EmailList from '@/components/email/EmailList'
import EmailView from '@/components/email/EmailView'
import { AlertOctagon, ShieldAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export default function SpamPage() {
  const [emails, setEmails] = useState<any[]>([])
  const [selectedEmail, setSelectedEmail] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadEmails() }, [])

  async function loadEmails() {
    setLoading(true)
    try {
      const spamEmails = await Email.filter({ folder: 'spam' }, '-received_date')
      setEmails(spamEmails)
    } catch (e) { console.error('Failed to load spam emails:', e) }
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
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center"><AlertOctagon className="w-4 h-4 text-red-600" /></div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Spam</h1>
              <p className="text-sm text-gray-500">{emails.length} emails in spam</p>
            </div>
          </div>
          <Alert variant="destructive" className="bg-red-50 border-red-200">
            <ShieldAlert className="h-4 w-4 text-red-600" />
            <AlertTitle className="text-red-800">Warning</AlertTitle>
            <AlertDescription className="text-red-700">Emails in this folder may be unsafe. Avoid clicking links or opening attachments.</AlertDescription>
          </Alert>
        </div>
        <EmailList emails={emails} loading={loading} selectedEmail={selectedEmail} onEmailSelect={handleEmailSelect} />
      </div>
      <div className={`${selectedEmail ? 'block' : 'hidden lg:block'} w-full lg:w-1/2`}>
        {selectedEmail ? (
          <EmailView email={selectedEmail} onUpdate={handleEmailUpdate} onBack={() => setSelectedEmail(null)} />
        ) : (
          <div className="h-full flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 rounded-full flex items-center justify-center"><AlertOctagon className="w-8 h-8 text-gray-400" /></div>
              <p className="text-gray-500">Select a spam email to view</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


