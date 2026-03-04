import express, { Request, Response, NextFunction } from 'express'
import { body, validationResult } from 'express-validator'
import mongoose from 'mongoose'
import User from '../models/User'
import { generateToken } from '../utils/jwt'
import { createError } from '../middleware/errorHandler'
import { authLimiter } from '../middleware/rateLimiter'

const router = express.Router()

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - email
 *         - username
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         username:
 *           type: string
 *         password:
 *           type: string
 *           minLength: 6
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: 用户注册
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - username
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *                 minLength: 6
 *     responses:
 *       201:
 *         description: 注册成功
 *       400:
 *         description: 请求参数错误
 *       409:
 *         description: 邮箱已存在
 */
router.post('/register',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('username').trim().isLength({ min: 2, max: 50 }),
    body('password').isLength({ min: 6, max: 20 })
  ],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        throw createError('Validation failed', 400)
      }

      const { email, username, password } = req.body

      // 检查邮箱是否已存在
      const existingUser = await User.findOne({ email })
      if (existingUser) {
        throw createError('Email already exists', 409)
      }

      // 创建新用户
      const user = new User({
        email,
        username,
        passwordHash: password // 将在pre-save钩子中加密
      })

      await user.save()

      // 生成JWT token
      const token = generateToken({
        userId: user._id.toString(),
        email: user.email,
        username: user.username,
        role: user.role
      })

      res.status(201).json({
        success: true,
        data: {
          userId: user._id,
          token,
          user: {
            id: user._id,
            email: user.email,
            username: user.username,
            role: user.role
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
 * /api/auth/login:
 *   post:
 *     summary: 用户登录
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: 登录成功
 *       401:
 *         description: 邮箱或密码错误
 *       400:
 *         description: 请求参数错误
 */
router.post('/login',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').exists()
  ],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        throw createError('Validation failed', 400)
      }

      const { email, password } = req.body

      // 数据库就绪检查
      if (mongoose.connection.readyState !== 1) {
        // Mock 管理员登录
        if (email === 'admin@example.com' && password === 'admin123') {
          const mockToken = generateToken({
            userId: 'mock-admin-id',
            email: 'admin@example.com',
            username: 'Administrator',
            role: 'admin'
          })
          
          return res.json({
            success: true,
            data: {
              userId: 'mock-admin-id',
              token: mockToken,
              user: {
                id: 'mock-admin-id',
                email: 'admin@example.com',
                username: 'Administrator',
                role: 'admin'
              }
            }
          })
        }
        
        throw createError('Database not ready', 503)
      }

      // 查找用户
      let user = null;
      try {
        user = await User.findOne({ email }).maxTimeMS(5000)
      } catch (err) {
        if (mongoose.connection.readyState !== 1) {
          throw createError('Database not ready', 503)
        }
        throw err
      }
      
      if (!user) {
        throw createError('Invalid email or password', 401)
      }

      // 验证密码
      const isPasswordValid = await user.comparePassword(password)
      if (!isPasswordValid) {
        throw createError('Invalid email or password', 401)
      }

      // 生成JWT token
      const token = generateToken({
        userId: user._id.toString(),
        email: user.email,
        username: user.username,
        role: user.role
      })

      res.json({
        success: true,
        data: {
          userId: user._id,
          token,
          user: {
            id: user._id,
            email: user.email,
            username: user.username,
            role: user.role
          }
        }
      })
    } catch (error) {
      next(error)
    }
  }
)

export default router