import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { analyticsAPI } from '../api/api'
import LoadingSpinner from '../components/LoadingSpinner'
import StatusBadge from '../components/StatusBadge'
import { Plus, Eye, TrendingUp, Users, Clock } from 'lucide-react'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    analyticsAPI.getDashboard()
      .then(res => setData(res.data.data))
      .catch(err => setError(err.response?.data?.detail || 'Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner />
  if (error) return <div className="page-container"><div className="alert alert-error">{error}</div></div>

  const metrics = [
    { label: 'Total Articles', value: data.total_articles, icon: TrendingUp, color: 'text-blue-600', bgColor: 'bg-blue-50' },
    { label: 'Approved', value: data.approved_articles, icon: Eye, color: 'text-green-600', bgColor: 'bg-green-50' },
    { label: 'Pending Review', value: data.pending_articles, icon: Clock, color: 'text-amber-600', bgColor: 'bg-amber-50' },
    { label: 'Total Users', value: data.total_users, icon: Users, color: 'text-purple-600', bgColor: 'bg-purple-50' },
  ]

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Dashboard</h1>
          <p className="text-slate-600">Welcome back! Here's an overview of your knowledge base.</p>
        </div>
        <Link to="/articles/new" className="btn btn-primary flex items-center gap-2">
          <Plus size={18} />
          New Article
        </Link>
      </div>

      {/* Metrics Grid */}
      <div className="grid-4 mb-8">
        {metrics.map(m => {
          const Icon = m.icon
          return (
            <div key={m.label} className="card">
              <div className="flex items-start justify-between mb-3">
                <div className={`${m.bgColor} p-2 rounded-lg`}>
                  <Icon className={`${m.color}`} size={20} />
                </div>
              </div>
              <p className="text-slate-600 text-sm font-medium mb-1">{m.label}</p>
              <p className="text-3xl font-bold text-slate-900">{m.value}</p>
            </div>
          )
        })}
      </div>

      {/* Content Grid */}
      <div className="grid-2">
        {/* Most Viewed Articles */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Most Viewed Articles</h2>
          </div>
          {data.most_viewed?.length === 0 ? (
            <div className="empty-state py-8">
              <p className="text-slate-500">No articles yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.most_viewed?.map((a, idx) => (
                <Link key={a.id} to={`/articles/${a.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors group">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-400 mt-0.5 flex-shrink-0">#{idx + 1}</div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900 truncate group-hover:text-primary-600">{a.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{a.category_name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500 ml-2 flex-shrink-0">
                    <Eye size={16} />
                    <span className="text-xs font-medium">{a.view_count}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Articles */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Articles</h2>
          </div>
          {data.recent_articles?.length === 0 ? (
            <div className="empty-state py-8">
              <p className="text-slate-500">No articles yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.recent_articles?.map(a => (
                <Link key={a.id} to={`/articles/${a.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors group">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate group-hover:text-primary-600">{a.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{new Date(a.created_at).toLocaleDateString()}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Article Status Distribution */}
      {data.articles_by_status && Object.keys(data.articles_by_status).length > 0 && (
        <div className="card mt-8">
          <div className="card-header">
            <h2 className="card-title">Article Status Distribution</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {Object.entries(data.articles_by_status).map(([status, count]) => (
              <div key={status} className="text-center">
                <p className="text-2xl font-bold text-slate-900 mb-1">{count}</p>
                <p className="text-xs text-slate-600 uppercase tracking-wider font-medium capitalize">{status}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
              </thead>
              <tbody>
                {data.recent_articles?.map(a => (
                  <tr key={a.id}>
                    <td><Link to={`/articles/${a.id}`} style={{ color: 'var(--primary)' }}>{a.title}</Link></td>
                    <td><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="grid-2">
        {/* Articles by Status */}
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Articles by Status</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {statusList.map(([status, count]) => (
              <div key={status}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                  <span style={{ textTransform: 'capitalize', fontWeight: 500 }}>{status}</span>
                  <span>{count}</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${(count / maxCount) * 100}%`,
                      background: status === 'approved' ? 'var(--success)' :
                        status === 'pending' ? 'var(--warning)' :
                        status === 'rejected' ? 'var(--danger)' :
                        status === 'archived' ? 'var(--primary)' : 'var(--grey-dark)'
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Articles by Category */}
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Articles by Category</h3>
          {data.articles_by_category?.length === 0 ? (
            <p className="text-muted text-sm">No data yet</p>
          ) : (
            <table>
              <thead>
                <tr><th>Category</th><th>Articles</th></tr>
              </thead>
              <tbody>
                {data.articles_by_category?.map(c => (
                  <tr key={c.category_name}>
                    <td>{c.category_name}</td>
                    <td>{c.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
