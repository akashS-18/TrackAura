import mongoose, { Document, Schema } from 'mongoose';

export interface ICategory extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  colorHex: string;
  icon: string;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    colorHex: { type: String, default: '#EFA3B1' },
    icon: { type: String, default: '📌' },
  },
  { timestamps: true }
);

export default mongoose.model<ICategory>('Category', CategorySchema);
