import mongoose from 'mongoose'

let ready = false

export const isDbReady = (): boolean => ready

const connectWithRetry = async (retryMs = 5000): Promise<void> => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/local-review'
  try {
    await mongoose.connect(mongoURI)
    ready = true
    console.log('MongoDB connected successfully')
  } catch (error: any) {
    ready = false
    console.error('MongoDB connection error:', error?.message || error)
    console.warn(`Retrying MongoDB connection in ${retryMs / 1000}s...`)
    setTimeout(() => {
      void connectWithRetry(retryMs)
    }, retryMs)
  }
}

export const waitForDbReady = async (): Promise<void> => {
  if (ready) return
  await new Promise<void>((resolve) => {
    mongoose.connection.once('connected', () => {
      ready = true
      resolve()
    })
  })
}

export default connectWithRetry
