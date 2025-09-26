import React from 'react'

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`h-9 px-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${props.className||''}`} />
}


