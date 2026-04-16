# TechSquare E-Commerce Backend API

A production-ready Node.js/TypeScript backend for an e-commerce platform with full authentication, payment processing, and admin dashboard support.

## 🚀 Features

- ✅ **User Authentication** - JWT-based signup/login with bcrypt password hashing
- ✅ **Product Management** - Full CRUD operations for products and categories
- ✅ **Shopping Cart** - Add, update, and manage cart items
- ✅ **Orders** - Create and track orders with order history
- ✅ **Payment Processing** - Stripe integration and Daraz payment support
- ✅ **Reviews & Ratings** - User reviews with rating aggregation
- ✅ **Wishlist** - Save favorite items for later
- ✅ **Admin Dashboard** - Admin-restricted endpoints for management
- ✅ **Rate Limiting** - Built-in request rate limiting
- ✅ **CORS Support** - Configured for frontend integration
- ✅ **Database** - PostgreSQL with proper indexing and relationships

## 📋 Prerequisites

- Node.js 16.x or higher
- PostgreSQL 12.x or higher
- npm or yarn package manager

## 🔧 Installation

### 1. Clone and Setup

```bash
cd backend
npm install
```

### 2. Database Setup

```bash
# Create PostgreSQL database
createdb techsquare

# Or use pgAdmin GUI to create database
```

### 3. Environment Configuration

```bash
# Copy example env file
cp .env.example .env

# Edit .env with your settings
# Update database credentials, API keys, etc.
```

### 4. Run Database Migrations

```bash
npm run migrate
```

### 5. Seed Sample Data (Optional)

```bash
npm run seed
```

## 🏃 Running the Server

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm run build
npm run start
```

Server will start on `http://localhost:5000` (or PORT from .env)

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Routes

#### Sign Up
```
POST /auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "03001234567"
}

Response:
{
  "message": "User registered successfully",
  "user": { ... },
  "token": "jwt_token_here"
}
```

#### Login
```
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}

Response:
{
  "message": "Logged in successfully",
  "user": { ... },
  "token": "jwt_token_here"
}
```

#### Get Profile
```
GET /auth/profile
Authorization: Bearer {token}

Response:
{
  "id": 1,
  "email": "user@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "03001234567",
  "role": "customer"
}
```

#### Update Profile
```
PUT /auth/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "first_name": "Jane",
  "last_name": "Smith",
  "phone": "03009876543"
}
```

### Product Routes

#### Get All Products
```
GET /products?category=Electronics&sort=latest&page=1&limit=12

Query Parameters:
- category: Filter by category name
- sort: latest, price_low, price_high, rating
- page: Page number (default: 1)
- limit: Items per page (default: 12)

Response:
{
  "data": [...],
  "total": 100,
  "page": 1,
  "limit": 12
}
```

#### Get Single Product
```
GET /products/{id}

Response:
{
  "product": { ... },
  "reviews": [ ... ]
}
```

#### Create Product (Admin Only)
```
POST /products
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "name": "iPhone 15 Pro",
  "description": "Latest iPhone",
  "price": 320000,
  "old_price": 350000,
  "sku": "APPLE-IP15",
  "category": "Electronics",
  "brand": "Apple",
  "quantity_in_stock": 50,
  "image_url": "https://..."
}
```

#### Update Product (Admin Only)
```
PUT /products/{id}
Authorization: Bearer {admin_token}

{
  "price": 310000,
  "quantity_in_stock": 45
}
```

#### Delete Product (Admin Only)
```
DELETE /products/{id}
Authorization: Bearer {admin_token}
```

#### Get Categories
```
GET /categories

Response:
[
  { "id": 1, "name": "Electronics", "emoji": "💻" },
  { "id": 2, "name": "Fashion", "emoji": "👟" }
]
```

### Cart Routes

#### Get Cart
```
GET /cart
Authorization: Bearer {token}

Response:
{
  "items": [
    {
      "id": 1,
      "productId": 5,
      "name": "iPhone 15",
      "price": 320000,
      "image": "...",
      "quantity": 1
    }
  ],
  "total": 320000
}
```

#### Add to Cart
```
POST /cart
Authorization: Bearer {token}

{
  "productId": 5,
  "quantity": 1
}
```

#### Update Cart Item
```
PUT /cart/{itemId}
Authorization: Bearer {token}

{
  "quantity": 2
}
```

#### Remove from Cart
```
DELETE /cart/{itemId}
Authorization: Bearer {token}
```

#### Clear Cart
```
DELETE /cart
Authorization: Bearer {token}
```

### Order Routes

#### Get My Orders
```
GET /orders?page=1&limit=10
Authorization: Bearer {token}
```

#### Get Order Details
```
GET /orders/{id}
Authorization: Bearer {token}

Response:
{
  "order": { ... },
  "items": [ ... ]
}
```

#### Create Order
```
POST /orders
Authorization: Bearer {token}

{
  "shipping_address": "123 Main St, City, Pakistan",
  "payment_method": "stripe"
}
```

