import express, { Application } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import { generalLimiter } from './middleware/rateLimiter'
import { errorHandler, notFound } from './middleware/errorHandler'
import authRoutes from './routes/auth'
import merchantRoutes from './routes/merchants'
import categoryRoutes from './routes/categories'
import reviewRoutes from './routes/reviews'
import swaggerUi from 'swagger-ui-express'
import swaggerJsdoc from 'swagger-jsdoc'
import path from 'path'
import { fileURLToPath } from 'url'

dotenv.config()

const app: Application = express()

// 安全中间件
app.use(helmet())

// CORS配置（开发环境允许本地任意端口，生产使用 FRONTEND_URL）
const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173'
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true)
    const isLocal = /^http:\/\/(localhost|127\.0\.0\.1):\d{4,5}$/i.test(origin)
    if (origin === allowedOrigin || isLocal) {
      return callback(null, true)
    }
    return callback(new Error('Not allowed by CORS'))
  },
  credentials: true,
  optionsSuccessStatus: 200
}))
app.options('*', cors())

// 速率限制
app.use(generalLimiter)

// 解析请求体
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// 静态文件服务
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

// Swagger文档配置
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: '本地生活服务评价网站 API',
      version: '1.0.0',
      description: '本地商户评价系统API文档'
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: '开发服务器'
      }
    ]
  },
  apis: ['./api/routes/*.ts']
}

const specs = swaggerJsdoc(swaggerOptions)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs))

// API路由
app.use('/api/auth', authRoutes)
app.use('/api/merchants', merchantRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/reviews', reviewRoutes)

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running', timestamp: new Date().toISOString() })
})

// 404处理
app.use(notFound)

// 错误处理
app.use(errorHandler)

export default app
