import { Router } from 'express';
import { DB } from '../db';
import { authenticate, requireRole } from '../middleware/auth';
import { Artwork } from '../types';

const router = Router();

// Get list of artworks with filters and sorting
router.get('/', async (req, res) => {
  let artworks = await DB.getArtworks();

  const { search, category, minPrice, maxPrice, sort, artistId } = req.query;

  if (search) {
    const q = (search as string).toLowerCase();
    artworks = artworks.filter(a => 
      a.title.toLowerCase().includes(q) || 
      a.artistName.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q)
    );
  }

  if (category) {
    artworks = artworks.filter(a => a.category.toLowerCase() === (category as string).toLowerCase());
  }

  if (artistId) {
    artworks = artworks.filter(a => a.artistId === (artistId as string));
  }

  if (minPrice) {
    artworks = artworks.filter(a => a.price >= parseFloat(minPrice as string));
  }

  if (maxPrice) {
    artworks = artworks.filter(a => a.price <= parseFloat(maxPrice as string));
  }

  // Sorting
  if (sort === 'price-asc') {
    artworks.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    artworks.sort((a, b) => b.price - a.price);
  } else {
    // default/newest
    artworks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  res.json(artworks);
});

// Get individual artwork
router.get('/:id', async (req, res) => {
  const artwork = await DB.findArtworkById(req.params.id);
  if (!artwork) {
    return res.status(404).json({ error: 'Artwork not found' });
  }
  res.json(artwork);
});

// Create artwork (Artist only)
router.post('/', authenticate, requireRole(['artist']), async (req: any, res) => {
  const { title, description, price, category, image } = req.body;

  if (!title || !description || !price || !category) {
    return res.status(400).json({ error: 'Missing required artwork parameters' });
  }

  const rawPrice = parseFloat(price);
  if (isNaN(rawPrice) || rawPrice <= 0) {
    return res.status(400).json({ error: 'Price must be a positive number' });
  }

  const artworkImage = image || `https://images.unsplash.com/photo-${['1501472312651-726afd116ff1', '1513364776144-60967b0f800f', '1541701494587-cb58502866ab', '1579783900882-c0d3dad7b119'][Math.floor(Math.random() * 4)]}?w=800&auto=format&fit=crop&q=80`;

  const newArtwork: Artwork = {
    _id: 'artwork_' + Math.random().toString(36).substr(2, 9),
    title,
    description,
    price: rawPrice,
    category,
    image: artworkImage,
    artistId: req.user._id,
    artistName: req.user.name,
    createdAt: new Date().toISOString(),
    salesCount: 0,
    status: 'available',
  };

  await DB.createArtwork(newArtwork);
  res.status(201).json(newArtwork);
});

// Update artwork details (Artist of the artwork only)
router.put('/:id', authenticate, requireRole(['artist']), async (req: any, res) => {
  const artwork = await DB.findArtworkById(req.params.id);
  if (!artwork) {
    return res.status(404).json({ error: 'Artwork not found' });
  }

  if (artwork.artistId !== req.user._id) {
    return res.status(403).json({ error: 'You do not own this artwork' });
  }

  const { title, description, price, category, image } = req.body;
  const updates: Partial<Artwork> = {};

  if (title) updates.title = title;
  if (description) updates.description = description;
  if (category) updates.category = category;
  if (image) updates.image = image;
  if (price !== undefined) {
    const rawPrice = parseFloat(price);
    if (isNaN(rawPrice) || rawPrice <= 0) {
      return res.status(400).json({ error: 'Price must be a positive number' });
    }
    updates.price = rawPrice;
  }

  const updated = await DB.updateArtwork(req.params.id, updates);
  res.json(updated);
});

// Delete artwork (Artist owner OR Admin only)
router.delete('/:id', authenticate, async (req: any, res) => {
  const artwork = await DB.findArtworkById(req.params.id);
  if (!artwork) {
    return res.status(404).json({ error: 'Artwork not found' });
  }

  if (artwork.artistId !== req.user._id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized to delete this artwork' });
  }

  await DB.deleteArtwork(req.params.id);
  res.json({ success: true, message: 'Artwork deleted successfully' });
});

export default router;
