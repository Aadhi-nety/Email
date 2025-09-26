// Placeholder entity to satisfy pages; adapt to your backend when available
export interface EmailAccountRecord {
  id: string
  email: string
  display_name: string
  provider: 'gmail' | 'outlook' | 'yahoo' | 'imap'
  color: string
  is_active: boolean
}

const demoAccounts: EmailAccountRecord[] = [
  { id: 'acc1', email: 'me@example.com', display_name: 'Me', provider: 'gmail', color: '#3B82F6', is_active: true },
]

export const EmailAccount = {
  async list() { return demoAccounts },
  async create(_data: Partial<EmailAccountRecord>) { return },
  async update(_id: string, _data: Partial<EmailAccountRecord>) { return },
  async delete(_id: string) { return }
}


