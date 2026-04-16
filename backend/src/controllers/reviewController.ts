import { Response } from 'express';
import { query } from '../config/database';
import { AuthRequest } from '../middleware/auth';

export async function getReviews(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { productId: productIdStr = '0', page = '1', limit = '10' } = req.query;
    const productId = parseInt(productIdStr as string) || 0;
    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 10;
    const offset = (pageNum - 1) * limitNum;

    const result = await query(
      `SELECT r.*, u.first_name, u.last_name
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.product_id = $1
       ORDER BY r.created_at DESC
       LIMIT $2 OFFSET $3`,
      [productId, limitNum, offset]
    );

    const countResult = await query('SELECT COUNT(*) FROM reviews WHERE product_id = $1', [productId]);

    const avgResult = await query(
      'SELECT AVG(rating) as avg_rating FROM reviews WHERE product_id = $1',
      [productId]
    );

    res.json({
      reviews: result.rows,
      total: parseInt(countResult.rows[0].count),
      avgRating: parseFloat(avgResult.rows[0].avg_rating || 0),
      page: pageNum,
      limit: limitNum
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
}

export async function createReview(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { productId, rating, title, comment } = req.body;
    const userId = req.user?.id;

    if (!productId || !rating || !title) {
      res.status(400).json({ error: 'Product, rating, and title required' });
      return;
    }

    if (rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Rating must be between 1 and 5' });
      return;
    }

    // Check if user has purchased this product
    const purchaseResult = await query(
      `SELECT o.id FROM order_items oi
       JOIN orders o ON oi.order_id = o.id
       WHERE o.user_id = $1 AND oi.product_id = $2`,
      [userId, productId]
    );

    if (purchaseResult.rows.length === 0) {
      res.status(400).json({ error: 'You must purchase this product to review it' });
      return;
    }

    // Check if user already reviewed this product
    const existingReview = await query(
      'SELECT id FROM reviews WHERE product_id = $1 AND user_id = $2',
      [productId, userId]
    );

    if (existingReview.rows.length > 0) {
      res.status(400).json({ error: 'You have already reviewed this product' });
      return;
    }

    // Create review
    const result = await query(
      `INSERT INTO reviews (product_id, user_id, rating, title, comment)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [productId, userId, rating, title, comment]
    );

    // Update product rating
    const avgResult = await query(
      'SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM reviews WHERE product_id = $1',
      [productId]
    );

    await query(
      'UPDATE products SET rating = $1, review_count = $2 WHERE id = $3',
      [
        parseFloat(avgResult.rows[0].avg_rating).toFixed(1),
        avgResult.rows[0].count,
        productId
      ]
    );

    res.status(201).json({
      message: 'Review created successfully',
      review: result.rows[0]
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ error: 'Failed to create review' });
  }
}

export async function updateReview(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { rating, title, comment } = req.body;
    const userId = req.user?.id;

    // Verify review belongs to user
    const reviewResult = await query('SELECT product_id FROM reviews WHERE id = $1 AND user_id = $2', [id, userId]);
    if (reviewResult.rows.length === 0) {
      res.status(404).json({ error: 'Review not found' });
      return;
    }

    const productId = reviewResult.rows[0].product_id;

    const result = await query(
      `UPDATE reviews
       SET rating = COALESCE($1, rating),
           title = COALESCE($2, title),
           comment = COALESCE($3, comment),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [rating, title, comment, id]
    );

    // Update product rating
    const avgResult = await query(
      'SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM reviews WHERE product_id = $1',
      [productId]
    );

    await query(
      'UPDATE products SET rating = $1, review_count = $2 WHERE id = $3',
      [
        parseFloat(avgResult.rows[0].avg_rating).toFixed(1),
        avgResult.rows[0].count,
        productId
      ]
    );

    res.json({
      message: 'Review updated successfully',
      review: result.rows[0]
    });
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({ error: 'Failed to update review' });
  }
}

export async function deleteReview(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    // Verify review belongs to user
    const reviewResult = await query(
      'SELECT product_id FROM reviews WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    if (reviewResult.rows.length === 0) {
      res.status(404).json({ error: 'Review not found' });
      return;
    }

    const productId = reviewResult.rows[0].product_id;

    await query('DELETE FROM reviews WHERE id = $1', [id]);

    // Update product rating
    const avgResult = await query(
      'SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM reviews WHERE product_id = $1',
      [productId]
    );

    await query(
      'UPDATE products SET rating = COALESCE($1, 0), review_count = $2 WHERE id = $3',
      [
        avgResult.rows[0].avg_rating ? parseFloat(avgResult.rows[0].avg_rating).toFixed(1) : 0,
        avgResult.rows[0].count,
        productId
      ]
    );

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ error: 'Failed to delete review' });
  }
}