#### Update Order Status (Admin Only)
```
PUT /orders/{id}
Authorization: Bearer {admin_token}

{
  "status": "shipped",
  "tracking_number": "TRK123456"
}
```

### Payment Routes

#### Create Payment Intent (Stripe)
```
POST /payments/intent
Authorization: Bearer {token}

{
  "orderId": 1,
  "amount": 320000
}

Response:
{
  "clientSecret": "pi_..._secret",
  "paymentIntentId": "pi_..."
}
```

#### Confirm Payment
```
POST /payments/confirm
Authorization: Bearer {token}

{
  "paymentIntentId": "pi_...",
  "orderId": 1
}
```

#### Get Payment Status
```
GET /payments/{paymentIntentId}
Authorization: Bearer {token}
```

#### Daraz Payment
```
POST /payments/daraz
Authorization: Bearer {token}

{
  "orderId": 1,
  "amount": 320000
}
```

### Review Routes

#### Get Product Reviews
```
GET /reviews?productId=5&page=1&limit=10

Response:
{
  "reviews": [...],
  "avgRating": 4.7,
  "total": 45
}
```

#### Create Review
```
POST /reviews
Authorization: Bearer {token}

{
  "productId": 5,
  "rating": 5,
  "title": "Amazing product!",
  "comment": "Best phone I've ever owned"
}
```

#### Update Review
```
PUT /reviews/{id}
Authorization: Bearer {token}

{
  "rating": 4,
  "title": "Good product",
  "comment": "Updated review"
}
```

#### Delete Review
```
DELETE /reviews/{id}
Authorization: Bearer {token}
```

### Wishlist Routes

#### Get Wishlist
```
GET /wishlist
Authorization: Bearer {token}

Response:
[
  { "id": 1, "productId": 5, "name": "iPhone 15", "price": 320000 }
]
```

#### Add to Wishlist
```
POST /wishlist
Authorization: Bearer {token}

{
  "productId": 5
}
```

#### Remove from Wishlist
```
DELETE /wishlist/{productId}
Authorization: Bearer {token}
```

#### Check if in Wishlist
```
GET /wishlist/check/{productId}
Authorization: Bearer {token}

Response:
{ "inWishlist": true }
```

#### Clear Wishlist
```
DELETE /wishlist
Authorization: Bearer {token}
```

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer {your_jwt_token}
```

Get a token by:
1. Sign up: `POST /auth/signup`
2. Login: `POST /auth/login`

Token expires in 7 days by default (configurable in .env)

## 👨‍💼 Admin Access

Admin features require `role: 'admin'`. Test admin credentials:
- Email: `admin@techsquare.pk`
- Password: `admin123`

Admin-only endpoints:
- `POST /products` - Create product
- `PUT /products/{id}` - Update product
- `DELETE /products/{id}` - Delete product
- `PUT /orders/{id}` - Update order status
- `GET /orders/admin/all` - View all orders

## 📊 Database Schema

### Users Table
```sql
- id (PK)
- email (UNIQUE)
- password_hash
- first_name, last_name
- phone, role
- is_active
- created_at, updated_at
```

### Products Table
```sql
- id (PK)
- name, description, brand
- price, old_price
- sku (UNIQUE)
- category, quantity_in_stock
- rating, review_count
- image_url, is_active
- created_at, updated_at
```

### Orders & Payments
```sql
Orders: id, user_id, total_amount, status, payment_method...
OrderItems: id, order_id, product_id, quantity, unit_price
Payments: id, order_id, amount, stripe_payment_id, status...
```

### Reviews, Wishlist
```sql
Reviews: id, product_id, user_id, rating, title, comment...
Wishlist: id, user_id, product_id, added_at
```

## 🚀 Deployment

### Render / Heroku

1. Set environment variables in your hosting platform
2. Run migrations: `npm run migrate`
3. Run seeds (optional): `npm run seed`
4. Deploy: `npm run build && npm run start`

### Environment Variables Required

```env
DB_HOST=your_db_host
DB_PORT=5432
DB_NAME=techsquare
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_secret_key
STRIPE_SECRET_KEY=sk_test_...
PORT=5000
NODE_ENV=production
CORS_ORIGIN=https://yourdomain.com
```

## 📝 API Response Format

All responses follow a consistent JSON format:

### Success Response
```json
{
  "message": "Operation successful",
  "data": { },
  "token": "jwt_token" (if applicable)
}
```

### Error Response
```json
{
  "error": "Error message"
}
```

## 🐛 Error Handling

- `400` - Bad Request (missing/invalid data)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource doesn't exist)
- `429` - Too Many Requests (rate limited)
- `500` - Server Error

## 📦 Dependencies

- **express** - Web framework
- **pg** - PostgreSQL client
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **stripe** - Payment processing
- **cors** - Cross-origin requests
- **helmet** - Security headers
- **express-ratelimit** - Rate limiting

## 📄 License

MIT License - Free to use and modify

## 🆘 Support

For issues or questions:
- Check .env configuration
- Verify database connection: `npm run migrate`
- Check API health: `GET /api/health`
- Review logs in console

---

**Built with ❤️ for TechSquare E-Commerce**
