import { categoriesAPI } from '../categories'
import { apiRequest, authRequest } from '@/utils/api'

jest.mock('@/utils/api', () => ({
  apiRequest: jest.fn(),
  authRequest: jest.fn()
}))

describe('categoriesAPI', () => {
  beforeEach(() => {
    ;(apiRequest as jest.Mock).mockReset()
    ;(authRequest as jest.Mock).mockReset()
  })

  it('loads category tree with tree query', async () => {
    ;(apiRequest as jest.Mock).mockResolvedValue({ success: true, data: [] })
    await categoriesAPI.getCategories(true)
    expect(apiRequest).toHaveBeenCalledWith('/categories?tree=true')
  })

  it('sends batch merchant-category assignment payload', async () => {
    ;(authRequest as jest.Mock).mockResolvedValue({ success: true, data: {} })
    await categoriesAPI.batchAssignRelations({
      merchantId: 'm1',
      categoryIds: ['c1', 'c2']
    })
    expect(authRequest).toHaveBeenCalledWith('/categories/relations/batch', {
      method: 'POST',
      body: JSON.stringify({ merchantId: 'm1', categoryIds: ['c1', 'c2'] })
    })
  })
})
