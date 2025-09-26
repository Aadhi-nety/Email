import React from 'react'

export function Alert({ children, variant = 'default', className = '' }: { children: React.ReactNode; variant?: 'default' | 'destructive'; className?: string }) {
  const styles = variant === 'destructive' ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-white'
  return <div className={`border rounded p-3 ${styles} ${className}`}>{children}</div>
}

export function AlertTitle({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`font-semibold ${className}`}>{children}</div>
}

export function AlertDescription({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`text-sm ${className}`}>{children}</div>
}


