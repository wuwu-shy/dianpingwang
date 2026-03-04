import express, { NextFunction, Request, Response } from 'express'
import { body, query, validationResult } from 'express-validator'
import mongoose from 'mongoose'
import Category from '../models/Category'
import Merchant from '../models/Merchant'
import MerchantCategory from '../models/MerchantCategory'
import { authenticate, isAdmin } from '../middleware/auth'
import { createError } from '../middleware/errorHandler'
import { previewMerchants } from '../seed/seedMerchants'

const router = express.Router()

const BASE_CATEGORIES = ['美食', '购物', '娱乐', '美容', '健身', '教育', '医疗', '酒店']
const FALLBACK_CATEGORY_IDS = [
  '507f1f77bcf86cd799439101',
  '507f1f77bcf86cd799439102',
  '507f1f77bcf86cd799439103',
  '507f1f77bcf86cd799439104',
  '507f1f77bcf86cd799439105',
  '507f1f77bcf86cd799439106',
  '507f1f77bcf86cd799439107',
  '507f1f77bcf86cd799439108'
]
const CATEGORY_NAME_TO_ID = BASE_CATEGORIES.reduce<Record<string, string>>((acc, name, index) => {
  acc[name] = FALLBACK_CATEGORY_IDS[index]
  return acc
}, {})

let fallbackCategories = BASE_CATEGORIES.map((name, index) => ({
  _id: FALLBACK_CATEGORY_IDS[index],
  name,
  parentId: null as string | null,
  level: 1,
  createdAt: new Date().toISOString()
}))
let fallbackRelations = previewMerchants.map((merchant: any) => ({
  _id: `${merchant._id}-${CATEGORY_NAME_TO_ID[merchant.category] || FALLBACK_CATEGORY_IDS[0]}`,
  merchantId: {
    _id: merchant._id,
    name: merchant.name,
    category: merchant.category
  },
  categoryId: {
    _id: CATEGORY_NAME_TO_ID[merchant.category] || FALLBACK_CATEGORY_IDS[0],
    name: merchant.category === '餐饮' ? '美食' : merchant.category === '其他' ? '酒店' : merchant.category,
    level: 1,
    parentId: null
  },
  createdAt: new Date().toISOString()
}))

const isDbReady = () => mongoose.connection.readyState === 1

const ensureDefaults = async () => {
  await Promise.all(
    BASE_CATEGORIES.map(name =>
      Category.updateOne(
        { name, parentId: null },
        { $setOnInsert: { name, parentId: null, level: 1 } },
        { upsert: true }
      )
    )
  )
}

const getDescendantIds = async (categoryId: string): Promise<string[]> => {
  const all = await Category.find().select('_id parentId').lean()
  const childrenMap = new Map<string, string[]>()
  all.forEach(item => {
    const parent = item.parentId ? item.parentId.toString() : ''
    if (!childrenMap.has(parent)) childrenMap.set(parent, [])
    childrenMap.get(parent)!.push(item._id.toString())
  })
  const queue = [categoryId]
  const visited = new Set<string>(queue)
  while (queue.length) {
    const current = queue.shift()!
    const children = childrenMap.get(current) || []
    children.forEach(id => {
      if (!visited.has(id)) {
        visited.add(id)
        queue.push(id)
      }
    })
  }
  return Array.from(visited)
}

const buildCategoryTree = (categories: Array<any>) => {
  const idMap = new Map(categories.map(item => [item._id.toString(), { ...item, children: [] as any[] }]))
  const roots: any[] = []
  idMap.forEach(item => {
    if (item.parentId) {
      const parent = idMap.get(item.parentId.toString())
      if (parent) parent.children.push(item)
    } else {
      roots.push(item)
    }
  })
  return roots
}

router.get(
  '/',
  [query('tree').optional().isBoolean().toBoolean()],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) throw createError('Validation failed', 400)
      if (!isDbReady()) {
        return res.json({ success: true, data: req.query.tree ? buildCategoryTree(fallbackCategories) : fallbackCategories })
      }

      await ensureDefaults()
      const categories = await Category.find().sort({ level: 1, name: 1 }).lean()
      if (req.query.tree) {
        return res.json({ success: true, data: buildCategoryTree(categories) })
      }

      return res.json({ success: true, data: categories })
    } catch (error) {
      next(error)
    }
  }
)

