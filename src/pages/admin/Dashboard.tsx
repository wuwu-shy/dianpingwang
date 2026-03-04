import { useEffect, useState } from 'react'
import { merchantsAPI } from '@/services/merchants'
import { UsersIcon, BuildingStorefrontIcon, StarIcon } from '@heroicons/react/24/outline'

export default function Dashboard() {
  const [stats, setStats] = useState({
    merchantCount: 0,
    totalReviews: 0,
    avgRating: 0
  })

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const response = await merchantsAPI.getMerchants({ limit: 1000 })
      if (response.success) {
        const merchants = response.data.merchants
        const totalReviews = merchants.reduce((acc, m) => acc + m.reviewCount, 0)
        const avgRating = merchants.length > 0
          ? merchants.reduce((acc, m) => acc + m.avgRating, 0) / merchants.length
          : 0

        setStats({
          merchantCount: response.data.pagination.total,
          totalReviews,
          avgRating
        })
      }
    } catch (err) {
      console.error('Failed to load stats', err)
    }
  }

  const statCards = [
    { name: '总商户数', value: stats.merchantCount, icon: BuildingStorefrontIcon, color: 'bg-blue-500' },
    { name: '总评价数', value: stats.totalReviews, icon: UsersIcon, color: 'bg-green-500' },
    { name: '平均评分', value: stats.avgRating.toFixed(1), icon: StarIcon, color: 'bg-yellow-500' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">仪表盘</h1>
      
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((item) => (
          <div
            key={item.name}
            className="relative overflow-hidden rounded-lg bg-white px-4 pt-5 pb-12 shadow sm:px-6 sm:pt-6"
          >
            <dt>
              <div className={`absolute rounded-md p-3 ${item.color}`}>
                <item.icon className="h-6 w-6 text-white" aria-hidden="true" />
              </div>
              <p className="ml-16 truncate text-sm font-medium text-gray-500">{item.name}</p>
            </dt>
            <dd className="ml-16 flex items-baseline pb-1 sm:pb-7">
              <p className="text-2xl font-semibold text-gray-900">{item.value}</p>
            </dd>
          </div>
        ))}
      </div>
    </div>
  )
}
