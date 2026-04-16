import { Response } from 'express';
import { query } from '../config/database';
import { AuthRequest } from '../middleware/auth';

export async function getCart(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;

    const result = await query(
      `SELECT c.id, ci.id as item_id, ci.product_id, p.name, p.price, p.image_url, ci.quantity
       FROM carts c
       LEFT JOIN cart_items ci ON c.id = ci.cart_id
       LEFT JOIN products p ON ci.product_id = p.id
       WHERE c.user_id = $1`,
      [userId]
    );

    if (result.rows.length === 0 || !result.rows[0].id) {
      res.json({ items: [], total: 0 });
      return;
    }

    const items = result.rows.filter(row => row.item_id);
    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    res.json({
      items: items.map(item => ({
        id: item.item_id,
        productId: item.product_id,
        name: item.name,
        price: item.price,
        image: item.image_url,
        quantity: item.quantity
      })),
      total
    });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
}

export async function addToCart(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    const { productId, quantity = 1 } = req.body;

    // Get or create cart
    let cartResult = await query('SELECT id FROM carts WHERE user_id = $1', [userId]);
    let cartId = cartResult.rows[0]?.id;

    if (!cartId) {
      const newCart = await query('INSERT INTO carts (user_id) VALUES ($1) RETURNING id', [userId]);
      cartId = newCart.rows[0].id;
    }

    // Check if product exists and is in stock
    const productResult = await query(
      'SELECT id, quantity_in_stock FROM products WHERE id = $1 AND is_active = true',
      [productId]
    );

    if (productResult.rows.length === 0) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    if (productResult.rows[0].quantity_in_stock < quantity) {
      res.status(400).json({ error: 'Insufficient stock' });
      return;
    }

    // Check if item already in cart
    const existingItem = await query(
      'SELECT id, quantity FROM cart_items WHERE cart_id = $1 AND product_id = $2',
      [cartId, productId]
    );

    if (existingItem.rows.length > 0) {
      // Update quantity
      await query(
        'UPDATE cart_items SET quantity = quantity + $1 WHERE id = $2',
        [quantity, existingItem.rows[0].id]
      );
    } else {
      // Add new item
      await query(
        'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES ($1, $2, $3)',
        [cartId, productId, quantity]
      );
    }

    res.json({ message: 'Item added to cart' });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ error: 'Failed to add item to cart' });
  }
}

export async function updateCartItem(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (quantity <= 0) {
      // Remove item if quantity is 0 or less
      await query('DELETE FROM cart_items WHERE id = $1', [itemId]);
      res.json({ message: 'Item removed from cart' });
      return;
    }

    const result = await query(
      'UPDATE cart_items SET quantity = $1 WHERE id = $2 RETURNING *',
      [quantity, itemId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Cart item not found' });
      return;
    }

    res.json({ message: 'Cart item updated' });
  } catch (error) {
    console.error('Update cart item error:', error);
    res.status(500).json({ error: 'Failed to update cart item' });
  }
}

export async function removeFromCart(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { itemId } = req.params;

    const result = await query('DELETE FROM cart_items WHERE id = $1 RETURNING id', [itemId]);

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Cart item not found' });
      return;
    }

    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ error: 'Failed to remove item' });
  }
}

export async function clearCart(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;

    const cartResult = await query('SELECT id FROM carts WHERE user_id = $1', [userId]);
    if (cartResult.rows.length === 0) {
      res.status(404).json({ error: 'Cart not found' });
      return;
    }

    await query('DELETE FROM cart_items WHERE cart_id = $1', [cartResult.rows[0].id]);
    res.json({ message: 'Cart cleared' });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ error: 'Failed to clear cart' });
  }
}
