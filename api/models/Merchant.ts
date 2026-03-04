import mongoose, { Document, Schema } from 'mongoose'

export interface IMerchant extends Document {
  name: string
  category: string
  address: string
  phone: string
  location: {
    type: string
    coordinates: [number, number] // [longitude, latitude]
  }
  businessHours: Array<{
    day: string
    open: string
    close: string
  }>
  avgRating: number
  reviewCount: number
  createdAt: Date
}

const merchantSchema = new Schema<IMerchant>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      enum: ['餐饮', '购物', '娱乐', '美容', '健身', '教育', '医疗', '其他']
    },
    address: {
      type: String,
      required: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true
      },
      coordinates: {
        type: [Number],
        required: true
      }
    },
    businessHours: [{
      day: {
        type: String,
        required: true,
        enum: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
      },
      open: {
        type: String,
        required: true,
        match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
      },
      close: {
        type: String,
        required: true,
        match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
      }
    }],
    avgRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
)

merchantSchema.index({ location: '2dsphere' })
merchantSchema.index({ category: 1 })
merchantSchema.index({ avgRating: -1 })
merchantSchema.index({ name: 'text', address: 'text' })

export default mongoose.model<IMerchant>('Merchant', merchantSchema)