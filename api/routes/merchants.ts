import express, { Request, Response, NextFunction } from 'express'
import { query, body, validationResult } from 'express-validator'
import Merchant from '../models/Merchant'
import mongoose from 'mongoose'
import Review from '../models/Review'
import MerchantCategory from '../models/MerchantCategory'
import { createError } from '../middleware/errorHandler'
import { previewMerchants } from '../seed/seedMerchants'
import { authenticate, isAdmin } from '../middleware/auth'

const router = express.Router()

/**
 * @swagger
 * components:
 *   schemas:
 *     Merchant:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         name:
 *           type: string
 *         category:
 *           type: string
 *         address:
 *           type: string
 *         phone:
 *           type: string
 *         location:
 *           type: object
 *         businessHours:
 *           type: array
 *         avgRating:
 *           type: number
 *         reviewCount:
 *           type: number
 *         createdAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/merchants:
 *   get:
 *     summary: 获取商户列表
 *     tags: [Merchants]
 *     parameters:
 *       - in: query
 *         name: keyword
 *         schema:
 *           type: string
 *         description: 搜索关键词
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: 分类筛选
 *       - in: query
 *         name: location
 *         schema:
 *           type: string
 *         description: 地区筛选
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: 页码
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: 每页数量
 *     responses:
 *       200:
 *         description: 商户列表
 *       400:
 *         description: 请求参数错误
 */
router.get('/',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('categoryId').optional().isMongoId()
  ],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        throw createError('Validation failed', 400)
      }

      const { keyword, category, categoryId, location, page = 1, limit = 20 } = req.query

      const pageNum = parseInt(page as string)
      const limitNum = parseInt(limit as string)
      const skip = (pageNum - 1) * limitNum

      // 构建查询条件
      const query: any = {}
      
      if (keyword) {
        query.$text = { $search: keyword as string }
      }
      
      if (category) {
        query.category = category
      }

      if (categoryId) {
        const relationDocs = await MerchantCategory.find({ categoryId }).select('merchantId').lean()
        const merchantIds = relationDocs.map(item => item.merchantId)
        if (merchantIds.length === 0) {
          return res.json({
            success: true,
            data: {
              merchants: [],
              pagination: {
                page: pageNum,
                limit: limitNum,
                total: 0,
                pages: 0
              }
            }
          })
        }
        query._id = { $in: merchantIds }
      }
      
      if (location) {
        query.address = { $regex: location, $options: 'i' }
      }

      // 优先检查数据库连接状态
      // 如果数据库未连接 (readyState !== 1)，直接返回 Mock 数据，避免请求挂起
      if (mongoose.connection.readyState !== 1) {
        // console.log('Database not connected, using mock data')
        return sendMockData(res, skip, limitNum, keyword as string, category as string, location as string)
      }

      // 尝试从数据库获取数据
      try {
        // 执行查询
        const [merchants, total] = await Promise.all([
          Merchant.find(query)
            .select('-location')
            .sort({ avgRating: -1, reviewCount: -1 })
            .skip(skip)
            .limit(limitNum)
            .maxTimeMS(2000) // 缩短超时时间到 2s
            .lean(),
          Merchant.countDocuments(query).maxTimeMS(2000)
        ])

        return res.json({
          success: true,
          data: {
            merchants,
            pagination: {
              page: pageNum,
              limit: limitNum,
              total,
              pages: Math.ceil(total / limitNum)
            }
          }
        })
      } catch (err) {
        console.warn('Database query failed, falling back to mock data:', err)
        return sendMockData(res, skip, limitNum, keyword as string, category as string, location as string)
      }
    } catch (error) {
      next(error)
    }
  }
)

// 辅助函数：发送 Mock 数据
const sendMockData = (res: Response, skip: number, limit: number, keyword?: string, category?: string, location?: string) => {
  const start = skip
  const end = skip + limit
  
  // 根据关键词过滤 Mock 数据
  let filtered = previewMerchants
  if (keyword) {
    const k = keyword.toLowerCase()
    filtered = filtered.filter(m => m.name.toLowerCase().includes(k) || m.category.toLowerCase().includes(k))
  }
  if (category) {
    filtered = filtered.filter(m => m.category === category)
  }
  if (location) {
    const l = location.toLowerCase()
    filtered = filtered.filter(m => m.address.toLowerCase().includes(l))
  }

  const totalMock = filtered.length
  const sliceMock = filtered.slice(start, end)

  return res.json({
    success: true,
    data: {
      merchants: sliceMock.map((m: any) => ({
        _id: m._id,
        name: m.name,
        category: m.category,
        address: m.address,
        phone: m.phone,
        avgRating: m.avgRating,
        reviewCount: m.reviewCount,
        createdAt: new Date().toISOString()
      })),
      pagination: {
        page: Math.floor(skip / limit) + 1,
        limit: limit,
        total: totalMock,
        pages: Math.ceil(totalMock / limit)
      }
    }
  })
}

