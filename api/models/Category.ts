import mongoose, { Document, Schema, Types } from 'mongoose'

export interface ICategory extends Document {
  name: string
  parentId?: Types.ObjectId | null
  level: number
  createdAt: Date
}

const categorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    parentId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      default: null
    },
    level: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
)

categorySchema.index({ name: 1, parentId: 1 }, { unique: true })
categorySchema.index({ parentId: 1, level: 1 })

export default mongoose.model<ICategory>('Category', categorySchema)
