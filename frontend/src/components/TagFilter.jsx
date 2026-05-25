import React from 'react'
import { Tag, X } from 'lucide-react'

export default function TagFilter({ tags, selectedTag, onSelect }) {
  return (
    <div className="sidebar-section">
      <div className="sidebar-title flex items-center gap-2">
        <Tag size={14} />
        Tags
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onSelect(null)}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-all ${
            !selectedTag
              ? 'bg-primary-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          All
        </button>
        {tags.map(tag => (
          <button
            key={tag.id}
            onClick={() => onSelect(selectedTag === tag.name ? null : tag.name)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-all ${
              selectedTag === tag.name
                ? 'bg-primary-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {tag.name}
            {selectedTag === tag.name && <X size={12} />}
          </button>
        ))}
      </div>
    </div>
  )
}
