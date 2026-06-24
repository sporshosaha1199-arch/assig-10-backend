import { Router } from 'express';
import { DB, hashPassword } from '../db';
import { authenticate } from '../middleware/auth';
import { User } from '../types';

const router = Router();

// PUT /api/users/profile - update current logged in user profile metrics
router.put('/profile', authenticate, async (req: any, res) => {
  const { name, avatar } = req.body;
  const updates: Partial<User> = {};
  
  if (name) updates.name = name;
  if (avatar) updates.avatar = avatar;

  const updated = await DB.updateUser(req.user._id, updates);
  res.json(updated);
});

// POST /api/users/password - change password
router.post('/password', authenticate, async (req: any, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Both current password and new password are required' });
  }

  const users = await DB.getUsers();
  const userRecord = users.find(u => u._id === req.user._id);
  if (!userRecord || userRecord.passwordHash !== hashPassword(currentPassword)) {
    return res.status(400).json({ error: 'Incorrect current password' });
  }

  await DB.updateUser(req.user._id, { passwordHash: hashPassword(newPassword) });
  res.json({ success: true, message: 'Password updated successfully' });
});

// POST /api/users/wishlist - toggle artwork on/off from user wishlist
router.post('/wishlist', authenticate, async (req: any, res) => {
  const { artworkId } = req.body;
  if (!artworkId) return res.status(400).json({ error: 'artworkId is required' });

  const wishlist = req.user.wishlist || [];
  let updatedWishlist = [...wishlist];

  if (wishlist.includes(artworkId)) {
    updatedWishlist = updatedWishlist.filter(id => id !== artworkId);
  } else {
    updatedWishlist.push(artworkId);
  }

  const updated = await DB.updateUser(req.user._id, { wishlist: updatedWishlist });
  res.json(updated);
});

export default router;