router.post(
  '/',
  authenticate,
  isAdmin,
  [body('name').trim().notEmpty(), body('parentId').optional({ nullable: true }).isString()],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) throw createError('Validation failed', 400)
      if (!isDbReady()) {
        const parent = req.body.parentId ? fallbackCategories.find(item => item._id === req.body.parentId) : null
        const category = {
          _id: new mongoose.Types.ObjectId().toString(),
          name: req.body.name,
          parentId: req.body.parentId || null,
          level: parent ? parent.level + 1 : 1,
          createdAt: new Date().toISOString()
        }
        fallbackCategories = [...fallbackCategories, category]
        return res.status(201).json({ success: true, data: category })
      }

      let level = 1
      if (req.body.parentId) {
        const parent = await Category.findById(req.body.parentId)
        if (!parent) throw createError('Parent category not found', 404)
        level = parent.level + 1
      }

      const category = await Category.create({
        name: req.body.name,
        parentId: req.body.parentId || null,
        level
      })
      return res.status(201).json({ success: true, data: category })
    } catch (error) {
      next(error)
    }
  }
)

router.put(
  '/:id',
  authenticate,
  isAdmin,
  [body('name').optional().trim().notEmpty(), body('parentId').optional({ nullable: true }).isString()],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) throw createError('Validation failed', 400)
      if (!isDbReady()) {
        const target = fallbackCategories.find(item => item._id === req.params.id)
        if (!target) throw createError('Category not found', 404)
        const parent = req.body.parentId ? fallbackCategories.find(item => item._id === req.body.parentId) : null
        target.name = req.body.name || target.name
        target.parentId = req.body.parentId || null
        target.level = parent ? parent.level + 1 : 1
        return res.json({ success: true, data: target })
      }

      const category = await Category.findById(req.params.id)
      if (!category) throw createError('Category not found', 404)

      let level = category.level
      if (Object.prototype.hasOwnProperty.call(req.body, 'parentId')) {
        if (!req.body.parentId) {
          level = 1
        } else {
          const parent = await Category.findById(req.body.parentId)
          if (!parent) throw createError('Parent category not found', 404)
          if (parent._id.toString() === req.params.id) throw createError('Parent category invalid', 400)
          level = parent.level + 1
        }
      }

      const updated = await Category.findByIdAndUpdate(
        req.params.id,
        { $set: { ...req.body, level } },
        { new: true, runValidators: true }
      )
      return res.json({ success: true, data: updated })
    } catch (error) {
      next(error)
    }
  }
)

router.delete('/:id', authenticate, isAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!isDbReady()) {
      const childCount = fallbackCategories.filter(item => item.parentId === req.params.id).length
      const relationCount = fallbackRelations.filter(item => item.categoryId._id === req.params.id).length
      if (childCount > 0) throw createError('Category has child categories', 409)
      if (relationCount > 0) throw createError('Category has merchant relations', 409)
      fallbackCategories = fallbackCategories.filter(item => item._id !== req.params.id)
      return res.json({ success: true, data: { message: 'Category deleted' } })
    }

    const [childCount, relationCount] = await Promise.all([
      Category.countDocuments({ parentId: req.params.id }),
      MerchantCategory.countDocuments({ categoryId: req.params.id })
    ])
    if (childCount > 0) throw createError('Category has child categories', 409)
    if (relationCount > 0) throw createError('Category has merchant relations', 409)

    const deleted = await Category.findByIdAndDelete(req.params.id)
    if (!deleted) throw createError('Category not found', 404)
    return res.json({ success: true, data: { message: 'Category deleted' } })
  } catch (error) {
    next(error)
  }
})

