import React, { useState } from 'react'
import { sendEmailApi } from '../api/client'

export default function ComposeModal({ open, onClose, defaultFrom }: { open: boolean; onClose: () => void; defaultFrom?: string }) {
  const [to, setTo] = useState('')
  const [subject, setSubject] = useState('')
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState<string | null>(null)

  if (!open) return null

  async function handleSend() {
    setError(null)
    setSent(null)
    setLoading(true)
    try {
      const res = await sendEmailApi({ from: defaultFrom || 'me@example.com', to, subject, text })
      setSent(res.messageId)
      setTo(''); setSubject(''); setText('')
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to send')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/30 grid place-items-center z-50">
      <div className="w-full max-w-2xl bg-white rounded-lg shadow border">
        <div className="p-4 border-b flex items-center justify-between">
          <div className="font-semibold">Compose</div>
          <button onClick={onClose} className="h-8 px-2 rounded border hover:bg-gray-50">Close</button>
        </div>
        <div className="p-4 space-y-3">
          {error && <div className="text-sm text-red-600">{error}</div>}
          {sent && <div className="text-sm text-emerald-600">Sent! Message ID: {sent}</div>}
          <div>
            <label className="text-sm">To</label>
            <input className="w-full h-10 border rounded px-3" value={to} onChange={e=>setTo(e.target.value)} placeholder="recipient@example.com" />
          </div>
          <div>
            <label className="text-sm">Subject</label>
            <input className="w-full h-10 border rounded px-3" value={subject} onChange={e=>setSubject(e.target.value)} />
          </div>
          <div>
            <label className="text-sm">Message</label>
            <textarea className="w-full min-h-[160px] border rounded p-3" value={text} onChange={e=>setText(e.target.value)} />
          </div>
        </div>
        <div className="p-4 border-t flex justify-end gap-2">
          <button onClick={onClose} className="h-9 px-3 rounded border hover:bg-gray-50">Cancel</button>
          <button disabled={loading} onClick={handleSend} className="h-9 px-3 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">{loading ? 'Sending...' : 'Send'}</button>
        </div>
      </div>
    </div>
  )
}
