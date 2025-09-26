import React from 'react'

export default function EmailFilters({ filters, onChange }: any) {
  function set(key: string, value: string) {
    onChange((prev: any) => ({ ...prev, [key]: value }))
  }
  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-gray-500">Category:</span>
        <select value={filters.category} onChange={(e)=>set('category', e.target.value)} className="w-40 h-8 border rounded px-2 text-sm">
          <option value="all">All Categories</option>
          <option value="interested">Interested</option>
          <option value="meeting_booked">Meeting Booked</option>
          <option value="not_interested">Not Interested</option>
          <option value="spam">Spam</option>
          <option value="out_of_office">Out of Office</option>
          <option value="uncategorized">Uncategorized</option>
        </select>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-gray-500">Status:</span>
        <select value={filters.read} onChange={(e)=>set('read', e.target.value)} className="w-32 h-8 border rounded px-2 text-sm">
          <option value="all">All</option>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
        </select>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-gray-500">Starred:</span>
        <select value={filters.starred} onChange={(e)=>set('starred', e.target.value)} className="w-32 h-8 border rounded px-2 text-sm">
          <option value="all">All</option>
          <option value="starred">Starred</option>
          <option value="unstarred">Unstarred</option>
        </select>
      </div>
    </div>
  )
}


