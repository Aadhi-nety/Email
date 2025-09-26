import axios from 'axios'

const API_BASE_URL = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:3001'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers = config.headers || {}
    ;(config.headers as any)['Authorization'] = `Bearer ${token}`
  }
  return config
})

export type EmailCategory =
  | 'INTERESTED'
  | 'MEETING_BOOKED'
  | 'NOT_INTERESTED'
  | 'SPAM'
  | 'OUT_OF_OFFICE'
  | 'UNCATEGORIZED'

export interface EmailItem {
  id: string
  from: string
  to: string
  subject: string
  snippet?: string
  textBody?: string
  htmlBody?: string
  date: string
  isRead?: boolean
  folderId?: string | null
  category?: EmailCategory
}

export async function login(email: string, password: string) {
  const res = await api.post('/auth/login', { email, password })
  return res.data as { token: string }
}

export async function fetchEmails(params: {
  query?: string
  category?: string
  folder?: string
  from?: string
  to?: string
  limit?: number
  cursor?: string | null
}) {
  const res = await api.get('/emails', { params })
  return res.data as { items: EmailItem[]; nextCursor: string | null }
}

export async function fetchEmail(id: string) {
  const res = await api.get(`/emails/${id}`)
  return res.data as EmailItem
}

export async function updateEmail(id: string, data: { isRead?: boolean; folder?: string }) {
  const res = await api.put(`/emails/${id}`, data)
  return res.data as EmailItem
}

export async function listCategories() {
  const res = await api.get('/emails/categories')
  return res.data as EmailCategory[]
}

export async function sendEmailApi(payload: { from: string; to: string; subject: string; text?: string; html?: string }) {
  const res = await api.post('/emails', payload)
  return res.data as { messageId: string }
}

export async function suggestRepliesApi(query: string, topK: number = 3) {
  // Backend route assumed: POST /rag/suggest { query, topK }
  // If not available yet, this will 404; handle gracefully in UI
  const res = await api.post('/rag/suggest', { query, topK })
  return res.data as { suggestions: string } | string
}


