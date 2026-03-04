import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import Navbar from '@/components/Navbar'
import SearchBar from '@/components/SearchBar'
import MerchantCard from '@/components/MerchantCard'
import { merchantsAPI } from '@/services/merchants'
import { Merchant } from '@/services/merchants'

export default function Search() {
  const [searchParams] = useSearchParams()
  const [merchants, setMerchants] = useState<Merchant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 1
  })

  const keyword = searchParams.get('keyword') || ''
  const category = searchParams.get('category') || ''
  const page = parseInt(searchParams.get('page') || '1')

  useEffect(() => {
    loadMerchants()
  }, [searchParams])

  const loadMerchants = async () => {
    try {
      setLoading(true)
      const response = await merchantsAPI.getMerchants({
        keyword,
        category,
        page,
        limit: 20
      })
      
      if (response.success) {
        setMerchants(response.data.merchants)
        setPagination(response.data.pagination)
      }
    } catch (err) {
      setError('加载商户失败')
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams)
    params.set('page', newPage.toString())
    window.history.pushState({}, '', `${window.location.pathname}?${params}`)
    loadMerchants()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">搜索商户</h1>
          <SearchBar />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 搜索结果统计 */}
        <div className="mb-6">
          <p className="text-gray-600">
            {keyword && `关键词 "${keyword}"`}
            {category && ` 分类 "${category}"`}
            {` 找到 ${pagination.total} 个商户`}
          </p>
        </div>

        {/* 商户列表 */}
        {loading ? (
          <div className="merchant-responsive-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
                <div className="aspect-square bg-gray-200"></div>
                <div className="p-4 sm:p-5">
                  <div className="h-5 bg-gray-200 rounded mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded mb-3 w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-600">{error}</p>
            <button
              onClick={loadMerchants}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              重新加载
            </button>
          </div>
        ) : merchants.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">没有找到符合条件的商户</p>
          </div>
        ) : (
          <div className="merchant-responsive-grid">
            {merchants.map(merchant => (
              <MerchantCard key={merchant._id} merchant={merchant} />
            ))}
          </div>
        )}

        {/* 分页 */}
        {!loading && !error && merchants.length > 0 && (
          <div className="flex justify-center mt-8">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                上一页
              </button>
              
              <span className="px-3 py-2 text-sm text-gray-700">
                第 {pagination.page} 页，共 {pagination.pages} 页
              </span>
              
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.pages}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                下一页
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
