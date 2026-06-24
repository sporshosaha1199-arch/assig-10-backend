import { Router } from 'express';
import { DB } from '../db';
import { authenticate } from '../middleware/auth';
import { Comment } from '../types';

// Use mergeParams so we can grab :id (artworkId) from parent route parameter path
const router = Router({ mergeParams: true });

// GET /api/artworks/:id/comments
router.get('/', async (req: any, res) => {
  const comments = await DB.getCommentsByArtwork(req.params.id);
  res.json(comments);
});

// POST /api/artworks/:id/comments
router.post('/', authenticate, async (req: any, res) => {
  const artworkId = req.params.id;
  const { comment } = req.body;

  if (!comment || typeof comment !== 'string' || comment.trim().length === 0) {
    return res.status(400).json({ error: 'Comment text is required' });
  }

  const artwork = await DB.findArtworkById(artworkId);
  if (!artwork) {
    return res.status(404).json({ error: 'Artwork not found' });
  }

  // Check purchase record of user for this artwork
  const transactions = await DB.getTransactions();
  const hasPurchased = transactions.some(
    t => t.type === 'purchase' && 
         t.userId === req.user._id && 
         t.artworkId === artworkId
  );

  // Admin and the owning artist can also comment; buyers of this artwork can also comment.
  const isAuthorizedToComment = hasPurchased || req.user.role === 'admin' || artwork.artistId === req.user._id;

  if (!isAuthorizedToComment) {
    return res.status(403).json({ 
      error: 'Only users who purchased this artwork can write review comments.' 
    });
  }

  const newComment: Comment = {
    _id: 'comment_' + Math.random().toString(36).substr(2, 9),
    artworkId,
    userId: req.user._id,
    userName: req.user.name,
    comment: comment.trim(),
    createdAt: new Date().toISOString(),
  };

  await DB.createComment(newComment);
  res.status(201).json(newComment);
});

// PUT /api/artworks/:id/comments/:commentId
router.put('/:commentId', authenticate, async (req: any, res) => {
  const { comment } = req.body;
  if (!comment || comment.trim().length === 0) {
    return res.status(400).json({ error: 'Comment text is required' });
  }

  const updatedComment = await DB.updateComment(req.params.commentId, comment, req.user._id);
  if (!updatedComment) {
    return res.status(403).json({ error: 'Unauthorized, or comment not found' });
  }

  res.json(updatedComment);
});

// DELETE /api/artworks/:id/comments/:commentId
router.delete('/:commentId', authenticate, async (req: any, res) => {
  const success = await DB.deleteComment(req.params.commentId, req.user._id);
  if (!success) {
    return res.status(403).json({ error: 'Unauthorized, or comment not found' });
  }
  res.json({ success: true, message: 'Comment deleted successfully' });
});

export default router;
