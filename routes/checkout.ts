import { Router } from 'express';
import { DB } from '../db';
import { authenticate } from '../middleware/auth';
import { Transaction, SubscriptionTier } from '../types';

const router = Router();

// POST /api/checkout/session
router.post('/session', authenticate, async (req: any, res) => {
  const { type, artworkId, subscriptionTier } = req.body;

  if (type === 'purchase') {
    if (!artworkId) return res.status(400).json({ error: 'artworkId is required' });

    const artwork = await DB.findArtworkById(artworkId);
    if (!artwork) return res.status(404).json({ error: 'Artwork not found' });
    if (artwork.status === 'sold') return res.status(400).json({ error: 'Artwork is already sold' });
    if (artwork.artistId === req.user._id) {
      return res.status(400).json({ error: 'Artists cannot buy their own artwork!' });
    }

    // PURCHASE TIER CHECKS
    const transactions = await DB.getTransactions();
    const userPurchasedCount = transactions.filter(
      t => t.type === 'purchase' && t.userId === req.user._id
    ).length;

    const tier = req.user.subscriptionTier;
    if (tier === 'free' && userPurchasedCount >= 3) {
      return res.status(400).json({ 
        error: 'Free tier limits you to 3 purchases. Please upgrade to Pro or Premium to make more purchases!' 
      });
    }
    if (tier === 'pro' && userPurchasedCount >= 9) {
      return res.status(400).json({ 
        error: 'Pro tier limits you to 9 purchases. Please upgrade to Premium for unlimited purchases!' 
      });
    }

    // Success! Generate custom session id
    const sessionId = 'session_' + Math.random().toString(36).substr(2, 12);
    return res.json({
      sessionId,
      checkoutUrl: `/stripe-checkout?session=${sessionId}&type=purchase&artworkId=${artworkId}&amount=${artwork.price}`
    });
  } 

  if (type === 'subscription') {
    if (!subscriptionTier || !['pro', 'premium'].includes(subscriptionTier)) {
      return res.status(400).json({ error: 'Valid subscription tier is required' });
    }

    const price = subscriptionTier === 'pro' ? 9.99 : 19.99;
    const sessionId = 'session_sub_' + Math.random().toString(36).substr(2, 12);

    return res.json({
      sessionId,
      checkoutUrl: `/stripe-checkout?session=${sessionId}&type=subscription&tier=${subscriptionTier}&amount=${price}`
    });
  }

  res.status(400).json({ error: 'Invalid checkout request type' });
});

// POST /api/checkout/capture
router.post('/capture', authenticate, async (req: any, res) => {
  const { sessionId, type, artworkId, subscriptionTier, amount } = req.body;

  if (!sessionId) return res.status(400).json({ error: 'sessionId is required' });

  // Prevent double capture-processing by verifying transaction doesn't exist
  const transactions = await DB.getTransactions();
  const existingTrans = transactions.find(t => t._id === sessionId);
  if (existingTrans) {
    return res.status(400).json({ error: 'Transaction already completed or processed.' });
  }

  const transactionAmount = parseFloat(amount || '0');

  if (type === 'purchase') {
    const artwork = await DB.findArtworkById(artworkId);
    if (!artwork || artwork.status === 'sold') {
      return res.status(400).json({ error: 'Artwork sold or invalid.' });
    }

    // 1. Create Purchase Transaction
    const newTx: Transaction = {
      _id: sessionId,
      type: 'purchase',
      userId: req.user._id,
      userEmail: req.user.email,
      artworkId: artwork._id,
      artworkTitle: artwork.title,
      amount: transactionAmount,
      date: new Date().toISOString()
    };
    await DB.createTransaction(newTx);

    // 2. Mark Artwork as Sold / Auto-Unpublished
    await DB.updateArtwork(artwork._id, { status: 'sold', salesCount: 1 });

    // 3. Email Notification (Dummy simulated / logs exact info)
    console.log(`[EMAIL NOTIFICATION MOCK] Sent receipt to user (${req.user.email}) for purchase: "${artwork.title}" for $${transactionAmount}.`);
    console.log(`[EMAIL NOTIFICATION MOCK] Sent Sales Alert to Artist (${artwork.artistName}) - Your artwork "${artwork.title}" sold to buyer (${req.user.name})!`);

    return res.json({ success: true, transaction: newTx });
  } 

  if (type === 'subscription') {
    // 1. Create Subscription Transaction
    const newTx: Transaction = {
      _id: sessionId,
      type: 'subscription',
      userId: req.user._id,
      userEmail: req.user.email,
      amount: transactionAmount,
      subscriptionTier: subscriptionTier as SubscriptionTier,
      date: new Date().toISOString()
    };
    await DB.createTransaction(newTx);

    // 2. Upgrade User Subscription Tier
    await DB.updateUser(req.user._id, { subscriptionTier: subscriptionTier as SubscriptionTier });

    console.log(`[EMAIL NOTIFICATION MOCK] Sent subscription alert to (${req.user.email}). Account upgraded to ${subscriptionTier.toUpperCase()} status!`);

    return res.json({ success: true, subscriptionTier, transaction: newTx });
  }

  res.status(400).json({ error: 'Invalid checkout type' });
});

export default router;
