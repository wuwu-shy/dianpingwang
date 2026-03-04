import mongoose, { Document, Schema } from 'mongoose'

export interface IReview extends Document {
  userId: mongoose.Types.ObjectId
  merchantId: mongoose.Types.ObjectId
  rating: number
  content: string
  images: string[]
  createdAt: Date
  updatedAt: Date
}

const reviewSchema = new Schema<IReview>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    merchantId: {
      type: Schema.Types.ObjectId,
      ref: 'Merchant',
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    content: {
      type: String,
      required: true,
      minlength: 10,
      maxlength: 500
    },
    images: [{
      type: String,
      trim: true
    }]
  },
  {
    timestamps: true
  }
)

reviewSchema.index({ merchantId: 1, createdAt: -1 })
reviewSchema.index({ userId: 1, createdAt: -1 })

export default mongoose.model<IReview>('Review', reviewSchema)