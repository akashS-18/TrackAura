import mongoose, { Document, Schema } from 'mongoose';

export interface IFriendship extends Document {
  requesterId: mongoose.Types.ObjectId;
  recipientId: mongoose.Types.ObjectId;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: Date;
  updatedAt: Date;
}

const FriendshipSchema = new Schema<IFriendship>(
  {
    requesterId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    recipientId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
  },
  { timestamps: true }
);

// Prevent duplicate friend requests between same users
FriendshipSchema.index({ requesterId: 1, recipientId: 1 }, { unique: true });

export default mongoose.model<IFriendship>('Friendship', FriendshipSchema);
