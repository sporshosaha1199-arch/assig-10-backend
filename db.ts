import mongoose from 'mongoose';
import crypto from 'crypto';
import { User, Artwork, Comment, Transaction } from './types';
import { UserModel, ArtworkModel, CommentModel, TransactionModel } from './models';

// The user's provided MongoDB connection string
const DEFAULT_MONGODB_URI = 'mongodb+srv://dubo:dubo123456@cluster0.mtzgbgu.mongodb.net/?appName=Cluster0';
const MONGODB_URI = process.env.MONGODB_URI || DEFAULT_MONGODB_URI;

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Initial seed data
const adminEmail = (process.env.ADMIN_EMAIL || 'admin@arthub.com').toLowerCase();
const adminPassword = process.env.AD_PASS || 'Admin@123';
const defaultAdminPasswordHash = hashPassword(adminPassword);
const defaultUserPasswordHash = hashPassword('buyer123');
const defaultArtistPasswordHash = hashPassword('artist123');

const INITIAL_USERS = [
  {
    _id: 'user_admin',
    name: 'ArtHub Administrator',
    email: adminEmail,
    passwordHash: defaultAdminPasswordHash,
    role: 'admin',
    subscriptionTier: 'premium',
    wishlist: [],
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date('2026-01-01').toISOString(),
  },
  {
    _id: 'user_artist_elena',
    name: 'Elena Rostova',
    email: 'elena@arthub.com',
    passwordHash: defaultArtistPasswordHash,
    role: 'artist',
    subscriptionTier: 'pro',
    wishlist: [],
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date('2026-02-15').toISOString(),
  },
  {
    _id: 'user_artist_marcus',
    name: 'Marcus Vance',
    email: 'marcus@arthub.com',
    passwordHash: defaultArtistPasswordHash,
    role: 'artist',
    subscriptionTier: 'premium',
    wishlist: [],
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date('2026-03-10').toISOString(),
  },
  {
    _id: 'user_artist_sora',
    name: 'Sora Takahashi',
    email: 'sora@arthub.com',
    passwordHash: defaultArtistPasswordHash,
    role: 'artist',
    subscriptionTier: 'free',
    wishlist: [],
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date('2026-04-01').toISOString(),
  },
  {
    _id: 'user_buyer_alice',
    name: 'Alice Johnson',
    email: 'alice@arthub.com',
    passwordHash: defaultUserPasswordHash,
    role: 'user',
    subscriptionTier: 'free',
    wishlist: [],
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    createdAt: new Date('2026-05-02').toISOString(),
  },
];

