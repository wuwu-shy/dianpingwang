import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import Navbar from '@/components/Navbar'
import StarRating from '@/components/StarRating'
import { merchantsAPI } from '@/services/merchants'
import { reviewsAPI } from '@/services/reviews'
import { PhotoIcon, TrashIcon } from '@heroicons/react/24/outline'

export default function WriteReview() {
  const { merchantId } = useParams<{ merchantId: string }>()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  
  const [merchant, setMerchant] = useState<any>(null)
  const [rating, setRating] = useState(0)
  const [content, setContent] = useState('')
  const [images, setImages] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=/write-review/${merchantId}`)
      return
    }
    
    if (merchantId) {
      loadMerchant()
    }
  }, [merchantId, isAuthenticated, navigate])

  const loadMerchant = async () => {
    try {
      const response = await merchantsAPI.getMerchantDetail(merchantId!)
      if (response.success) {
        setMerchant(response.data.merchant)
      }
    } catch (err) {
      setError('加载商户信息失败')
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length + images.length > 6) {
      setError('最多只能上传6张图片')
      return
    }

    const newImages = [...images, ...files]
    setImages(newImages)

    // 创建预览
    const newPreviews = files.map(file => URL.createObjectURL(file))
    setImagePreviews([...imagePreviews, ...newPreviews])
  }

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index)
    const newPreviews = imagePreviews.filter((_, i) => i !== index)
    
    setImages(newImages)
    setImagePreviews(newPreviews)
    
    // 释放内存
    URL.revokeObjectURL(imagePreviews[index])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (rating === 0) {
      setError('请选择评分')
      return
    }
    
    if (content.length < 10) {
      setError('评价内容至少需要10个字')
      return
    }

    try {
      setSubmitting(true)
      setError('')
      
      const response = await reviewsAPI.createReview({
        merchantId: merchantId!,
        rating,
        content,
        images
      })
      
      if (response.success) {
        navigate(`/merchant/${merchantId}`)
      } else {
        setError('提交评价失败')
      }
    } catch (err: any) {
      setError(err.message || '提交评价失败')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded mb-4 w-1/4"></div>
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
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
          <h1 className="text-2xl font-bold text-gray-900 mb-6">写评价</h1>
          
          {merchant && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h2 className="text-lg font-semibold text-gray-900">{merchant.name}</h2>
              <p className="text-gray-600">{merchant.category} · {merchant.address}</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-6">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 评分 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                总体评分 <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center">
                <StarRating rating={rating} onRatingChange={setRating} />
                <span className="ml-3 text-gray-600">
                  {rating > 0 ? `${rating} 星` : '请选择评分'}
                </span>
              </div>
            </div>

            {/* 评价内容 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                评价内容 <span className="text-red-500">*</span>
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="分享您的消费体验，帮助其他用户做出选择（至少10个字）"
                minLength={10}
                maxLength={500}
                required
              />
              <p className="mt-1 text-sm text-gray-500">
                {content.length}/500 字
              </p>
            </div>

            {/* 图片上传 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                上传图片（可选，最多6张）
              </label>
              
              {/* 图片预览 */}
              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-4">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative">
                      <img
                        src={preview}
                        alt={`预览 ${index + 1}`}
                        className="w-full h-20 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <TrashIcon className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {images.length < 6 && (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                  <PhotoIcon className="mx-auto h-12 w-12 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600 mb-2">
                    点击上传图片或拖拽到此处
                  </p>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    选择图片
                  </label>
                </div>
              )}
            </div>

            {/* 提交按钮 */}
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-6 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={submitting || rating === 0 || content.length < 10}
                className="px-6 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? '提交中...' : '提交评价'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}