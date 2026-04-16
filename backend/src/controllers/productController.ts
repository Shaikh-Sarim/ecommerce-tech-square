import { Response } from 'express';
import { query } from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { Product } from '../types';

export async function getProducts(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { category, sort = 'latest', page = 1, limit = 12 } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

    let sqlQuery = 'SELECT * FROM products WHERE is_active = true';
    const params: any[] = [];

    if (category) {
      sqlQuery += ' AND category = $' + (params.length + 1);
      params.push(category);
    }

    switch (sort) {
      case 'price_low':
        sqlQuery += ' ORDER BY price ASC';
        break;
      case 'price_high':
        sqlQuery += ' ORDER BY price DESC';
        break;
      case 'rating':
        sqlQuery += ' ORDER BY rating DESC';
        break;
      default:
        sqlQuery += ' ORDER BY created_at DESC';
    }

    sqlQuery += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await query(sqlQuery, params);
    const countResult = await query('SELECT COUNT(*) FROM products WHERE is_active = true');

    res.json({
      data: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page as string),
      limit: parseInt(limit as string)
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
}

export async function getProduct(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    // Get product details
    const productResult = await query(
      'SELECT * FROM products WHERE id = $1 AND is_active = true',
      [id]
    );

    if (productResult.rows.length === 0) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    // Get reviews
    const reviewsResult = await query(
      `SELECT r.id, r.user_id, r.rating, r.title, r.comment, u.first_name, u.last_name, r.created_at
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.product_id = $1
       ORDER BY r.created_at DESC
       LIMIT 10`,
      [id]
    );

    res.json({
      product: productResult.rows[0],
      reviews: reviewsResult.rows
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
}

export async function createProduct(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required' });
      return;
    }

    const { name, description, price, old_price, sku, category, brand, quantity_in_stock, image_url } = req.body;

    const result = await query(
      `INSERT INTO products (name, description, price, old_price, sku, category, brand, quantity_in_stock, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [name, description, price, old_price, sku, category, brand, quantity_in_stock, image_url]
    );

    res.status(201).json({
      message: 'Product created successfully',
      product: result.rows[0]
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
}

export async function updateProduct(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required' });
      return;
    }

    const { id } = req.params;
    const { name, description, price, old_price, quantity_in_stock, image_url } = req.body;

    const result = await query(
      `UPDATE products
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           price = COALESCE($3, price),
           old_price = COALESCE($4, old_price),
           quantity_in_stock = COALESCE($5, quantity_in_stock),
           image_url = COALESCE($6, image_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING *`,
      [name, description, price, old_price, quantity_in_stock, image_url, id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    res.json({
      message: 'Product updated successfully',
      product: result.rows[0]
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
}

export async function deleteProduct(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required' });
      return;
    }

    const { id } = req.params;

    const result = await query(
      'UPDATE products SET is_active = false WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
}

export async function getCategories(req: AuthRequest, res: Response): Promise<void> {
  try {
    const result = await query('SELECT * FROM categories ORDER BY name ASC');
    res.json(result.rows);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
}