/**
 * @swagger
 * /api/merchants/{id}:
 *   get:
 *     summary: 获取商户详情
 *     tags: [Merchants]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 商户ID
 *     responses:
 *       200:
 *         description: 商户详情
 *       404:
 *         description: 商户不存在
 */
router.get('/:id',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // 尝试从数据库获取数据
      try {
        if (mongoose.connection.readyState === 1) {
          const merchant = await Merchant.findById(req.params.id).maxTimeMS(5000)
          
          if (merchant) {
            // 获取最近的评价
            const recentReviews = await Review.find({ merchantId: merchant._id })
              .populate('userId', 'username')
              .sort({ createdAt: -1 })
              .limit(10)
              .maxTimeMS(5000)
              .lean()

            return res.json({
              success: true,
              data: {
                merchant,
                recentReviews: recentReviews.map(review => ({
                  ...review,
                  user: review.userId
                }))
              }
            })
          }
        }
      } catch (err) {
        console.warn('Database query failed, falling back to mock data:', err)
        // 继续执行后续代码，返回 Mock 数据
      }

      // 数据库连接不可用或查询失败时返回预置示例数据
      const mockMerchant = previewMerchants.find(m => m._id === req.params.id)
      if (!mockMerchant) {
        throw createError('Merchant not found', 404)
      }
      return res.json({
        success: true,
        data: {
          merchant: {
            ...mockMerchant,
            _id: mockMerchant._id,
            name: mockMerchant.name,
            category: mockMerchant.category,
            address: mockMerchant.address,
            phone: mockMerchant.phone,
            avgRating: mockMerchant.avgRating,
            reviewCount: mockMerchant.reviewCount,
            location: mockMerchant.location,
            businessHours: mockMerchant.businessHours,
            createdAt: new Date().toISOString()
          },
          recentReviews: []
        }
      })
    } catch (error) {
      next(error)
    }
  }
)

/**
 * @swagger
 * /api/merchants:
 *   post:
 *     summary: 创建商户 (管理员)
 *     tags: [Merchants]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - category
 *               - address
 *               - phone
 *               - location
 *               - businessHours
 *             properties:
 *               name:
 *                 type: string
 *               category:
 *                 type: string
 *               address:
 *                 type: string
 *               phone:
 *                 type: string
 *               location:
 *                 type: object
 *                 properties:
 *                   type:
 *                     type: string
 *                     default: Point
 *                   coordinates:
 *                     type: array
 *                     items:
 *                       type: number
 *               businessHours:
 *                 type: array
 *     responses:
 *       201:
 *         description: 创建成功
 *       403:
 *         description: 无权限
 */
router.post('/',
  authenticate,
  isAdmin,
  [
    body('name').trim().notEmpty(),
    body('category').trim().notEmpty(),
    body('address').trim().notEmpty(),
    body('phone').trim().notEmpty(),
    body('location.type').equals('Point'),
    body('location.coordinates').isArray({ min: 2, max: 2 }),
    body('businessHours').isArray()
  ],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        throw createError('Validation failed', 400)
      }

      if (mongoose.connection.readyState !== 1) {
        throw createError('Database not ready', 503)
      }

      const merchant = new Merchant(req.body)
      await merchant.save()

      res.status(201).json({
        success: true,
        data: merchant
      })
    } catch (error) {
      next(error)
    }
  }
)

/**
 * @swagger
 * /api/merchants/{id}:
 *   put:
 *     summary: 更新商户 (管理员)
 *     tags: [Merchants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Merchant'
 *     responses:
 *       200:
 *         description: 更新成功
 *       404:
 *         description: 商户不存在
 */
router.put('/:id',
  authenticate,
  isAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        throw createError('Database not ready', 503)
      }

      const merchant = await Merchant.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { new: true, runValidators: true }
      )

      if (!merchant) {
        throw createError('Merchant not found', 404)
      }

      res.json({
        success: true,
        data: merchant
      })
    } catch (error) {
      next(error)
    }
  }
)

/**
 * @swagger
 * /api/merchants/{id}:
 *   delete:
 *     summary: 删除商户 (管理员)
 *     tags: [Merchants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: 删除成功
 *       404:
 *         description: 商户不存在
 */
router.delete('/:id',
  authenticate,
  isAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        throw createError('Database not ready', 503)
      }

      const merchant = await Merchant.findByIdAndDelete(req.params.id)

      if (!merchant) {
        throw createError('Merchant not found', 404)
      }

      // 同时删除相关评价
      await Review.deleteMany({ merchantId: merchant._id })
      await MerchantCategory.deleteMany({ merchantId: merchant._id })

      res.json({
        success: true,
        data: { message: 'Merchant deleted successfully' }
      })
    } catch (error) {
      next(error)
    }
  }
)

export default router
