export function createPageUrl(name: string) {
  // Map friendly names to routes; adapt as needed
  const map: Record<string, string> = {
    Inbox: '/',
    Sent: '/sent',
    Drafts: '/drafts',
    Archive: '/archive',
    Spam: '/spam',
    Compose: '/compose',
    Settings: '/settings',
    Search: '/search'
  }
  return map[name] || '/'
}


