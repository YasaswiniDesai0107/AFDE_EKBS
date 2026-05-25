import React, { useState, useEffect, useRef } from 'react'
import { Search } from 'lucide-react'

export default function SearchBar({ value, onChange, placeholder = 'Search articles...' }) {
  const [localValue, setLocalValue] = useState(value || '')
  const timer = useRef(null)

  useEffect(() => {
    setLocalValue(value || '')
  }, [value])

  const handleChange = (e) => {
    const val = e.target.value
    setLocalValue(val)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      onChange(val)
    }, 300)
  }

  return (
    <div className="search-bar">
      <Search className="search-icon" size={18} />
      <input
        type="text"
        value={localValue}
        onChange={handleChange}
        placeholder={placeholder}
      />
    </div>
  )
}
