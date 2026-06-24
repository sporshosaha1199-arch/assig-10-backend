import { Router } from 'express';
import { DB } from '../db';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

// GET /api/admin/users - list administrative users (admin only)
router.get('/users', authenticate, requireRole(['admin']), async (req, res) => {
  const usersRaw = await DB.getUsers();
  const users = usersRaw.map(u => {
    const { passwordHash, ...rest } = u;
    return rest;
  });
  res.json(users);
});

// PUT /api/admin/users/:userId/role - alter user groups (admin only)
router.put('/users/:userId/role', authenticate, requireRole(['admin']), async (req: any, res) => {
  const { role } = req.body;
  if (!role || !['user', 'artist', 'admin'].includes(role)) {
    return res.status(400).json({ error: 'Invalid group role' });
  }

  const updated = await DB.updateUser(req.params.userId, { role });
  if (!updated) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json(updated);
});

// GET /api/admin/analytics - compute analytical stats, sales history, and category counts (admin only)
router.get('/analytics', authenticate, requireRole(['admin']), async (req, res) => {
  const users = await DB.getUsers();
  const artworks = await DB.getArtworks();
  const transactions = await DB.getTransactions();

  const totalUsers = users.length;
  const totalArtists = users.filter(u => u.role === 'artist').length;
  const purchaseTransactions = transactions.filter(t => t.type === 'purchase');
  const totalArtworksSold = purchaseTransactions.length;
  
  const totalRevenue = transactions.reduce((sum, t) => sum + t.amount, 0);

  // Group purchases by date for Sales Chart
  const salesByDate: Record<string, number> = {};
  transactions.forEach(t => {
    const d = t.date.substring(0, 10); // YYYY-MM-DD
    salesByDate[d] = (salesByDate[d] || 0) + t.amount;
  });
  const salesHistory = Object.keys(salesByDate).map(date => ({
    date,
    amount: parseFloat(salesByDate[date].toFixed(2)),
  })).sort((a, b) => a.date.localeCompare(b.date));

  // Category Distribution for Pie chart
  const countsByCategory: Record<string, number> = {};
  artworks.forEach(art => {
    countsByCategory[art.category] = (countsByCategory[art.category] || 0) + 1;
  });
  const categoryDistribution = Object.keys(countsByCategory).map(name => ({
    name,
    value: countsByCategory[name]
  }));

  res.json({
    totalUsers,
    totalArtists,
    totalArtworksSold,
    totalRevenue: parseFloat(totalRevenue.toFixed(2)),
    salesHistory,
    categoryDistribution
  });
});

export default router;
