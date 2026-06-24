import mongoose, { Schema } from 'mongoose';
import { User, Artwork, Comment, Transaction } from '../types';

export interface IUserDoc extends User {
  passwordHash: string;
}

export type IArtworkDoc = Artwork;
export type ICommentDoc = Comment;
export type ITransactionDoc = Transaction;

const UserSchema = new Schema<IUserDoc>({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, required: true, enum: ['user', 'artist', 'admin'] },
  subscriptionTier: { type: String, required: true, enum: ['free', 'pro', 'premium'] },
  wishlist: { type: [String], default: [] },
  avatar: { type: String },
  createdAt: { type: String, required: true }
}, { _id: false });

const ArtworkSchema = new Schema<IArtworkDoc>({
  _id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  image: { type: String, required: true },
  artistId: { type: String, required: true },
  artistName: { type: String, required: true },
  createdAt: { type: String, required: true },
  salesCount: { type: Number, required: true, default: 0 },
  status: { type: String, required: true, enum: ['available', 'sold'], default: 'available' }
}, { _id: false });

const CommentSchema = new Schema<ICommentDoc>({
  _id: { type: String, required: true },
  artworkId: { type: String, required: true },
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  comment: { type: String, required: true },
  createdAt: { type: String, required: true }
}, { _id: false });

const TransactionSchema = new Schema<ITransactionDoc>({
  _id: { type: String, required: true },
  type: { type: String, required: true, enum: ['purchase', 'subscription'] },
  userId: { type: String, required: true },
  userEmail: { type: String, required: true },
  artworkId: { type: String },
  artworkTitle: { type: String },
  amount: { type: Number, required: true },
  date: { type: String, required: true },
  subscriptionTier: { type: String }
}, { _id: false });

export const UserModel = mongoose.model<IUserDoc>('User', UserSchema);
export const ArtworkModel = mongoose.model<IArtworkDoc>('Artwork', ArtworkSchema);
export const CommentModel = mongoose.model<ICommentDoc>('Comment', CommentSchema);
export const TransactionModel = mongoose.model<ITransactionDoc>('Transaction', TransactionSchema);
