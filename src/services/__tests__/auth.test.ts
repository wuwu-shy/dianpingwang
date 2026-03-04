import { authAPI } from '../auth'

// Mock the API utils
jest.mock('@/utils/api', () => ({
  apiRequest: jest.fn(),
  setAuthToken: jest.fn(),
  getAuthToken: jest.fn()
}))

describe('authAPI', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    localStorage.clear()
  })

  describe('login', () => {
    it('should login successfully and store token', async () => {
      const mockResponse = {
        success: true,
        data: {
          userId: '123',
          token: 'mock-token',
          user: {
            id: '123',
            email: 'test@example.com',
            username: 'testuser'
          }
        }
      }

      const { apiRequest, setAuthToken } = require('@/utils/api')
      apiRequest.mockResolvedValue(mockResponse)

      const result = await authAPI.login({
        email: 'test@example.com',
        password: 'password123'
      })

      expect(apiRequest).toHaveBeenCalledWith('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'password123'
        })
      })

      expect(setAuthToken).toHaveBeenCalledWith('mock-token')
      expect(localStorage.getItem('user')).toBe(JSON.stringify(mockResponse.data.user))
      expect(result).toEqual(mockResponse)
    })

    it('should handle login failure', async () => {
      const mockError = new Error('Invalid credentials')
      const { apiRequest } = require('@/utils/api')
      apiRequest.mockRejectedValue(mockError)

      await expect(authAPI.login({
        email: 'test@example.com',
        password: 'wrongpassword'
      })).rejects.toThrow(mockError)
    })
  })

  describe('register', () => {
    it('should register successfully and store token', async () => {
      const mockResponse = {
        success: true,
        data: {
          userId: '456',
          token: 'new-token',
          user: {
            id: '456',
            email: 'newuser@example.com',
            username: 'newuser'
          }
        }
      }

      const { apiRequest, setAuthToken } = require('@/utils/api')
      apiRequest.mockResolvedValue(mockResponse)

      const result = await authAPI.register({
        email: 'newuser@example.com',
        username: 'newuser',
        password: 'newpassword123'
      })

      expect(apiRequest).toHaveBeenCalledWith('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email: 'newuser@example.com',
          username: 'newuser',
          password: 'newpassword123'
        })
      })

      expect(setAuthToken).toHaveBeenCalledWith('new-token')
      expect(localStorage.getItem('user')).toBe(JSON.stringify(mockResponse.data.user))
      expect(result).toEqual(mockResponse)
    })
  })

  describe('logout', () => {
    it('should clear token and user data', () => {
      localStorage.setItem('user', JSON.stringify({ id: '123' }))
      const { setAuthToken } = require('@/utils/api')

      authAPI.logout()

      expect(setAuthToken).toHaveBeenCalledWith(null)
      expect(localStorage.getItem('user')).toBeNull()
    })
  })
})