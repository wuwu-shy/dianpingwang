import { apiRequest, setAuthToken } from '@/utils/api'

export interface User {
  id: string
  email: string
  username: string
  role?: 'user' | 'admin'
}

export interface AuthResponse {
  success: boolean
  data: {
    userId: string
    token: string
    user: User
  }
}

export interface LoginData {
  email: string
  password: string
}

export interface RegisterData {
  email: string
  username: string
  password: string
}

export const authAPI = {
  login: async (data: LoginData): Promise<AuthResponse> => {
    const response = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data)
    })
    
    if (response.success && response.data.token) {
      setAuthToken(response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
    }
    
    return response
  },

  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    })
    
    if (response.success && response.data.token) {
      setAuthToken(response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
    }
    
    return response
  },

  logout: (): void => {
    setAuthToken(null)
    localStorage.removeItem('user')
  }
}