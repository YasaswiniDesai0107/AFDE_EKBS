import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { articlesAPI, categoriesAPI, tagsAPI, attachmentsAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import ArticleEditor from '../components/ArticleEditor'
import FileUpload from '../components/FileUpload'
import Toast, { useToast } from '../components/Toast'
import LoadingSpinner from '../components/LoadingSpinner'
import { Save, Send, ArrowLeft } from 'lucide-react'

export default function ArticleForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthor } = useAuth()
  const isEdit = !!id
  const { toasts, addToast, removeToast } = useToast()

  const [form, setForm] = useState({ title: '', summary: '', content: '', category_id: '', tag_ids: [] })
  const [categories, setCategories] = useState([])
  const [tags, setTags] = useState([])
  const [attachments, setAttachments] = useState([])
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(isEdit)

  useEffect(() => {
    Promise.all([categoriesAPI.getAll(), tagsAPI.getAll()])
      .then(([catRes, tagRes]) => {
        setCategories(catRes.data.data.categories || [])
        setTags(tagRes.data.data.tags || [])
      })
      .catch(console.error)

    if (isEdit) {
      Promise.all([articlesAPI.getById(id), attachmentsAPI.getByArticle(id)])
        .then(([artRes, attRes]) => {
          const a = artRes.data.data
          setForm({
            title: a.title || '',
            summary: a.summary || '',
            content: a.content || '',
            category_id: a.category_id || '',
            tag_ids: (a.tags || []).map(t => t.id)
          })
          setAttachments(attRes.data.data.attachments || [])
        })
        .catch(err => addToast(err.response?.data?.detail || 'Failed to load article', 'error'))
        .finally(() => setLoading(false))
    }
  }, [id, isEdit])

  const validate = () => {
    const e = {}
    if (!form.title.trim()) e.title = 'Title is required'
    if (!form.content.trim()) e.content = 'Content is required'
    return e
  }

  const handleSave = async (submitAfter = false) => {
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setSaving(true)
    try {
      const payload = {
        title: form.title,
        summary: form.summary,
        content: form.content,
        category_id: form.category_id || null,
        tag_ids: form.tag_ids
      }
      let articleId = id
      if (isEdit) {
        await articlesAPI.update(id, payload)
        addToast('Article updated', 'success')
      } else {
        const res = await articlesAPI.create(payload)
        articleId = res.data.data.id
        addToast('Article created', 'success')
      }
      if (submitAfter) {
        await articlesAPI.submit(articleId)
        addToast('Article submitted for review', 'success')
      }
      setTimeout(() => navigate(`/articles/${articleId}`), 800)
    } catch (err) {
      addToast(err.response?.data?.detail || 'Save failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  const toggleTag = (tagId) => {
    setForm(f => ({
      ...f,
      tag_ids: f.tag_ids.includes(tagId)
        ? f.tag_ids.filter(t => t !== tagId)
        : [...f.tag_ids, tagId]
    }))
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="page-container max-w-5xl">
      <Toast toasts={toasts} removeToast={removeToast} />

      {/* Header */}
      <div className="mb-8">
        <button onClick={() => navigate('/articles')} className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-4 transition-colors">
          <ArrowLeft size={16} />
          <span className="text-sm font-medium">Back</span>
        </button>
        <h1 className="text-3xl font-bold text-slate-900">{isEdit ? 'Edit Article' : 'Create New Article'}</h1>
        <p className="text-slate-600 mt-2">Share your knowledge with the team</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main form */}
        <div className="lg:col-span-2">
          {/* Title Section */}
          <div className="card mb-6">
            <div className="form-group mb-0">
              <label>Article Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={e => { setForm(f => ({ ...f, title: e.target.value })); setErrors(er => ({ ...er, title: '' })) }}
                placeholder="Enter a clear, descriptive title"
                className="text-lg"
              />
              {errors.title && <div className="error">{errors.title}</div>}
            </div>
          </div>

          {/* Summary */}
          <div className="card mb-6">
            <div className="form-group mb-0">
              <label>Summary</label>
              <textarea
                value={form.summary}
                onChange={e => setForm(f => ({ ...f, summary: e.target.value }))}
                placeholder="Brief description (appears in article list)"
                rows={3}
              />
              <p className="help-text">{form.summary.length} characters</p>
            </div>
          </div>

          {/* Content Editor */}
          <div className="card mb-6">
            <div className="card-header">
              <h2 className="card-title">Content *</h2>
            </div>
            <ArticleEditor
              value={form.content}
              onChange={v => { setForm(f => ({ ...f, content: v })); setErrors(er => ({ ...er, content: '' })) }}
            />
            {errors.content && <div className="error mt-2">{errors.content}</div>}
          </div>

          {/* Attachments */}
          {isEdit && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Attachments</h2>
              </div>
              <FileUpload
                articleId={id}
                attachments={attachments}
                onUpload={att => setAttachments([...attachments, att])}
                onDelete={attId => setAttachments(attachments.filter(a => a.id !== attId))}
                showToast={addToast}
              />
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {/* Category */}
          <div className="card mb-6">
            <div className="card-header">
              <h3 className="card-title">Category</h3>
            </div>
            <select
              value={form.category_id}
              onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
              className="form-group mb-0"
            >
              <option value="">Select category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="card mb-6">
              <div className="card-header">
                <h3 className="card-title">Tags</h3>
              </div>
              <div className="space-y-2">
                {tags.map(tag => (
                  <label key={tag.id} className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-slate-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={form.tag_ids.includes(tag.id)}
                      onChange={() => toggleTag(tag.id)}
                      className="w-4 h-4 accent-primary-600 rounded"
                    />
                    <span className="text-sm font-medium text-slate-700">{tag.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="card">
            <div className="space-y-2">
              <button
                onClick={() => handleSave(false)}
                disabled={saving}
                className="btn btn-primary w-full"
              >
                <Save size={16} />
                {isEdit ? 'Update' : 'Save Draft'}
              </button>
              {!isEdit && (
                <button
                  onClick={() => handleSave(true)}
                  disabled={saving}
                  className="btn btn-success w-full"
                >
                  <Send size={16} />
                  Save & Submit
                </button>
              )}
            </div>
          </div>

          {/* Info Box */}
          <div className="card mt-6 bg-blue-50 border-blue-200">
            <p className="text-xs text-blue-900 font-medium mb-2">💡 Tips for great content:</p>
            <ul className="text-xs text-blue-800 space-y-1">
              <li>• Use clear, descriptive titles</li>
              <li>• Break content into sections</li>
              <li>• Add relevant tags</li>
              <li>• Include examples</li>
              <li>• Proofread before submit</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
                onUpload={att => setAttachments(a => [...a, att])}
                onDelete={attId => setAttachments(a => a.filter(x => x.id !== attId))}
                showToast={addToast}
              />
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Category</h3>
            <select
              value={form.category_id}
              onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
              style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1px solid var(--grey-border)', fontSize: 14 }}
            >
              <option value="">None</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Tags</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {tags.map(tag => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.id)}
                  style={{
                    padding: '3px 10px',
                    borderRadius: 999,
                    fontSize: 12,
                    cursor: 'pointer',
                    border: '1px solid var(--primary)',
                    background: form.tag_ids.includes(tag.id) ? 'var(--primary)' : 'transparent',
                    color: form.tag_ids.includes(tag.id) ? 'white' : 'var(--primary)',
                    fontWeight: 500
                  }}
                >
                  {tag.name}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                className="btn btn-secondary w-full"
                onClick={() => handleSave(false)}
                disabled={saving}
                style={{ justifyContent: 'center' }}
              >
                {saving ? 'Saving...' : '💾 Save as Draft'}
              </button>
              <button
                className="btn btn-primary w-full"
                onClick={() => handleSave(true)}
                disabled={saving}
                style={{ justifyContent: 'center' }}
              >
                {saving ? 'Saving...' : '📤 Save & Submit for Review'}
              </button>
              <button
                className="btn btn-secondary w-full"
                onClick={() => navigate(-1)}
                style={{ justifyContent: 'center' }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
