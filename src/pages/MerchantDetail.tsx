import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import Navbar from '@/components/Navbar'
import StarRating from '@/components/StarRating'
import { merchantsAPI } from '@/services/merchants'
import { MerchantWithReviews, Review } from '@/services/merchants'
import { MapPinIcon, PhoneIcon, ClockIcon } from '@heroicons/react/24/outline'

export default function MerchantDetail() {
  const { id } = useParams<{ id: string }>()
  const { isAuthenticated } = useAuthStore()
  const [merchant, setMerchant] = useState<MerchantWithReviews | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (id) {
      loadMerchantDetail()
    }
  }, [id])

  const loadMerchantDetail = async () => {
    try {
      setLoading(true)
      const response = await merchantsAPI.getMerchantDetail(id!)
      if (response.success) {
        setMerchant(response.data)
      }
    } catch (err) {
      setError('加载商户详情失败')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-4 w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !merchant) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-red-600">{error || '商户不存在'}</p>
            <Link to="/" className="mt-4 inline-block text-blue-600 hover:text-blue-700">
              返回首页
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const { merchant: merchantInfo, recentReviews } = merchant

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 商户信息 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <h1 className="text-2xl font-bold text-gray-900">{merchantInfo.name}</h1>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                  {merchantInfo.category}
                </span>
              </div>
              
              <div className="flex items-center mb-4">
                <StarRating rating={merchantInfo.avgRating} readonly />
                <span className="ml-2 text-gray-600">
                  ({merchantInfo.reviewCount} 条评价)
                </span>
              </div>

              <div className="space-y-3 text-gray-600">
                <div className="flex items-center">
                  <MapPinIcon className="w-5 h-5 mr-3 text-gray-400" />
                  <span>{merchantInfo.address}</span>
                </div>
                
                <div className="flex items-center">
                  <PhoneIcon className="w-5 h-5 mr-3 text-gray-400" />
                  <span>{merchantInfo.phone}</span>
                </div>

                {merchantInfo.businessHours && merchantInfo.businessHours.length > 0 && (
                  <div className="flex items-start">
                    <ClockIcon className="w-5 h-5 mr-3 text-gray-400 mt-0.5" />
                    <div>
                      <p className="font-medium mb-1">营业时间</p>
                      <div className="text-sm space-y-1">
                        {merchantInfo.businessHours.map((hours, index) => (
                          <div key={index} className="flex justify-between">
                            <span>{hours.day}:</span>
                            <span>{hours.open} - {hours.close}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 lg:mt-0 lg:ml-8">
              {isAuthenticated ? (
                <Link
                  to={`/write-review/${merchantInfo._id}`}
                  className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  写评价
                </Link>
              ) : (
                <div className="text-center">
                  <Link
                    to={`/login?redirect=/merchant/${merchantInfo._id}`}
                    className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    登录后写评价
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 评价列表 */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">用户评价</h2>
          
          {recentReviews.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>暂无评价，成为第一个评价的人吧！</p>
            </div>
          ) : (
            <div className="space-y-6">
              {recentReviews.map((review: Review) => (
                <div key={review._id} className="border-b border-gray-200 pb-6 last:border-b-0">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-medium text-gray-900">{review.user.username}</p>
                      <div className="flex items-center mt-1">
                        <StarRating rating={review.rating} readonly size="sm" />
                        <span className="ml-2 text-sm text-gray-500">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-gray-700 mb-4">{review.content}</p>
                  
                  {review.images && review.images.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {review.images.map((image, index) => (
                        <img
                          key={index}
                          src={image}
                          alt={`评价图片 ${index + 1}`}
                          className="w-full h-20 object-cover rounded-lg"
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}