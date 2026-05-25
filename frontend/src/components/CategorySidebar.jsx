import React from 'react'
import { FolderOpen } from 'lucide-react'

export default function CategorySidebar({ categories, selectedId, onSelect }) {
  return (
    <div className="sidebar-section">
      <div className="sidebar-title flex items-center gap-2">
        <FolderOpen size={14} />
        Categories
      </div>
      <div className="space-y-2">
        <label className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
          <input
            type="radio"
            name="category"
            checked={!selectedId}
            onChange={() => onSelect(null)}
            className="w-4 h-4 accent-primary-600"
          />
          <span className="text-sm font-medium text-slate-700 flex-1">All Categories</span>
        </label>
        {categories.map(cat => (
          <label key={cat.id} className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors group">
            <input
              type="radio"
              name="category"
              checked={selectedId === cat.id}
              onChange={() => onSelect(cat.id)}
              className="w-4 h-4 accent-primary-600"
            />
            <span className="text-sm font-medium text-slate-700 flex-1">{cat.name}</span>
            <span className="text-xs font-semibold text-slate-500 bg-slate-100 rounded-full px-2 py-0.5 group-hover:bg-slate-200">
              {cat.article_count || 0}
            </span>
          </label>
        ))}
      </div>
    </div>
  )
}
