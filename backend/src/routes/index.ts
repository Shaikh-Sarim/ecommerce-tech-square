import { Router } from 'express';
import { verifyToken, requireAuth, requireAdmin } from '../middleware/auth';
import * as authCtrl from '../controllers/authController';
import * as productCtrl from '../controllers/productController';
import * as cartCtrl from '../controllers/cartController';
import * as orderCtrl from '../controllers/orderController';
import * as paymentCtrl from '../controllers/paymentController';
import * as reviewCtrl from '../controllers/reviewController';
import * as wishlistCtrl from '../controllers/wishlistController';

const router = Router();

// AUTH ROUTES
router.post('/auth/signup', authCtrl.signup);
router.post('/auth/login', authCtrl.login);
router.get('/auth/profile', verifyToken, authCtrl.getProfile);
router.put('/auth/profile', verifyToken, authCtrl.updateProfile);

// PRODUCT ROUTES
router.get('/products', productCtrl.getProducts);
router.get('/products/:id', productCtrl.getProduct);
router.post('/products', verifyToken, requireAdmin, productCtrl.createProduct);
router.put('/products/:id', verifyToken, requireAdmin, productCtrl.updateProduct);
router.delete('/products/:id', verifyToken, requireAdmin, productCtrl.deleteProduct);
router.get('/categories', productCtrl.getCategories);

// CART ROUTES
router.get('/cart', verifyToken, cartCtrl.getCart);
router.post('/cart', verifyToken, cartCtrl.addToCart);
router.put('/cart/:itemId', verifyToken, cartCtrl.updateCartItem);
router.delete('/cart/:itemId', verifyToken, cartCtrl.removeFromCart);
router.delete('/cart', verifyToken, cartCtrl.clearCart);

// ORDER ROUTES
router.get('/orders', verifyToken, orderCtrl.getOrders);
router.get('/orders/:id', verifyToken, orderCtrl.getOrder);
router.post('/orders', verifyToken, orderCtrl.createOrder);
router.put('/orders/:id', verifyToken, requireAdmin, orderCtrl.updateOrderStatus);
router.get('/orders/admin/all', verifyToken, requireAdmin, orderCtrl.getAllOrders);

// PAYMENT ROUTES
router.post('/payments/intent', verifyToken, paymentCtrl.createPaymentIntent);
router.post('/payments/confirm', verifyToken, paymentCtrl.confirmPayment);
router.get('/payments/:paymentIntentId', verifyToken, paymentCtrl.getPaymentStatus);
router.post('/payments/daraz', verifyToken, paymentCtrl.darazPayment);
router.get('/payments', verifyToken, paymentCtrl.getPayments);

// REVIEW ROUTES
router.get('/reviews', reviewCtrl.getReviews);
router.post('/reviews', verifyToken, reviewCtrl.createReview);
router.put('/reviews/:id', verifyToken, reviewCtrl.updateReview);
router.delete('/reviews/:id', verifyToken, reviewCtrl.deleteReview);

// WISHLIST ROUTES
router.get('/wishlist', verifyToken, wishlistCtrl.getWishlist);
router.post('/wishlist', verifyToken, wishlistCtrl.addToWishlist);
router.delete('/wishlist/:productId', verifyToken, wishlistCtrl.removeFromWishlist);
router.get('/wishlist/check/:productId', verifyToken, wishlistCtrl.checkWishlist);
router.delete('/wishlist', verifyToken, wishlistCtrl.clearWishlist);

// HEALTH CHECK
router.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

export default router;
