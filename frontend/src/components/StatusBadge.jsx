import React from 'react'

export default function StatusBadge({ status }) {
  const map = {
    draft: 'badge-slate',
    pending: 'badge-warning',
    approved: 'badge-success',
    rejected: 'badge-danger',
    archived: 'badge-primary',
  }
  return <span className={`badge ${map[status] || 'badge-slate'}`}>{status}</span>
}
