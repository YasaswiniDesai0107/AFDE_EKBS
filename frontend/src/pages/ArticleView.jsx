import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { articlesAPI, ratingsAPI, bookmarksAPI, attachmentsAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'
import RatingStars from '../components/RatingStars'
import CommentSection from '../components/CommentSection'
import LoadingSpinner from '../components/LoadingSpinner'
import ConfirmModal from '../components/ConfirmModal'
import Toast, { useToast } from '../components/Toast'
import { Bookmark, Edit2, Trash2, ThumbsUp, Share2, Download, ArrowLeft, Eye, Calendar, User, Folder } from 'lucide-react'

export default function ArticleView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated, isAdmin, isReviewer } = useAuth()
  const { toasts, addToast, removeToast } = useToast()

  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [rating, setRating] = useState({ avg_rating: null, user_rating: null, total_ratings: 0 })
  const [bookmarked, setBookmarked] = useState(false)
  const [attachments, setAttachments] = useState([])
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectComment, setRejectComment] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const artRes = await articlesAPI.getById(id)
        setArticle(artRes.data.data)

        const attRes = await attachmentsAPI.getByArticle(id)
        setAttachments(attRes.data.data.attachments || [])

        if (isAuthenticated) {
          const ratingRes = await ratingsAPI.getRating(id)
          setRating(ratingRes.data.data)
        }
      } catch (err) {
        addToast(err.response?.data?.detail || 'Failed to load article', 'error')
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [id, isAuthenticated])

  const handleRate = async (stars) => {
    if (!isAuthenticated) { addToast('Login to rate', 'error'); return }
    try {
      const res = await ratingsAPI.rate(id, { rating: stars })
      setRating(r => ({ ...r, avg_rating: res.data.data.avg_rating, user_rating: stars }))
      addToast('Rating saved', 'success')
    } catch {
      addToast('Failed to rate', 'error')
    }
  }

  const handleBookmark = async () => {
    if (!isAuthenticated) { addToast('Login to bookmark', 'error'); return }
    try {
      const res = await bookmarksAPI.toggle(id)
      setBookmarked(res.data.data.bookmarked)
      addToast(res.data.message, 'success')
    } catch {
      addToast('Bookmark failed', 'error')
    }
  }

  const handleDelete = async () => {
    setActionLoading(true)
    try {
      await articlesAPI.delete(id)
      addToast('Article deleted', 'success')
      setTimeout(() => navigate('/articles'), 1000)
    } catch (err) {
      addToast(err.response?.data?.detail || 'Delete failed', 'error')
    } finally {
      setActionLoading(false)
      setShowDeleteModal(false)
    }
  }

  const handleSubmit = async () => {
    setActionLoading(true)
    try {
      await articlesAPI.submit(id)
      setArticle(a => ({ ...a, status: 'pending' }))
      addToast('Article submitted for review', 'success')
    } catch (err) {
      addToast(err.response?.data?.detail || 'Submit failed', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleApprove = async () => {
    setActionLoading(true)
    try {
      await articlesAPI.approve(id, { comments: 'Approved' })
      setArticle(a => ({ ...a, status: 'approved' }))
      addToast('Article approved', 'success')
    } catch (err) {
      addToast(err.response?.data?.detail || 'Approve failed', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async () => {
    setActionLoading(true)
    try {
      await articlesAPI.reject(id, { comments: rejectComment })
      setArticle(a => ({ ...a, status: 'rejected' }))
      addToast('Article rejected', 'success')
      setShowRejectModal(false)
    } catch (err) {
      addToast(err.response?.data?.detail || 'Reject failed', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  const handleDownload = async (att) => {
    try {
      const res = await attachmentsAPI.download(att.id)
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url; a.download = att.original_name; a.click()
      window.URL.revokeObjectURL(url)
    } catch {
      addToast('Download failed', 'error')
    }
  }

  if (loading) return <LoadingSpinner />
  if (!article) return <div className="page-container"><div className="alert alert-error">Article not found</div></div>

  const isAuthorOrAdmin = user && (article.author_id === user.id || user.role === 'admin')
  const canReview = isAuthenticated && isReviewer() && article.status === 'pending'

  const renderContent = (content) => {
    return content
      .replace(/^### (.+)$/gm, '<h3>$1</h3>')
      .replace(/^## (.+)$/gm, '<h2>$1</h2>')
      .replace(/^# (.+)$/gm, '<h1>$1</h1>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code>$1</code>')
      .replace(/^- (.+)$/gm, '<li>$1</li>')
      .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/^(?!<[h|u|o|l|p])/gm, '<p>$&</p>')
  }

  return (
    <div className="page-container max-w-4xl">
      <Toast toasts={toasts} removeToast={removeToast} />

      {/* Breadcrumb */}
      <button onClick={() => navigate('/articles')} className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 transition-colors">
        <ArrowLeft size={16} />
        <span className="text-sm font-medium">Back to Articles</span>
      </button>

      {/* Article Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <h1 className="text-4xl font-bold text-slate-900 mb-2 leading-tight">{article.title}</h1>
            {article.summary && (
              <p className="text-lg text-slate-600">{article.summary}</p>
            )}
          </div>
          <StatusBadge status={article.status} />
        </div>

        {/* Article Meta */}
        <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600 py-4 border-t border-b border-slate-200">
          {article.author_name && (
            <div className="flex items-center gap-2">
              <User size={16} className="text-slate-400" />
              <span className="font-medium">{article.author_name}</span>
            </div>
          )}
          {article.category_name && (
            <div className="flex items-center gap-2">
              <Folder size={16} className="text-slate-400" />
              <span>{article.category_name}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-slate-400" />
            <span>{new Date(article.created_at).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <Eye size={16} className="text-slate-400" />
            <span>{article.view_count} views</span>
          </div>
        </div>

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {article.tags.map(t => (
              <span key={t.id} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-50 text-primary-700">
                {t.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleBookmark}
            className={`btn ${bookmarked ? 'btn-primary' : 'btn-secondary'}`}
          >
            <Bookmark size={16} className={bookmarked ? 'fill-white' : ''} />
            {bookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>

          {isAuthorOrAdmin && (
            <>
              <Link to={`/articles/${id}/edit`} className="btn btn-secondary">
                <Edit2 size={16} />
                Edit
              </Link>
              <button onClick={() => setShowDeleteModal(true)} className="btn btn-danger">
                <Trash2 size={16} />
                Delete
              </button>
            </>
          )}

          {isAuthenticated && article.status === 'draft' && article.author_id === user?.id && (
            <button
              onClick={handleSubmit}
              disabled={actionLoading}
              className="btn btn-primary"
            >
              Submit for Review
            </button>
          )}

          {canReview && (
            <>
              <button onClick={handleApprove} disabled={actionLoading} className="btn btn-success">
                ✓ Approve
              </button>
              <button onClick={() => setShowRejectModal(true)} className="btn btn-danger">
                Reject
              </button>
            </>
          )}
        </div>

        <div className="flex gap-2">
          <button className="btn btn-secondary" title="Share">
            <Share2 size={16} />
          </button>
        </div>
      </div>

      {/* Rating */}
      {isAuthenticated && (
        <div className="mb-8 p-4 bg-slate-50 rounded-lg">
          <p className="text-sm font-medium text-slate-900 mb-2">Rate this article</p>
          <RatingStars rating={rating.user_rating} onRate={handleRate} />
          {rating.avg_rating && (
            <p className="text-xs text-slate-600 mt-2">
              Average rating: <span className="font-semibold">{rating.avg_rating.toFixed(1)}</span> ({rating.total_ratings} ratings)
            </p>
          )}
        </div>
      )}

      {/* Article Content */}
      <article className="article-content prose prose-sm max-w-none mb-12">
        <div dangerouslySetInnerHTML={{ __html: renderContent(article.content) }} />
      </article>

      {/* Attachments */}
      {attachments.length > 0 && (
        <div className="card mb-8">
          <div className="card-header">
            <h2 className="card-title">Attachments</h2>
          </div>
          <div className="space-y-2">
            {attachments.map(att => (
              <div key={att.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors">
                <span className="text-sm font-medium text-slate-900">{att.original_name}</span>
                <button
                  onClick={() => handleDownload(att)}
                  className="btn btn-secondary btn-sm"
                >
                  <Download size={14} />
                  Download
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Comments */}
      {isAuthenticated && (
        <div className="mb-8">
          <CommentSection articleId={id} />
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <ConfirmModal
          title="Delete Article"
          message="Are you sure you want to delete this article? This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteModal(false)}
          confirmLabel="Delete"
          confirmClass="btn-danger"
        />
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="modal-overlay" onClick={() => setShowRejectModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Reject Article</h3>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Comments (optional)</label>
                <textarea
                  value={rejectComment}
                  onChange={e => setRejectComment(e.target.value)}
                  placeholder="Provide feedback for the author..."
                  className="form-group textarea"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={() => setShowRejectModal(false)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleReject} disabled={actionLoading} className="btn btn-danger">
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

          {canReview && (
            <>
              <button className="btn btn-success btn-sm" onClick={handleApprove} disabled={actionLoading}>✓ Approve</button>
              <button className="btn btn-danger btn-sm" onClick={() => setShowRejectModal(true)}>✗ Reject</button>
            </>
          )}
        </div>
      </div>

      {/* Summary */}
      {article.summary && (
        <div style={{ background: 'var(--primary-light)', border: '1px solid #BFDBFE', borderRadius: 8, padding: '12px 16px', marginBottom: 24, fontSize: 15, color: '#1E40AF' }}>
          {article.summary}
        </div>
      )}

      {/* Content */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div
          className="article-content"
          dangerouslySetInnerHTML={{ __html: renderContent(article.content) }}
        />
      </div>

      {/* Rating */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>Rate this article</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <RatingStars rating={rating.user_rating || 0} onRate={handleRate} />
          {rating.avg_rating && (
            <span style={{ fontSize: 14, color: 'var(--text-light)' }}>
              Average: {rating.avg_rating.toFixed(1)} ({rating.total_ratings} ratings)
            </span>
          )}
        </div>
      </div>

      {/* Attachments */}
      {attachments.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>Attachments</h3>
          <div>
            {attachments.map(att => (
              <div key={att.id} className="file-item">
                <span>📄 {att.original_name}</span>
                <button className="btn btn-secondary btn-sm" onClick={() => handleDownload(att)}>Download</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Comments */}
      <div className="card">
        <CommentSection articleId={id} showToast={addToast} />
      </div>

      {/* Modals */}
      {showDeleteModal && (
        <ConfirmModal
          title="Delete Article"
          message="Are you sure you want to delete this article? This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}

      {showRejectModal && (
        <div className="modal-overlay" onClick={() => setShowRejectModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">Reject Article</h3>
            <p style={{ fontSize: 14, color: 'var(--text-light)', marginBottom: 12 }}>Provide feedback for the author:</p>
            <textarea
              value={rejectComment}
              onChange={e => setRejectComment(e.target.value)}
              placeholder="Reason for rejection..."
              style={{ width: '100%', padding: 10, border: '1px solid var(--grey-border)', borderRadius: 6, fontSize: 14, minHeight: 80, resize: 'vertical' }}
            />
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowRejectModal(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleReject} disabled={actionLoading}>Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
