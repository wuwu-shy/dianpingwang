import request from 'supertest'
import mongoose from 'mongoose'
import app from '../app'
import Category from '../models/Category'
import Merchant from '../models/Merchant'
import MerchantCategory from '../models/MerchantCategory'

jest.mock('../models/Category')
jest.mock('../models/Merchant')
jest.mock('../models/MerchantCategory')
jest.mock('../middleware/auth', () => ({
  authenticate: (req: any, res: any, next: any) => next(),
  isAdmin: (req: any, res: any, next: any) => next()
}))

describe('Category Relations API', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    ;(mongoose.connection as any).readyState = 1
  })

  it('returns category list successfully', async () => {
    ;(Category.updateOne as jest.Mock).mockResolvedValue({})
    ;(Category.find as jest.Mock).mockReturnValue({
      sort: jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue([
          { _id: 'c1', name: '美食', parentId: null, level: 1 }
        ])
      })
    })

    const response = await request(app).get('/api/categories')

    expect(response.status).toBe(200)
    expect(response.body.success).toBe(true)
    expect(response.body.data[0].name).toBe('美食')
  })

  it('supports batch relation assignment and deduplicates category ids', async () => {
    ;(Merchant.findById as jest.Mock).mockResolvedValue({ _id: 'm1' })
    ;(Category.find as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue([{ _id: 'c1' }, { _id: 'c2' }])
      })
    })
    ;(MerchantCategory.bulkWrite as jest.Mock).mockResolvedValue({
      upsertedCount: 2,
      matchedCount: 0
    })

    const response = await request(app)
      .post('/api/categories/relations/batch')
      .send({ merchantId: '507f1f77bcf86cd799439011', categoryIds: ['507f1f77bcf86cd799439021', '507f1f77bcf86cd799439021', '507f1f77bcf86cd799439022'] })

    expect(response.status).toBe(200)
    expect(response.body.success).toBe(true)
    const operations = (MerchantCategory.bulkWrite as jest.Mock).mock.calls[0][0]
    expect(operations).toHaveLength(2)
    expect(response.body.data.categoryCount).toBe(2)
  })
})
