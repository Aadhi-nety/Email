import React from 'react'

export function Badge({ children, className = '', variant = 'secondary' as 'secondary' | 'outline' | 'default' }) {
  const variants: Record<string, string> = {
    default: 'bg-gray-900 text-white',
    secondary: 'bg-gray-100 text-gray-800',
    outline: 'border border-gray-300 text-gray-700'
  }
  return (
    <span className={`inline-flex items-center rounded px-2 py-0.5 text-xs ${variants[variant]} ${className}`}>{children}</span>
  )
}


