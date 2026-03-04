const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
const REQUEST_TIMEOUT_MS = 1200
const GET_RETRY_COUNT = 1

export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`
  const isGet = (options.method || 'GET').toUpperCase() === 'GET'
  const retries = isGet ? GET_RETRY_COUNT : 0
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  }
  let lastError: Error | null = null

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
    try {
      const response = await fetch(url, {
        ...config,
        signal: controller.signal
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: '请求失败' }))
        throw new ApiError(response.status, error.message || '请求失败')
      }

      return response.json()
    } catch (error) {
      lastError = error as Error
      if (attempt === retries) {
        if ((error as Error).name === 'AbortError') {
          throw new ApiError(408, '请求超时，请稍后重试')
        }
        throw error
      }
      await new Promise(resolve => setTimeout(resolve, 120))
    } finally {
      clearTimeout(timeout)
    }
  }
  throw lastError || new ApiError(500, '请求失败')
}

export function setAuthToken(token: string | null) {
  if (token) {
    localStorage.setItem('token', token)
  } else {
    localStorage.removeItem('token')
  }
}

export function getAuthToken(): string | null {
  return localStorage.getItem('token')
}

export function authRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken()
  
  return apiRequest<T>(endpoint, {
    ...options,
    headers: {
      ...options.headers,
      ...(token && { Authorization: `Bearer ${token}` })
    }
  })
}
