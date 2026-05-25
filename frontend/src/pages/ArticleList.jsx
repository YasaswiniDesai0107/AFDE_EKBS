import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { articlesAPI, categoriesAPI, tagsAPI, searchAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import ArticleCard from '../components/ArticleCard'
import SearchBar from '../components/SearchBar'
import CategorySidebar from '../components/CategorySidebar'
import TagFilter from '../components/TagFilter'
import Pagination from '../components/Pagination'
import LoadingSpinner from '../components/LoadingSpinner'
import { Plus, Zap } from 'lucide-react'

export default function ArticleList() {
  const { isAuthenticated, isAuthor } = useAuth()
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [tags, setTags] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [selectedTag, setSelectedTag] = useState(null)
  const [sort, setSort] = useState('latest')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const limit = 10

  useEffect(() => {
    Promise.all([categoriesAPI.getAll(), tagsAPI.getAll()])
      .then(([catRes, tagRes]) => {
        setCategories(catRes.data.data.categories || [])
        setTags(tagRes.data.data.tags || [])
      })
      .catch(console.error)
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = { page, limit, sort }
    if (selectedCategory) params.category_id = selectedCategory
    if (selectedTag) params.tag = selectedTag
    if (search) params.q = search

    const fetchFn = search
      ? searchAPI.search({ ...params, q: search })
      : articlesAPI.getAll(params)

    Promise.resolve(fetchFn)
      .then(res => {
        const d = res.data.data
        setArticles(d.articles || [])
        setTotal(d.total || d.total_count || 0)
        setTotalPages(d.total_pages || 1)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [page, sort, selectedCategory, selectedTag, search])

  const handleSearch = (val) => {
    setSearch(val)
    setPage(1)
  }

  const handleCategorySelect = (id) => {
    setSelectedCategory(id)
    setPage(1)
  }

  const handleTagSelect = (tag) => {
    setSelectedTag(tag)
    setPage(1)
  }

  return (
    <div className="layout-with-sidebar">
      {/* Sidebar */}
      <aside className="sidebar">
        <CategorySidebar
          categories={categories}
          selectedId={selectedCategory}
          onSelect={handleCategorySelect}
        />
        <TagFilter
          tags={tags}
          selectedTag={selectedTag}
          onSelect={handleTagSelect}
        />
      </aside>

      {/* Main content */}
      <div className="lg:col-span-3">
        {/* Header */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <div className="flex-1 w-full">
              <SearchBar value={search} onChange={handleSearch} />
            </div>
            <div className="flex gap-2 items-center">
              <select
                value={sort}
                onChange={e => { setSort(e.target.value); setPage(1) }}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm font-medium bg-white hover:border-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="latest">Latest</option>
                <option value="popular">Most Popular</option>
              </select>
              {isAuthenticated && isAuthor() && (
                <Link to="/articles/new" className="btn btn-primary btn-sm">
                  <Plus size={16} />
                  New
                </Link>
              )}
            </div>
          </div>

          {/* Filter info */}
          <div className="text-sm text-slate-600 flex flex-wrap items-center gap-2">
            <Zap size={14} className="text-amber-500" />
            <span className="font-medium">{total}</span>
            <span>article{total !== 1 ? 's' : ''}</span>
            {(selectedCategory || selectedTag || search) && (
              <>
                <span className="text-slate-400">•</span>
                <span>Filtered</span>
                {selectedCategory && <span className="text-primary-600 font-medium">by category</span>}
                {selectedTag && <span className="text-primary-600 font-medium">by tag: {selectedTag}</span>}
                {search && <span className="text-primary-600 font-medium">matching "{search}"</span>}
              </>
            )}
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : articles.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <div className="empty-state-title">No articles found</div>
            <p className="empty-state-text mb-4">Try adjusting your search or filters</p>
            {isAuthenticated && isAuthor() && (
              <Link to="/articles/new" className="btn btn-primary inline-flex gap-2 mt-4">
                <Plus size={16} />
                Create the first article
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="articles-grid">
              {articles.map(a => <ArticleCard key={a.id} article={a} />)}
            </div>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  )
}
