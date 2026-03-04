import { useState, useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import Navbar from '@/components/Navbar'
import StarRating from '@/components/StarRating'
import { reviewsAPI } from '@/services/reviews'
import { Review } from '@/services/reviews'
import { TrashIcon } from '@heroicons/react/24/outline'

export default function MyReviews() {
  const { isAuthenticated } = useAuthStore()
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isAuthenticated) {
      loadMyReviews()
    }
  }, [isAuthenticated])

  const loadMyReviews = async () => {
    try {
      setLoading(true)
      const response = await reviewsAPI.getMyReviews()
      if (response.success) {
        setReviews(response.data.reviews)
      }
    } catch (err) {
      setError('加载评价失败')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm('确定要删除这条评价吗？')) {
      return
    }

    try {
      const response = await reviewsAPI.deleteReview(reviewId)
      if (response.success) {
        setReviews(reviews.filter(review => review.id !== reviewId))
      }
    } catch (err) {
      alert('删除评价失败')
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-gray-600">请先登录查看您的评价</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">我的评价</h1>
          </div>

          {loading ? (
            <div className="space-y-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="border-b border-gray-200 pb-6 animate-pulse">
                  <div className="flex items-center mb-3">
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    <div className="ml-4 h-3 bg-gray-200 rounded w-16"></div>
                  </div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-600">{error}</p>
              <button
                onClick={loadMyReviews}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                重新加载
              </button>
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">您还没有发表过评价</p>
              <p className="text-sm text-gray-400 mt-2">
                去发现优质商户，分享您的消费体验吧！
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {reviews.map((review) => (
                <div key={review.id} className="border-b border-gray-200 pb-6 last:border-b-0">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {review.merchant.name}
                        </h3>
                        <span className="ml-3 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {review.merchant.category}
                        </span>
                      </div>
                      <div className="flex items-center">
                        <StarRating rating={review.rating} readonly size="sm" />
                        <span className="ml-2 text-sm text-gray-500">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteReview(review.id)}
                      className="text-red-600 hover:text-red-700 p-1"
                      title="删除评价"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <p className="text-gray-700 mb-4">{review.content}</p>
                  
                  {review.images && review.images.length > 0 && (
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {review.images.map((image, index) => (
                        <img
                          key={index}
                          src={image}
                          alt={`评价图片 ${index + 1}`}
                          className="w-full h-16 object-cover rounded-lg"
                        />
                      ))}
                    </div>
                  )}
                  
                  <div className="mt-3 text-sm text-gray-500">
                    <p>{review.merchant.address}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}