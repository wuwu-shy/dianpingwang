import { authRequest } from '@/utils/api'

export interface CreateReviewData {
  merchantId: string
  rating: number
  content: string
  images?: File[]
}

export interface Review {
  id: string
  rating: number
  content: string
  images: string[]
  createdAt: string
  merchant: {
    name: string
    category: string
    address: string
  }
}

export interface ReviewsResponse {
  success: boolean
  data: {
    reviews: Review[]
  }
}

export interface CreateReviewResponse {
  success: boolean
  data: {
    review: {
      id: string
      rating: number
      content: string
      images: string[]
      createdAt: string
    }
  }
}

export const reviewsAPI = {
  createReview: async (data: CreateReviewData): Promise<CreateReviewResponse> => {
    const formData = new FormData()
    formData.append('merchantId', data.merchantId)
    formData.append('rating', data.rating.toString())
    formData.append('content', data.content)
    
    if (data.images) {
      data.images.forEach(image => {
        formData.append('images', image)
      })
    }

    return authRequest<CreateReviewResponse>('/reviews', {
      method: 'POST',
      body: formData
    })
  },

  getMyReviews: async (): Promise<ReviewsResponse> => {
    return authRequest<ReviewsResponse>('/reviews/my-reviews')
  },

  deleteReview: async (id: string): Promise<{ success: boolean; message: string }> => {
    return authRequest<{ success: boolean; message: string }>(`/reviews/${id}`, {
      method: 'DELETE'
    })
  }
}