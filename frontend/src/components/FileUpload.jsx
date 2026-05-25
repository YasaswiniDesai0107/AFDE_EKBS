import React, { useState, useRef } from 'react'
import { attachmentsAPI } from '../api/api'
import { Upload, X, Download, File } from 'lucide-react'

const ALLOWED = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'png', 'jpg', 'jpeg']
const MAX_SIZE = 10 * 1024 * 1024

export default function FileUpload({ articleId, attachments = [], onUpload, onDelete, showToast }) {
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef(null)

  const handleFiles = async (files) => {
    for (const file of files) {
      const ext = file.name.split('.').pop().toLowerCase()
      if (!ALLOWED.includes(ext)) {
        showToast && showToast(`File type .${ext} not allowed`, 'error')
        continue
      }
      if (file.size > MAX_SIZE) {
        showToast && showToast(`${file.name} exceeds 10MB limit`, 'error')
        continue
      }
      setUploading(true)
      try {
        const formData = new FormData()
        formData.append('file', file)
        const res = await attachmentsAPI.upload(articleId, formData)
        onUpload && onUpload(res.data.data)
        showToast && showToast('File uploaded successfully', 'success')
      } catch (err) {
        showToast && showToast(err.response?.data?.detail || 'Upload failed', 'error')
      } finally {
        setUploading(false)
      }
    }
  }

  const handleInputChange = (e) => {
    if (e.target.files) handleFiles(Array.from(e.target.files))
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files) handleFiles(Array.from(e.dataTransfer.files))
  }

  const handleDelete = async (attachmentId) => {
    try {
      await attachmentsAPI.delete(attachmentId)
      onDelete && onDelete(attachmentId)
      showToast && showToast('Attachment deleted', 'success')
    } catch (err) {
      showToast && showToast('Failed to delete attachment', 'error')
    }
  }

  const handleDownload = async (attachment) => {
    try {
      const res = await attachmentsAPI.download(attachment.id)
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.download = attachment.original_name
      link.click()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      showToast && showToast('Download failed', 'error')
    }
  }

  const formatSize = (bytes) => {
    if (!bytes) return ''
    if (bytes < 1024) return `${bytes}B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
  }

  return (
    <div>
      <div
        className={`file-upload-area ${dragOver ? 'drag-over' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center gap-3">
          <div className={`p-3 rounded-lg ${dragOver ? 'bg-primary-100' : 'bg-slate-100'}`}>
            <Upload className={`${dragOver ? 'text-primary-600' : 'text-slate-600'}`} size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900">
              {uploading ? 'Uploading...' : 'Click or drag files here'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, PNG, JPG (max 10MB)
            </p>
          </div>
        </div>
        <input ref={inputRef} type="file" multiple style={{ display: 'none' }} onChange={handleInputChange} />
      </div>

      {attachments.length > 0 && (
        <div className="file-list">
          <h3 className="text-sm font-semibold text-slate-900 mb-3 mt-4">Attachments</h3>
          {attachments.map(att => (
            <div key={att.id} className="file-item">
              <div className="flex items-center gap-3 flex-1">
                <File size={16} className="text-slate-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{att.original_name}</p>
                  {att.file_size && (
                    <p className="text-xs text-slate-500">{formatSize(att.file_size)}</p>
                  )}
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => handleDownload(att)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors"
                  title="Download"
                >
                  <Download size={16} />
                </button>
                <button
                  onClick={() => handleDelete(att.id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-slate-600 hover:text-red-600 transition-colors"
                  title="Delete"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
      link.href = url
      link.download = attachment.original_name
      link.click()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      showToast && showToast('Download failed', 'error')
    }
  }

  const formatSize = (bytes) => {
    if (!bytes) return ''
    if (bytes < 1024) return `${bytes}B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
  }

  return (
    <div>
      <div
        className="file-upload-area"
        onClick={() => inputRef.current?.click()}
        onDragOver={e => e.preventDefault()}
        onDrop={handleDrop}
      >
        <div style={{ fontSize: 32, marginBottom: 8 }}>📎</div>
        <p style={{ fontSize: 14, color: 'var(--text-light)' }}>
          {uploading ? 'Uploading...' : 'Click or drag files here'}
        </p>
        <p style={{ fontSize: 12, color: 'var(--text-light)', marginTop: 4 }}>
          Supported: PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, PNG, JPG (max 10MB)
        </p>
        <input ref={inputRef} type="file" multiple style={{ display: 'none' }} onChange={handleInputChange} />
      </div>

      {attachments.length > 0 && (
        <div className="file-list">
          {attachments.map(att => (
            <div key={att.id} className="file-item">
              <span>📄 {att.original_name} {att.file_size && `(${formatSize(att.file_size)})`}</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleDownload(att)}
                >
                  Download
                </button>
                {onDelete && (
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(att.id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
