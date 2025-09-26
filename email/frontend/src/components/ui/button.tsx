import React from 'react'

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'default' | 'outline' | 'ghost' | 'secondary'
  size?: 'sm' | 'md' | 'icon'
}

export function Button({ variant = 'default', size = 'md', className = '', ...props }: ButtonProps) {
  const base = 'inline-flex items-center justify-center rounded-md transition-colors disabled:opacity-50 disabled:pointer-events-none'
  const sizes: Record<string, string> = {
    sm: 'h-8 px-2 text-sm',
    md: 'h-9 px-3 text-sm',
    icon: 'h-9 w-9'
  }
  const variants: Record<string, string> = {
    default: 'bg-gray-900 text-white hover:bg-gray-800',
    outline: 'border border-gray-300 bg-white hover:bg-gray-50',
    ghost: 'bg-transparent hover:bg-gray-100',
    secondary: 'bg-gray-100 hover:bg-gray-200'
  }
  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props} />
  )
}