router.get(
  '/relations',
  [query('merchantId').optional().isString(), query('categoryId').optional().isString()],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) throw createError('Validation failed', 400)
      if (!isDbReady()) {
        let data = fallbackRelations
        if (req.query.merchantId) data = data.filter(item => item.merchantId._id === req.query.merchantId)
        if (req.query.categoryId) data = data.filter(item => item.categoryId._id === req.query.categoryId)
        return res.json({ success: true, data })
      }

      const where: any = {}
      if (req.query.merchantId) where.merchantId = req.query.merchantId
      if (req.query.categoryId) where.categoryId = req.query.categoryId

      const relations = await MerchantCategory.find(where)
        .populate('merchantId', 'name category')
        .populate('categoryId', 'name level parentId')
        .sort({ createdAt: -1 })
        .lean()
      return res.json({ success: true, data: relations })
    } catch (error) {
      next(error)
    }
  }
)

router.post(
  '/relations',
  authenticate,
  isAdmin,
  [body('merchantId').trim().notEmpty(), body('categoryId').trim().notEmpty()],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) throw createError('Validation failed', 400)
      if (!isDbReady()) {
        const merchant = previewMerchants.find((item: any) => item._id === req.body.merchantId)
        const category = fallbackCategories.find(item => item._id === req.body.categoryId)
        if (!merchant) throw createError('Merchant not found', 404)
        if (!category) throw createError('Category not found', 404)
        const existed = fallbackRelations.find(
          item => item.merchantId._id === req.body.merchantId && item.categoryId._id === req.body.categoryId
        )
        if (existed) return res.status(201).json({ success: true, data: existed })
        const relation = {
          _id: `${req.body.merchantId}-${req.body.categoryId}`,
          merchantId: { _id: merchant._id, name: merchant.name, category: merchant.category },
          categoryId: { _id: category._id, name: category.name, level: category.level, parentId: category.parentId },
          createdAt: new Date().toISOString()
        }
        fallbackRelations = [relation, ...fallbackRelations]
        return res.status(201).json({ success: true, data: relation })
      }

      const [merchant, category] = await Promise.all([
        Merchant.findById(req.body.merchantId).select('_id'),
        Category.findById(req.body.categoryId).select('_id')
      ])
      if (!merchant) throw createError('Merchant not found', 404)
      if (!category) throw createError('Category not found', 404)

      const relation = await MerchantCategory.findOneAndUpdate(
        { merchantId: req.body.merchantId, categoryId: req.body.categoryId },
        { $setOnInsert: { merchantId: req.body.merchantId, categoryId: req.body.categoryId } },
        { new: true, upsert: true }
      )
      return res.status(201).json({ success: true, data: relation })
    } catch (error) {
      next(error)
    }
  }
)

router.post(
  '/relations/batch',
  authenticate,
  isAdmin,
  [body('merchantId').trim().notEmpty(), body('categoryIds').isArray({ min: 1 })],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) throw createError('Validation failed', 400)
      if (!isDbReady()) {
        const { merchantId, categoryIds } = req.body as { merchantId: string; categoryIds: string[] }
        const merchant = previewMerchants.find((item: any) => item._id === merchantId)
        if (!merchant) throw createError('Merchant not found', 404)
        const uniqueIds = Array.from(new Set(categoryIds))
        const allExist = uniqueIds.every(categoryId => fallbackCategories.some(item => item._id === categoryId))
        if (!allExist) throw createError('Category not found', 404)
        let upsertedCount = 0
        uniqueIds.forEach(categoryId => {
          const existed = fallbackRelations.some(item => item.merchantId._id === merchantId && item.categoryId._id === categoryId)
          if (!existed) {
            const category = fallbackCategories.find(item => item._id === categoryId)!
            fallbackRelations = [
              {
                _id: `${merchantId}-${categoryId}`,
                merchantId: { _id: merchant._id, name: merchant.name, category: merchant.category },
                categoryId: { _id: category._id, name: category.name, level: category.level, parentId: category.parentId },
                createdAt: new Date().toISOString()
              },
              ...fallbackRelations
            ]
            upsertedCount++
          }
        })
        return res.json({
          success: true,
          data: {
            merchantId,
            categoryCount: uniqueIds.length,
            upsertedCount,
            matchedCount: uniqueIds.length - upsertedCount
          }
        })
      }

      const { merchantId, categoryIds } = req.body as { merchantId: string; categoryIds: string[] }
      const merchant = await Merchant.findById(merchantId).select('_id')
      if (!merchant) throw createError('Merchant not found', 404)

      const uniqueIds = Array.from(new Set(categoryIds))
      const categories = await Category.find({ _id: { $in: uniqueIds } }).select('_id').lean()
      if (categories.length !== uniqueIds.length) throw createError('Category not found', 404)

      const operations = uniqueIds.map(categoryId => ({
        updateOne: {
          filter: { merchantId, categoryId },
          update: { $setOnInsert: { merchantId, categoryId } },
          upsert: true
        }
      }))
      const result = await MerchantCategory.bulkWrite(operations, { ordered: false })
      return res.json({
        success: true,
        data: {
          merchantId,
          categoryCount: uniqueIds.length,
          upsertedCount: result.upsertedCount,
          matchedCount: result.matchedCount
        }
      })
    } catch (error) {
      next(error)
    }
  }
)

