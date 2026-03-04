import mongoose, { Document, Schema, Types } from 'mongoose'

export interface IMerchantCategory extends Document {
  merchantId: Types.ObjectId
  categoryId: Types.ObjectId
  createdAt: Date
}

const merchantCategorySchema = new Schema<IMerchantCategory>(
  {
    merchantId: {
      type: Schema.Types.ObjectId,
      ref: 'Merchant',
      required: true
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
)

merchantCategorySchema.index({ merchantId: 1, categoryId: 1 }, { unique: true })
merchantCategorySchema.index({ categoryId: 1, merchantId: 1 })

export default mongoose.model<IMerchantCategory>('MerchantCategory', merchantCategorySchema)
