import React from 'react'
import { Link } from 'react-router-dom'
import { Eye, Calendar, User, Folder, Star } from 'lucide-react'
import StatusBadge from './StatusBadge'

export default function ArticleCard({ article, showStatus = false }) {
  return (
    <Link to={`/articles/${article.id}`} className="block">
      <div className="card hover:shadow-md transition-all duration-200 cursor-pointer h-full flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className="text-base font-semibold text-slate-900 line-clamp-2 flex-1">{article.title}</h3>
          {showStatus && <StatusBadge status={article.status} />}
        </div>

        {article.summary && (
          <p className="text-sm text-slate-600 line-clamp-2 mb-3 flex-grow">{article.summary}</p>
        )}

        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {article.tags.slice(0, 3).map(tag => (
              <span key={tag.id} className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700">
                {tag.name}
              </span>
            ))}
            {article.tags.length > 3 && (
              <span className="text-xs text-slate-500">+{article.tags.length - 3}</span>
            )}
          </div>
        )}

        <div className="border-t border-slate-200 pt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          {article.category_name && (
            <div className="flex items-center gap-1">
              <Folder size={14} className="text-slate-400" />
              <span>{article.category_name}</span>
            </div>
          )}
          {article.author_name && (
            <div className="flex items-center gap-1">
              <User size={14} className="text-slate-400" />
              <span>{article.author_name}</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Eye size={14} className="text-slate-400" />
            <span>{article.view_count || 0}</span>
          </div>
          {article.avg_rating && (
            <div className="flex items-center gap-1">
              <Star size={14} className="fill-amber-400 text-amber-400" />
              <span>{article.avg_rating.toFixed(1)}</span>
            </div>
          )}
          {article.created_at && (
            <div className="flex items-center gap-1 ml-auto">
              <Calendar size={14} className="text-slate-400" />
              <span>{new Date(article.created_at).toLocaleDateString()}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
