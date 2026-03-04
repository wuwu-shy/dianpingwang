import { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'
import SearchBar from '@/components/SearchBar'
import MerchantCard from '@/components/MerchantCard'
import { merchantsAPI } from '@/services/merchants'
import { Merchant } from '@/services/merchants'

const SERVICE_CARDS = [
  { key: 'food', label: '美食', icon: '食', gradientClass: 'service-icon-food', href: '/search?keyword=美食' },
  { key: 'spot', label: '景点', icon: '景', gradientClass: 'service-icon-spot', href: '/search?keyword=景点' },
  { key: 'hotel', label: '酒店', icon: '住', gradientClass: 'service-icon-hotel', href: '/search?keyword=酒店' },
  { key: 'movie', label: '电影', icon: '影', gradientClass: 'service-icon-movie', href: '/search?keyword=电影' },
  { key: 'takeout', label: '外卖', icon: '外', gradientClass: 'service-icon-takeout', href: '/search?keyword=外卖' },
  { key: 'shopping', label: '购物', icon: '购', gradientClass: 'service-icon-shopping', href: '/search?keyword=购物' },
  { key: 'leisure', label: '休闲', icon: '休', gradientClass: 'service-icon-leisure', href: '/search?keyword=休闲' },
  { key: 'fitness', label: '健身', icon: '健', gradientClass: 'service-icon-fitness', href: '/search?keyword=健身' },
  { key: 'beauty', label: '丽人', icon: '丽', gradientClass: 'service-icon-beauty', href: '/search?keyword=丽人' },
  { key: 'travel', label: '旅游', icon: '游', gradientClass: 'service-icon-travel', href: '/search?keyword=旅游' }
]

export default function Home() {
  const [merchants, setMerchants] = useState<Merchant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [hoveredCard, setHoveredCard] = useState<string | null>(null)

  useEffect(() => {
    loadMerchants()
  }, [])

  const loadMerchants = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await merchantsAPI.getMerchants({ limit: 8 })
      if (response.success) {
        setMerchants(response.data.merchants)
      } else {
        setError('加载商户失败')
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : '加载商户失败'
      setError(`加载商户失败：${message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Hero Section */}
      <div 
        className="relative bg-cover bg-center"
        style={{
          backgroundImage: `url('/bannerbg.jpg')`
        }}
      >
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="relative z-10 max-w-2xl text-left">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-slate-800">
              发现优质本地商户
            </h1>
            <p className="text-xl mb-8 text-slate-600">
              查看真实用户评价，找到最适合您的本地服务
            </p>
            <div className="w-full">
              <SearchBar />
            </div>
          </div>
        </div>
      </div>

      {/* 服务卡片导航 */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="service-cards-grid">
            {SERVICE_CARDS.map(card => (
              <a
                key={card.key}
                href={card.href}
                className="service-card"
                onMouseEnter={() => setHoveredCard(card.key)}
                onMouseLeave={() => setHoveredCard(null)}
                style={{
                  transform: hoveredCard === card.key ? 'translateY(-2px)' : 'translateY(0)',
                  boxShadow: hoveredCard === card.key
                    ? '0 6px 16px rgba(0, 0, 0, 0.14)'
                    : '0 2px 8px rgba(0, 0, 0, 0.08)'
                }}
              >
                <span className={`service-card-icon ${card.gradientClass}`}>{card.icon}</span>
                <span className="service-card-label">{card.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* 热门商户 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">热评商家</h2>
          <a href="/search" className="text-blue-600 hover:text-blue-700 font-medium">
            查看更多 →
          </a>
        </div>

        {loading ? (
          <div className="merchant-responsive-grid">
            {[...Array(8)].map((_, i) => (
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
            <p className="text-gray-600">暂无商户数据</p>
          </div>
        ) : (
          <div className="merchant-responsive-grid">
            {merchants.map(merchant => (
              <MerchantCard key={merchant._id} merchant={merchant} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