const INITIAL_ARTWORKS = [
  {
    _id: 'artwork_1',
    title: 'Neon Resonance',
    description: 'An immersive explorations of cyberpunk aesthetic and vibrant cyan-magenta light waves. Explores modern architectural interactions with synthetic atmosphere.',
    price: 249.99,
    category: 'Digital',
    image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=800&auto=format&fit=crop&q=80',
    artistId: 'user_artist_elena',
    artistName: 'Elena Rostova',
    createdAt: new Date('2026-06-01T10:00:00Z').toISOString(),
    salesCount: 1,
    status: 'sold',
  },
  {
    _id: 'artwork_2',
    title: 'Whispers of Clay',
    description: 'A study in organic textures, terracotta curves, and contemporary architectural structure. Ideal for tranquil, earth-toned spaces.',
    price: 680.00,
    category: 'Sculpture',
    image: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=800&auto=format&fit=crop&q=80',
    artistId: 'user_artist_marcus',
    artistName: 'Marcus Vance',
    createdAt: new Date('2026-06-03T11:30:00Z').toISOString(),
    salesCount: 0,
    status: 'available',
  },
  {
    _id: 'artwork_3',
    title: 'Shattered Light',
    description: 'Expressive palette knife strokes capturing the reflection of sunlight off fragmented marine ice. A powerful visual display of dynamic texture.',
    price: 1250.00,
    category: 'Painting',
    image: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=800&auto=format&fit=crop&q=80',
    artistId: 'user_artist_marcus',
    artistName: 'Marcus Vance',
    createdAt: new Date('2026-06-05T14:15:00Z').toISOString(),
    salesCount: 1,
    status: 'sold',
  },
  {
    _id: 'artwork_4',
    title: 'Ethereal Echoes',
    description: 'A fluid dreamscape merging surreal cloud structures with soft abstract pastel geometric frames. Generates a quiet, infinite space.',
    price: 180.00,
    category: 'Digital',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
    artistId: 'user_artist_elena',
    artistName: 'Elena Rostova',
    createdAt: new Date('2026-06-08T09:45:00Z').toISOString(),
    salesCount: 0,
    status: 'available',
  },
  {
    _id: 'artwork_5',
    title: 'Metropolitan Flow',
    description: 'Long-exposure urban nightscapes capturing the steady kinetic stream of light in a bustling metropolis. Printed on premium brushed aluminum.',
    price: 450.00,
    category: 'Photography',
    image: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=800&auto=format&fit=crop&q=80',
    artistId: 'user_artist_sora',
    artistName: 'Sora Takahashi',
    createdAt: new Date('2026-06-10T16:20:00Z').toISOString(),
    salesCount: 0,
    status: 'available',
  },
  {
    _id: 'artwork_6',
    title: 'Gilded Horizon',
    description: 'Gold leaf and rich acrylic textures capturing a layered sunset. Perfect as a high-contrast focal point in modern minimalist interiors.',
    price: 950.00,
    category: 'Painting',
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800&auto=format&fit=crop&q=80',
    artistId: 'user_artist_elena',
    artistName: 'Elena Rostova',
    createdAt: new Date('2026-06-12T13:00:00Z').toISOString(),
    salesCount: 0,
    status: 'available',
  },
  {
    _id: 'artwork_7',
    title: 'Geometric Soul',
    description: 'A carved stone modernist block exploring negative space and architectural curves. Handcrafted over an eight-month period.',
    price: 1850.00,
    category: 'Sculpture',
    image: 'https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?w=800&auto=format&fit=crop&q=80',
    artistId: 'user_artist_marcus',
    artistName: 'Marcus Vance',
    createdAt: new Date('2026-06-14T11:10:00Z').toISOString(),
    salesCount: 0,
    status: 'available',
  },
  {
    _id: 'artwork_8',
    title: 'Verdant Solitude',
    description: 'An atmospheric landscape painting capturing deep misty forests in Oregon. Soft brushwork invokes a powerful, quiet isolation.',
    price: 750.00,
    category: 'Painting',
    image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&auto=format&fit=crop&q=80',
    artistId: 'user_artist_sora',
    artistName: 'Sora Takahashi',
    createdAt: new Date('2026-06-15T09:00:00Z').toISOString(),
    salesCount: 0,
    status: 'available',
  }
];

const INITIAL_COMMENTS = [
  {
    _id: 'comment_1',
    artworkId: 'artwork_1',
    userId: 'user_buyer_alice',
    userName: 'Alice Johnson',
    comment: 'This neon color schema is absolutely gorgeous. Highly energetic design and stunning details!',
    createdAt: new Date('2026-06-02T14:30:00Z').toISOString(),
  },
  {
    _id: 'comment_2',
    artworkId: 'artwork_3',
    userId: 'user_admin',
    userName: 'ArtHub Administrator',
    comment: 'A masterpiece. The textured depth is incredibly clear and captures marine landscapes flawlessly.',
    createdAt: new Date('2026-06-06T10:00:00Z').toISOString(),
  }
];

const INITIAL_TRANSACTIONS = [
  {
    _id: 'trans_1',
    type: 'purchase',
    userId: 'user_buyer_alice',
    userEmail: 'alice@arthub.com',
    artworkId: 'artwork_1',
    artworkTitle: 'Neon Resonance',
    amount: 249.99,
    date: new Date('2026-06-02T13:00:00Z').toISOString(),
  },
  {
    _id: 'trans_2',
    type: 'purchase',
    userId: 'user_admin',
    userEmail: 'admin@arthub.com',
    artworkId: 'artwork_3',
    artworkTitle: 'Shattered Light',
    amount: 1250.00,
    date: new Date('2026-06-06T09:15:00Z').toISOString(),
  },
  {
    _id: 'trans_sub_1',
    type: 'subscription',
    userId: 'user_artist_elena',
    userEmail: 'elena@arthub.com',
    amount: 9.99,
    subscriptionTier: 'pro',
    date: new Date('2026-06-01T08:00:00Z').toISOString(),
  },
  {
    _id: 'trans_sub_2',
    type: 'subscription',
    userId: 'user_artist_marcus',
    userEmail: 'marcus@arthub.com',
    amount: 19.99,
    subscriptionTier: 'premium',
    date: new Date('2026-06-01T09:00:00Z').toISOString(),
  }
];