router.delete(
  '/relations',
  authenticate,
  isAdmin,
  [query('merchantId').isString(), query('categoryId').isString()],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) throw createError('Validation failed', 400)
      if (!isDbReady()) {
        const before = fallbackRelations.length
        fallbackRelations = fallbackRelations.filter(
          item => !(item.merchantId._id === req.query.merchantId && item.categoryId._id === req.query.categoryId)
        )
        if (before === fallbackRelations.length) throw createError('Relation not found', 404)
        return res.json({ success: true, data: { message: 'Relation deleted' } })
      }

      const result = await MerchantCategory.findOneAndDelete({
        merchantId: req.query.merchantId,
        categoryId: req.query.categoryId
      })
      if (!result) throw createError('Relation not found', 404)
      return res.json({ success: true, data: { message: 'Relation deleted' } })
    } catch (error) {
      next(error)
    }
  }
)

router.get(
  '/:id/merchants',
  [query('includeChildren').optional().isBoolean().toBoolean(), query('page').optional().isInt({ min: 1 }), query('limit').optional().isInt({ min: 1, max: 100 })],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) throw createError('Validation failed', 400)
      if (!isDbReady()) {
        const page = parseInt((req.query.page as string) || '1')
        const limit = parseInt((req.query.limit as string) || '20')
        const skip = (page - 1) * limit
        const ids = req.query.includeChildren ? [req.params.id, ...fallbackCategories.filter(item => item.parentId === req.params.id).map(item => item._id)] : [req.params.id]
        const merchantIdSet = new Set(
          fallbackRelations.filter(item => ids.includes(item.categoryId._id)).map(item => item.merchantId._id)
        )
        const merchants = previewMerchants.filter((item: any) => merchantIdSet.has(item._id))
        const paged = merchants.slice(skip, skip + limit)
        return res.json({
          success: true,
          data: {
            merchants: paged,
            pagination: {
              page,
              limit,
              total: merchants.length,
              pages: Math.ceil(merchants.length / limit)
            }
          }
        })
      }

      const page = parseInt((req.query.page as string) || '1')
      const limit = parseInt((req.query.limit as string) || '20')
      const skip = (page - 1) * limit

      const category = await Category.findById(req.params.id).select('_id')
      if (!category) throw createError('Category not found', 404)

      const ids = req.query.includeChildren ? await getDescendantIds(req.params.id) : [req.params.id]
      const relationDocs = await MerchantCategory.find({ categoryId: { $in: ids } }).select('merchantId').lean()
      const merchantIds = relationDocs.map(item => item.merchantId)

      const [merchants, total] = await Promise.all([
        Merchant.find({ _id: { $in: merchantIds } })
          .sort({ avgRating: -1, reviewCount: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Merchant.countDocuments({ _id: { $in: merchantIds } })
      ])

      return res.json({
        success: true,
        data: {
          merchants,
          pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
          }
        }
      })
    } catch (error) {
      next(error)
    }
  }
)

export default router
