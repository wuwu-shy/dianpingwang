import { apiRequest, authRequest } from '@/utils/api'

export interface Category {
  _id: string
  name: string
  parentId: string | null
  level: number
}

export interface CategoryRelation {
  _id: string
  merchantId: {
    _id: string
    name: string
    category: string
  }
  categoryId: {
    _id: string
    name: string
    level: number
    parentId: string | null
  }
  createdAt: string
}

export const categoriesAPI = {
  getCategories: async (tree = false): Promise<{ success: boolean; data: Category[] }> => {
    return apiRequest<{ success: boolean; data: Category[] }>(`/categories${tree ? '?tree=true' : ''}`)
  },
  createCategory: async (payload: { name: string; parentId?: string | null }) => {
    return authRequest<{ success: boolean; data: Category }>('/categories', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
  },
  updateCategory: async (id: string, payload: { name?: string; parentId?: string | null }) => {
    return authRequest<{ success: boolean; data: Category }>(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })
  },
  deleteCategory: async (id: string) => {
    return authRequest<{ success: boolean; data: { message: string } }>(`/categories/${id}`, {
      method: 'DELETE'
    })
  },
  getRelations: async (merchantId?: string) => {
    const query = merchantId ? `?merchantId=${merchantId}` : ''
    return apiRequest<{ success: boolean; data: CategoryRelation[] }>(`/categories/relations${query}`)
  },
  assignRelation: async (payload: { merchantId: string; categoryId: string }) => {
    return authRequest<{ success: boolean; data: CategoryRelation }>('/categories/relations', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
  },
  batchAssignRelations: async (payload: { merchantId: string; categoryIds: string[] }) => {
    return authRequest<{ success: boolean; data: { merchantId: string; categoryCount: number } }>('/categories/relations/batch', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
  },
  removeRelation: async (merchantId: string, categoryId: string) => {
    return authRequest<{ success: boolean; data: { message: string } }>(`/categories/relations?merchantId=${merchantId}&categoryId=${categoryId}`, {
      method: 'DELETE'
    })
  }
}
