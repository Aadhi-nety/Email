import React, { useEffect, useMemo, useState } from 'react'
import { fetchEmails, fetchEmail, listCategories, EmailItem, EmailCategory } from './api/client'
import ComposeModal from './components/ComposeModal'
import SuggestReplies from './components/SuggestReplies'
import { Link, Route, Routes } from 'react-router-dom'
import InboxPage from './pages/InboxPage'
import SentPage from './pages/SentPage'
import DraftsPage from './pages/DraftsPage'
import ArchivePage from './pages/ArchivePage'
import SpamPage from './pages/SpamPage'
import ComposePage from './pages/ComposePage'

export default function App() {
  const [items, setItems] = useState<EmailItem[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [active, setActive] = useState<EmailItem | null>(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string>('')
  const [categories, setCategories] = useState<EmailCategory[]>([])
  const [folder, setFolder] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [composeOpen, setComposeOpen] = useState(false)

  useEffect(() => {
    listCategories().then(setCategories).catch(()=>{})
  }, [])

  async function loadList() {
    setLoading(true)
    try {
      const res = await fetchEmails({ query: query || undefined, category: category || undefined, folder: folder || undefined, limit: 30 })
      setItems(res.items)
      if (!activeId && res.items.length) setActiveId(res.items[0].id)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadList() // eslint-disable-next-line
  }, [query, category, folder])

  useEffect(() => {
    if (!activeId) { setActive(null); return }
    fetchEmail(activeId).then(setActive).catch(()=>{})
  }, [activeId])

  return (
    <div className="h-screen flex bg-gray-50 text-gray-900 transition-base">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-white flex flex-col">
        <div className="p-4 border-b bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-sm">
          <div className="text-xl font-semibold">Onebox</div>
          <div className="text-xs/relaxed opacity-90">Email Aggregator</div>
        </div>
        <nav className="p-2 space-y-1 overflow-auto">
          <Link to='/' className="block px-3 py-2 rounded-md hover:bg-gray-100">Inbox</Link>
          <Link to='/sent' className="block px-3 py-2 rounded-md hover:bg-gray-100">Sent</Link>
          <Link to='/drafts' className="block px-3 py-2 rounded-md hover:bg-gray-100">Drafts</Link>
          <Link to='/spam' className="block px-3 py-2 rounded-md hover:bg-gray-100">Spam</Link>
          <Link to='/archive' className="block px-3 py-2 rounded-md hover:bg-gray-100">Archive</Link>
          <Link to='/compose' className="block px-3 py-2 rounded-md hover:bg-gray-100">Compose</Link>
        </nav>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col">
        {/* Topbar */}
        <header className="h-14 border-b bg-white/70 backdrop-blur flex items-center px-4 gap-3 sticky top-0 z-10">
          <input
            value={query}
            onChange={e=>setQuery(e.target.value)}
            className="flex-1 h-9 rounded-md border px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
            placeholder="Search emails (subject, content)..."
          />
          <select value={category} onChange={e=>setCategory(e.target.value)} className="h-9 rounded-md border px-2 shadow-sm">
            <option value=''>All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={folder} onChange={e=>setFolder(e.target.value)} className="h-9 rounded-md border px-2 shadow-sm">
            <option value=''>All Folders</option>
            <option value='inbox'>Inbox</option>
            <option value='sent'>Sent</option>
            <option value='spam'>Spam</option>
            <option value='drafts'>Drafts</option>
            <option value='archive'>Archive</option>
          </select>
        </header>

        {/* Split Pane */}
        <section className="flex-1 min-h-0">
          <Routes>
            <Route path='/' element={<InboxPage />} />
            <Route path='/sent' element={<SentPage />} />
            <Route path='/drafts' element={<DraftsPage />} />
            <Route path='/archive' element={<ArchivePage />} />
            <Route path='/spam' element={<SpamPage />} />
            <Route path='/compose' element={<ComposePage />} />
          </Routes>
        </section>
      </main>
    </div>
  )
}
