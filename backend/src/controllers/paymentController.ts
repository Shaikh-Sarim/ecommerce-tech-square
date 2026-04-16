import { Response } from 'express';
import Stripe from 'stripe';
import { query } from '../config/database';
import { AuthRequest } from '../middleware/auth';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16'
});

export async function createPaymentIntent(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { orderId, amount } = req.body;

    if (!orderId || !amount) {
      res.status(400).json({ error: 'Order ID and amount required' });
      return;
    }

    // Verify order belongs to user
    const orderResult = await query('SELECT id FROM orders WHERE id = $1 AND user_id = $2', [orderId, req.user?.id]);
    if (orderResult.rows.length === 0) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: 'pkr',
      metadata: {
        orderId: orderId.toString(),
        userId: req.user?.id?.toString() || ''
      }
    });

    // Save payment record
    await query(
      `INSERT INTO payments (order_id, amount, currency, payment_method, stripe_payment_id, status)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [orderId, amount, 'PKR', 'stripe', paymentIntent.id, 'pending']
    );

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
}

export async function confirmPayment(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { paymentIntentId, orderId } = req.body;

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status === 'succeeded') {
      // Update payment record
      await query(
        'UPDATE payments SET status = $1 WHERE stripe_payment_id = $2',
        ['succeeded', paymentIntentId]
      );

      // Update order status
      await query(
        'UPDATE orders SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        ['paid', orderId]
      );

      res.json({
        message: 'Payment successful',
        status: 'succeeded'
      });
    } else if (paymentIntent.status === 'processing') {
      res.json({
        message: 'Payment is processing',
        status: 'processing'
      });
    } else {
      res.status(400).json({
        message: 'Payment failed',
        status: paymentIntent.status
      });
    }
  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({ error: 'Failed to confirm payment' });
  }
}

export async function getPaymentStatus(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { paymentIntentId } = req.params;

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    res.json({
      status: paymentIntent.status,
      amount: paymentIntent.amount / 100,
      currency: paymentIntent.currency,
      created: paymentIntent.created
    });
  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({ error: 'Failed to fetch payment status' });
  }
}

export async function darazPayment(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { orderId, amount } = req.body;

    // Verify order
    const orderResult = await query('SELECT id FROM orders WHERE id = $1 AND user_id = $2', [orderId, req.user?.id]);
    if (orderResult.rows.length === 0) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    // In a real implementation, integrate with Daraz API here
    // For now, we'll create a mock payment record

    const paymentResult = await query(
      `INSERT INTO payments (order_id, amount, currency, payment_method, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [orderId, amount, 'PKR', 'daraz', 'pending']
    );

    // In production, redirect to Daraz payment gateway
    res.json({
      message: 'Daraz payment initiated',
      payment: paymentResult.rows[0],
      redirectUrl: `https://daraz.pk/checkout?order_id=${orderId}` // Mock URL
    });
  } catch (error) {
    console.error('Daraz payment error:', error);
    res.status(500).json({ error: 'Failed to initiate Daraz payment' });
  }
}

export async function getPayments(req: AuthRequest, res: Response): Promise<void> {
  try {
    const result = await query(
      `SELECT p.*, o.total_amount, o.status as order_status
       FROM payments p
       JOIN orders o ON p.order_id = o.id
       WHERE o.user_id = $1
       ORDER BY p.created_at DESC`,
      [req.user?.id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
}
