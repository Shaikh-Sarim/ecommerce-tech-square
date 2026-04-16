import { Response } from 'express';
import { query } from '../config/database';
import { AuthRequest } from '../middleware/auth';

export async function getWishlist(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;

    const result = await query(
      `SELECT w.id, p.id as product_id, p.name, p.price, p.image_url, p.rating, p.review_count
       FROM wishlist w
       JOIN products p ON w.product_id = p.id
       WHERE w.user_id = $1
       ORDER BY w.added_at DESC`,
      [userId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get wishlist error:', error);
    res.status(500).json({ error: 'Failed to fetch wishlist' });
  }
}

export async function addToWishlist(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    const { productId } = req.body;

    if (!productId) {
      res.status(400).json({ error: 'Product ID required' });
      return;
    }

    // Check if product exists
    const productResult = await query('SELECT id FROM products WHERE id = $1 AND is_active = true', [productId]);
    if (productResult.rows.length === 0) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    // Check if already in wishlist
    const existingResult = await query(
      'SELECT id FROM wishlist WHERE user_id = $1 AND product_id = $2',
      [userId, productId]
    );

    if (existingResult.rows.length > 0) {
      res.status(400).json({ error: 'Product already in wishlist' });
      return;
    }

    // Add to wishlist
    await query(
      'INSERT INTO wishlist (user_id, product_id) VALUES ($1, $2)',
      [userId, productId]
    );

    res.status(201).json({ message: 'Added to wishlist' });
  } catch (error) {
    console.error('Add to wishlist error:', error);
    res.status(500).json({ error: 'Failed to add to wishlist' });
  }
}

export async function removeFromWishlist(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    const { productId } = req.params;

    const result = await query(
      'DELETE FROM wishlist WHERE user_id = $1 AND product_id = $2 RETURNING id',
      [userId, productId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Item not in wishlist' });
      return;
    }

    res.json({ message: 'Removed from wishlist' });
  } catch (error) {
    console.error('Remove from wishlist error:', error);
    res.status(500).json({ error: 'Failed to remove from wishlist' });
  }
}

export async function checkWishlist(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    const { productId } = req.params;

    const result = await query(
      'SELECT id FROM wishlist WHERE user_id = $1 AND product_id = $2',
      [userId, productId]
    );

    res.json({
      inWishlist: result.rows.length > 0
    });
  } catch (error) {
    console.error('Check wishlist error:', error);
    res.status(500).json({ error: 'Failed to check wishlist' });
  }
}

export async function clearWishlist(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;

    await query('DELETE FROM wishlist WHERE user_id = $1', [userId]);

    res.json({ message: 'Wishlist cleared' });
  } catch (error) {
    console.error('Clear wishlist error:', error);
    res.status(500).json({ error: 'Failed to clear wishlist' });
  }
}
