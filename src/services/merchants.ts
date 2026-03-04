import { apiRequest, authRequest } from '@/utils/api'

const MERCHANTS_CACHE_PREFIX = 'merchants_cache:'

export interface Merchant {
  _id: string
  name: string
  category: string
  address: string
  phone: string
  avgRating: number
  reviewCount: number
  createdAt: string
}

export interface MerchantDetail extends Merchant {
  location: {
    type: string
    coordinates: [number, number]
  }
  businessHours: Array<{
    day: string
    open: string
    close: string
  }>
}

export interface Review {
  _id: string
  userId: string
  merchantId: string
  rating: number
  content: string
  images: string[]
  createdAt: string
  user: {
    username: string
  }
}

export interface MerchantWithReviews {
  merchant: MerchantDetail
  recentReviews: Review[]
}

export interface PaginationInfo {
  page: number
  limit: number
  total: number
  pages: number
}

export interface MerchantsResponse {
  success: boolean
  data: {
    merchants: Merchant[]
    pagination: PaginationInfo
  }
}

export interface MerchantDetailResponse {
  success: boolean
  data: MerchantWithReviews
}

export interface MerchantInput {
  name: string
  category: string
  address: string
  phone: string
  location: {
    type: string
    coordinates: [number, number]
  }
  businessHours: Array<{
    day: string
    open: string
    close: string
  }>
}

export const merchantsAPI = {
  getMerchants: async (params?: {
    keyword?: string
    category?: string
    location?: string
    page?: number
    limit?: number
  }): Promise<MerchantsResponse> => {
    const queryParams = new URLSearchParams()
    if (params?.keyword) queryParams.append('keyword', params.keyword)
    if (params?.category) queryParams.append('category', params.category)
    if (params?.location) queryParams.append('location', params.location)
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())

    const queryString = queryParams.toString()
    const url = `/merchants${queryString ? `?${queryString}` : ''}`
    const cacheKey = `${MERCHANTS_CACHE_PREFIX}${url}`
    try {
      const response = await apiRequest<MerchantsResponse>(url)
      if (response.success) {
        localStorage.setItem(cacheKey, JSON.stringify(response))
      }
      return response
    } catch (error) {
      const cached = localStorage.getItem(cacheKey)
      if (cached) {
        return JSON.parse(cached) as MerchantsResponse
      }
      throw error
    }
  },

  getMerchantDetail: async (id: string): Promise<MerchantDetailResponse> => {
    return apiRequest<MerchantDetailResponse>(`/merchants/${id}`)
  },

  createMerchant: async (data: MerchantInput): Promise<{ success: boolean; data: Merchant }> => {
    return authRequest<{ success: boolean; data: Merchant }>('/merchants', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  },

  updateMerchant: async (id: string, data: Partial<MerchantInput>): Promise<{ success: boolean; data: Merchant }> => {
    return authRequest<{ success: boolean; data: Merchant }>(`/merchants/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  },

  deleteMerchant: async (id: string): Promise<{ success: boolean }> => {
    return authRequest<{ success: boolean }>(`/merchants/${id}`, {
      method: 'DELETE'
    })
  }
}
