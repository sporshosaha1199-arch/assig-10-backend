export type UserRole = 'user' | 'artist' | 'admin';
export type SubscriptionTier = 'free' | 'pro' | 'premium';
export type ArtworkStatus = 'available' | 'sold';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  subscriptionTier: SubscriptionTier;
  wishlist: string[]; // List of artwork IDs
  avatar?: string;
  createdAt: string;
}

export interface Artwork {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  image: string;
  artistId: string;
  artistName: string;
  createdAt: string;
  salesCount: number;
  status: ArtworkStatus;
}

export interface Comment {
  _id: string;
  artworkId: string;
  userId: string;
  userName: string;
  comment: string;
  createdAt: string;
}

export interface Transaction {
  _id: string;
  type: 'purchase' | 'subscription';
  userId: string;
  userEmail: string;
  artworkId?: string;
  artworkTitle?: string;
  amount: number;
  date: string;
  subscriptionTier?: SubscriptionTier;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface AnalyticsSummary {
  totalUsers: number;
  totalArtists: number;
  totalArtworksSold: number;
  totalRevenue: number;
  salesHistory: { date: string; amount: number }[];
  categoryDistribution: { name: string; value: number }[];
}
