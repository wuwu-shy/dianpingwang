import dotenv from 'dotenv'
import app from './app'
import connectDB, { waitForDbReady } from './config/database'
import { seedMerchants } from './seed/seedMerchants'
import { seedAdmin } from './seed/seedUsers'

dotenv.config()

const PORT = process.env.PORT || 3000

// 连接数据库（带重试）
connectDB()

// 启动服务器
const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
  console.log(`API Documentation available at http://localhost:${PORT}/api-docs`)
})

// 数据库就绪后进行初始化种子数据
;(async () => {
  await waitForDbReady()
  try {
    await Promise.all([
      seedMerchants(),
      seedAdmin()
    ])
  } catch (err) {
    console.warn('Seed data failed:', (err as any)?.message || err)
  }
})()

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server')
  server.close(() => {
    console.log('HTTP server closed')
  })
})

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server')
  server.close(() => {
    console.log('HTTP server closed')
  })
})