export async function connectDB() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Successfully connected to MongoDB Cluster!');

    // Check if seeding is needed
    const userCount = await UserModel.countDocuments();
    if (userCount === 0) {
      console.log('Database empty. Seeding initial data...');
      await UserModel.insertMany(INITIAL_USERS as any[]);
      await ArtworkModel.insertMany(INITIAL_ARTWORKS as any[]);
      await CommentModel.insertMany(INITIAL_COMMENTS as any[]);
      await TransactionModel.insertMany(INITIAL_TRANSACTIONS as any[]);
      console.log('Seeding completed successfully!');
    } else {
      // Database already has users, but let's make sure the current admin credentials from env are synced
      const adminEmailEnv = process.env.ADMIN_EMAIL;
      const adminPassEnv = process.env.AD_PASS;
      if (adminEmailEnv && adminPassEnv) {
        const adminEmailLower = adminEmailEnv.toLowerCase();
        console.log(`Syncing configured admin user in existing database: ${adminEmailLower}`);
        const existingAdmin = await UserModel.findOne({ email: adminEmailLower });
        if (existingAdmin) {
          existingAdmin.passwordHash = hashPassword(adminPassEnv);
          existingAdmin.role = 'admin';
          await existingAdmin.save();
          console.log(`Successfully synced existing admin password and role.`);
        } else {
          // If the admin email was changed to a completely new one, create it
          const newAdmin = new UserModel({
            _id: 'user_admin_env_' + Math.random().toString(36).substr(2, 5),
            name: 'ArtHub Administrator',
            email: adminEmailLower,
            passwordHash: hashPassword(adminPassEnv),
            role: 'admin',
            subscriptionTier: 'premium',
            wishlist: [],
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
            createdAt: new Date().toISOString(),
          });
          await newAdmin.save();
          console.log(`Successfully created new admin user from env: ${adminEmailLower}`);
        }
      }
    }
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
  }
}

export class DB {
  // --- Users ---
  static async getUsers() {
    return await (UserModel.find() as any).lean() as any[];
  }

  static async findUserByEmail(email: string) {
    return await (UserModel.findOne({ email: email.toLowerCase() }) as any).lean() as any;
  }

  static async findUserById(id: string) {
    return await (UserModel.findOne({ _id: id }) as any).lean() as any;
  }

  static async createUser(user: User & { passwordHash: string }) {
    const newUser = new UserModel(user);
    await newUser.save();
    return newUser.toObject() as any;
  }

  static async updateUser(id: string, updates: Partial<User & { passwordHash: string }>) {
    const updated = await (UserModel.findOneAndUpdate({ _id: id }, { $set: updates }, { new: true }) as any).lean() as any;
    if (updated && updates.name) {
      // Ensure artist status on artworks is updated too if name changed
      await ArtworkModel.updateMany({ artistId: id }, { $set: { artistName: updates.name } });
    }
    return updated;
  }

  // --- Artworks ---
  static async getArtworks() {
    return await (ArtworkModel.find() as any).lean() as any[];
  }

  static async findArtworkById(id: string) {
    return await (ArtworkModel.findOne({ _id: id }) as any).lean() as any;
  }

  static async createArtwork(artwork: Artwork) {
    const newArtwork = new ArtworkModel(artwork);
    await newArtwork.save();
    return newArtwork.toObject() as any;
  }

  static async updateArtwork(id: string, updates: Partial<Artwork>) {
    return await (ArtworkModel.findOneAndUpdate({ _id: id }, { $set: updates }, { new: true }) as any).lean() as any;
  }

  static async deleteArtwork(id: string) {
    await ArtworkModel.deleteOne({ _id: id });
    await CommentModel.deleteMany({ artworkId: id }); // Cascading comments delete
    return true;
  }

  // --- Comments ---
  static async getComments() {
    return await (CommentModel.find() as any).lean() as any[];
  }

  static async getCommentsByArtwork(artworkId: string) {
    return await (CommentModel.find({ artworkId }) as any).lean() as any[];
  }

  static async createComment(comment: Comment) {
    const newComment = new CommentModel(comment);
    await newComment.save();
    return newComment.toObject() as any;
  }

  static async updateComment(id: string, newText: string, userId: string) {
    return await (CommentModel.findOneAndUpdate(
      { _id: id, userId },
      { $set: { comment: newText, createdAt: new Date().toISOString() } },
      { new: true }
    ) as any).lean() as any;
  }

  static async deleteComment(id: string, userId: string) {
    const res = await CommentModel.deleteOne({ _id: id, userId });
    return res.deletedCount > 0;
  }

  // --- Transactions ---
  static async getTransactions() {
    return await (TransactionModel.find() as any).lean() as any[];
  }

  static async createTransaction(transaction: Transaction) {
    const newTransaction = new TransactionModel(transaction);
    await newTransaction.save();
    return newTransaction.toObject() as any;
  }
}
