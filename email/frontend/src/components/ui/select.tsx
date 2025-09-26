import React from 'react'

export function Select({ value, onValueChange, children }: any) {
  return <div data-select value={value} onChange={(e:any)=>onValueChange?.(e.target.value)}>{children}</div>
}
export function SelectTrigger({ children }: any) { return <div className="h-9 px-3 border rounded-md flex items-center justify-between cursor-pointer">{children}</div> }
export function SelectValue() { return <span className="text-sm text-gray-600">Select…</span> }
export function SelectContent({ children }: any) { return <div className="mt-2 p-2 border rounded-md bg-white shadow space-y-1">{children}</div> }
export function SelectItem({ value, children, onClick }: any) { return <div onClick={onClick} data-value={value} className="px-2 py-1 rounded hover:bg-gray-50 cursor-pointer text-sm">{children}</div> }


