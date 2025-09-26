import { fetchEmails, fetchEmail, updateEmail, sendEmailApi, EmailItem } from '@/api/client'

export type EmailRecord = EmailItem & {
  received_date?: string
  from_email?: string
  from_name?: string
  body_text?: string
  is_starred?: boolean
  ai_suggested_reply?: string
}

export const Email = {
  async list() {
    const res = await fetchEmails({ limit: 50 })
    return res.items as EmailRecord[]
  },

  async filter(params: { folder?: string }, _sort?: string) {
    const res = await fetchEmails({ folder: params.folder, limit: 50 })
    return res.items as EmailRecord[]
  },

  async get(id: string) {
    return (await fetchEmail(id)) as EmailRecord
  },

  async update(id: string, data: Partial<EmailRecord>) {
    const mapped: any = {}
    if (typeof (data as any).is_read === 'boolean') mapped.isRead = (data as any).is_read
    if ((data as any).folder) mapped.folder = (data as any).folder
    const res = await updateEmail(id, mapped)
    return res as EmailRecord
  },

  async create(payload: { from_email: string; to_emails: string[]; subject: string; body_text: string }) {
    const from = payload.from_email
    const to = payload.to_emails.join(', ')
    return await sendEmailApi({ from, to, subject: payload.subject, text: payload.body_text })
  }
}


