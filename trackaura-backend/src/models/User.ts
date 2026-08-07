import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  totalXP: number;
  level: number;
  currentStreak: number;
  bestStreak: number;
  themeMode: 'light' | 'dark' | 'system';
  avatar?: string;
  isPremium: boolean;
  plan: 'free' | 'monthly' | 'yearly' | 'student' | 'lifetime';
  premiumExpiresAt?: Date;
  pushSubscriptions: Array<{ endpoint: string; keys: { p256dh: string; auth: string } }>;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    totalXP: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    currentStreak: { type: Number, default: 0 },
    bestStreak: { type: Number, default: 0 },
    themeMode: { type: String, enum: ['light', 'dark', 'system'], default: 'light' },
    avatar: { type: String },
    isPremium: { type: Boolean, default: false },
    plan: { type: String, enum: ['free', 'monthly', 'yearly', 'student', 'lifetime'], default: 'free' },
    premiumExpiresAt: { type: Date },
    pushSubscriptions: { type: [Object], default: [] },
  },
  { timestamps: true }
);

UserSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  const salt = await bcrypt.genSalt(12);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
  next();
});

UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

export default mongoose.model<IUser>('User', UserSchema);
