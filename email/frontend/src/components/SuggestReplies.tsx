import React, { useState } from 'react'
import { suggestRepliesApi } from '../api/client'

export default function SuggestReplies({ prompt }: { prompt: string }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [text, setText] = useState<string>('')

  async function handleClick() {
    setError(null)
    setLoading(true)
    try {
      const res: any = await suggestRepliesApi(prompt)
      if (typeof res === 'string') setText(res)
      else if (res?.suggestions) setText(res.suggestions)
      else setText('No suggestions returned')
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to fetch suggestions')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-2">
      <button onClick={handleClick} disabled={loading} className="h-9 px-3 rounded-md border hover:bg-gray-50 disabled:opacity-50">
        {loading ? 'Getting suggestions…' : 'Suggest Replies'}
      </button>
      {error && <div className="text-sm text-red-600">{error}</div>}
      {text && (
        <pre className="whitespace-pre-wrap text-sm p-3 border rounded bg-gray-50">{text}</pre>
      )}
    </div>
  )
}


