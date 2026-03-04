import express, { Request, Response, NextFunction } from 'express'
import { body, validationResult } from 'express-validator'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import Review from '../models/Review'
import Merchant from '../models/Merchant'
import { authenticate, AuthRequest } from '../middleware/auth'
import { createError } from '../middleware/errorHandler'
import { uploadLimiter } from '../middleware/rateLimiter'

const router = express.Router()

// 确保上传目录存在
const uploadDir = 'uploads/reviews'
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

// 配置multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`)
  }
})

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('Only JPEG, PNG and WebP images are allowed'))
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
})

/**
 * @swagger
 * components:
 *   schemas:
 *     Review:
 *       type: object
 *       required:
 *         - merchantId
 *         - rating
 *         - content
 *       properties:
 *         merchantId:
 *           type: string
 *         rating:
 *           type: number
 *           minimum: 1
 *           maximum: 5
 *         content:
 *           type: string
 *           minLength: 10
 *           maxLength: 500
 *         images:
 *           type: array
 *           items:
 *             type: string
 */

/**
 * @swagger
 * /api/reviews:
 *   post:
 *     summary: 提交评价
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - merchantId
 *               - rating
 *               - content
 *             properties:
 *               merchantId:
 *                 type: string
 *               rating:
 *                 type: number
 *               content:
 *                 type: string
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: 评价提交成功
 *       400:
 *         description: 请求参数错误
 *       401:
 *         description: 未授权
 *       404:
 *         description: 商户不存在
 */
router.post('/',
  authenticate,
  uploadLimiter,
  upload.array('images', 6),
  [
    body('merchantId').isMongoId(),
    body('rating').isInt({ min: 1, max: 5 }),
    body('content').isLength({ min: 10, max: 500 })
  ],
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        throw createError('Validation failed', 400)
      }

      const { merchantId, rating, content } = req.body
      const userId = req.user!.userId

      // 检查商户是否存在
      const merchant = await Merchant.findById(merchantId)
      if (!merchant) {
        throw createError('Merchant not found', 404)
      }

      // 检查用户是否已经评价过
      const existingReview = await Review.findOne({ userId, merchantId })
      if (existingReview) {
        throw createError('You have already reviewed this merchant', 400)
      }

      // 处理上传的图片
      const images = (req.files as Express.Multer.File[] || []).map(file => 
        `/uploads/reviews/${file.filename}`
      )

      // 创建评价
      const review = new Review({
        userId,
        merchantId,
        rating: parseInt(rating),
        content,
        images
      })

      await review.save()

      // 更新商户的评分和评价数量
      const reviews = await Review.find({ merchantId })
      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0)
      const avgRating = totalRating / reviews.length

      await Merchant.findByIdAndUpdate(merchantId, {
        avgRating: Math.round(avgRating * 10) / 10, // 保留一位小数
        reviewCount: reviews.length
      })

      res.status(201).json({
        success: true,
        data: {
          review: {
            id: review._id,
            rating: review.rating,
            content: review.content,
            images: review.images,
            createdAt: review.createdAt
          }
        }
      })
    } catch (error) {
      next(error)
    }
  }
)

/**
 * @swagger
 * /api/reviews/my-reviews:
 *   get:
 *     summary: 获取当前用户的评价列表
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 评价列表
 *       401:
 *         description: 未授权
 */
router.get('/my-reviews',
  authenticate,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId

      const reviews = await Review.find({ userId })
        .populate('merchantId', 'name category address')
        .sort({ createdAt: -1 })
        .lean()

      const formattedReviews = reviews.map(review => ({
        id: review._id,
        rating: review.rating,
        content: review.content,
        images: review.images,
        createdAt: review.createdAt,
        merchant: review.merchantId
      }))

      res.json({
        success: true,
        data: {
          reviews: formattedReviews
        }
      })
    } catch (error) {
      next(error)
    }
  }
)

/**
 * @swagger
 * /api/reviews/{id}:
 *   delete:
 *     summary: 删除评价
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 评价ID
 *     responses:
 *       200:
 *         description: 删除成功
 *       401:
 *         description: 未授权
 *       403:
 *         description: 无权删除
 *       404:
 *         description: 评价不存在
 */
router.delete('/:id',
  authenticate,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId
      const reviewId = req.params.id

      const review = await Review.findById(reviewId)
      if (!review) {
        throw createError('Review not found', 404)
      }

      // 检查是否是评价的所有者
      if (review.userId.toString() !== userId) {
        throw createError('You can only delete your own reviews', 403)
      }

      const merchantId = review.merchantId
      await Review.findByIdAndDelete(reviewId)

      // 更新商户的评分和评价数量
      const reviews = await Review.find({ merchantId })
      const reviewCount = reviews.length
      const avgRating = reviewCount > 0 
        ? Math.round(reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount * 10) / 10
        : 0

      await Merchant.findByIdAndUpdate(merchantId, {
        avgRating,
        reviewCount
      })

      res.json({
        success: true,
        message: 'Review deleted successfully'
      })
    } catch (error) {
      next(error)
    }
  }
)

export default router