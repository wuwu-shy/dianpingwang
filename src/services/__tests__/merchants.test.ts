import { merchantsAPI } from '../merchants'
import { apiRequest } from '@/utils/api'

jest.mock('@/utils/api', () => ({
  apiRequest: jest.fn(),
  authRequest: jest.fn()
}))

describe('merchantsAPI.getMerchants 缓存策略', () => {
  beforeEach(() => {
    ;(apiRequest as jest.Mock).mockReset()
    localStorage.clear()
  })

  it('请求成功时写入缓存', async () => {
    ;(apiRequest as jest.Mock).mockResolvedValue({
      success: true,
      data: {
        merchants: [{ _id: '1', name: 'A' }],
        pagination: { page: 1, limit: 6, total: 1, pages: 1 }
      }
    })

    const result = await merchantsAPI.getMerchants({ limit: 6 })

    expect(result.success).toBe(true)
    expect(localStorage.getItem('merchants_cache:/merchants?limit=6')).toBeTruthy()
  })

  it('请求失败时读取缓存返回', async () => {
    localStorage.setItem(
      'merchants_cache:/merchants?limit=6',
      JSON.stringify({
        success: true,
        data: {
          merchants: [{ _id: 'cached', name: '缓存商户' }],
          pagination: { page: 1, limit: 6, total: 1, pages: 1 }
        }
      })
    )
    ;(apiRequest as jest.Mock).mockRejectedValue(new Error('network'))

    const result = await merchantsAPI.getMerchants({ limit: 6 })

    expect(result.data.merchants[0].name).toBe('缓存商户')
  })
})
