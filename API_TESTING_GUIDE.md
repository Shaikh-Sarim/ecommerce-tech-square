# API Testing Guide & Cheat Sheet

Quick reference for testing the TechSquare API during development.

## 🔌 Connection Setup

Before testing, make sure:
1. PostgreSQL is running
2. Backend server is running: `npm run dev`
3. Server should show: `✅ Server is running on http://localhost:5000`

## 🔑 Authentication Flow

### 1. Get Token (Login)

**Using cURL:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@techsquare.pk","password":"customer123"}'
```

**Response:**
```json
{
  "message": "Logged in successfully",
  "user": {
    "id": 1,
    "email": "customer@techsquare.pk",
    "first_name": "Customer",
    "role": "customer"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Copy the token** - You'll need it for all subsequent requests!

### 2. Save Token (Use in Postman)

In Postman:
1. Go to Variables tab
2. Set `token` = (paste your token from above)
3. In requests, use: `Authorization: Bearer {{token}}`

---

## 📋 Complete API Testing Checklists

### ✅ Authentication Tests

```bash
# 1. Sign Up (New User)
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email":"newuser@example.com",
    "password":"password123",
    "first_name":"John",
    "last_name":"Doe",
    "phone":"03001234567"
  }'

# 2. Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@techsquare.pk","password":"customer123"}'

# 3. Get Profile
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/products

# 4. Update Profile
curl -X PUT http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"first_name":"Jane","phone":"03009876543"}'
```

**Expected Status Codes:**
- Signup: 201 (Created)
- Login: 200 (OK)
- Profile GET: 200 (OK)
- Profile PUT: 200 (OK)

**Error Cases:**
- Invalid password: 401 Unauthorized
- Email already exists: 400 Bad Request
- Missing fields: 400 Bad Request

---

### 📦 Product Tests

```bash
# 1. Get All Products (PUBLIC)
curl http://localhost:5000/api/products

# 2. Get Products with Filter
curl "http://localhost:5000/api/products?category=Electronics&sort=latest&page=1&limit=12"

# 3. Get Single Product
curl http://localhost:5000/api/products/1

# 4. Get Categories (PUBLIC)
curl http://localhost:5000/api/categories

# 5. Create Product (ADMIN ONLY)
curl -X POST http://localhost:5000/api/products \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name":"New Product",
    "description":"Amazing product",
    "price":50000,
    "old_price":60000,
    "sku":"PROD-001",
    "category":"Electronics",
    "brand":"TechBrand",
    "quantity_in_stock":50,
    "image_url":"https://example.com/image.jpg"
  }'

# 6. Update Product (ADMIN ONLY)
curl -X PUT http://localhost:5000/api/products/1 \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"price":45000,"quantity_in_stock":40}'

# 7. Delete Product (ADMIN ONLY)
curl -X DELETE http://localhost:5000/api/products/1 \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

**Query Parameters for /products:**
- `category=Electronics` - Filter by category
- `sort=latest|price_low|price_high|rating` - Sort order
- `page=1` - Page number (default: 1)
- `limit=12` - Items per page (default: 12)

**Expected Status Codes:**
- GET requests: 200 (OK)
- POST: 201 (Created)
- PUT: 200 (Updated)
- DELETE: 204 (No Content)
- Admin endpoints without token: 401 Unauthorized

---

### 🛒 Cart Tests

```bash
# 1. Get Cart
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/cart

# 2. Add to Cart
curl -X POST http://localhost:5000/api/cart \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"productId":1,"quantity":1}'

# 3. Update Cart Item Quantity
curl -X PUT http://localhost:5000/api/cart/1 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"quantity":2}'

# 4. Remove Item from Cart
curl -X DELETE http://localhost:5000/api/cart/1 \
  -H "Authorization: Bearer YOUR_TOKEN"

# 5. Clear Entire Cart
curl -X DELETE http://localhost:5000/api/cart \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Test Scenarios:**
- Add invalid product: Should return 400
- Add quantity more than stock: Should return 400
- Update quantity to 0: Should remove item
- Remove non-existent item: Should return 404

---

### 📋 Order Tests

```bash
# 1. Get User's Orders
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/orders

# 2. Get Single Order
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/orders/1

# 3. Create Order (From Cart)
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "shipping_address":"123 Main St, Karachi, Pakistan",
    "payment_method":"stripe"
  }'

# 4. Update Order Status (ADMIN ONLY)
curl -X PUT http://localhost:5000/api/orders/1 \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"shipped","tracking_number":"TRK123"}'

# 5. Get All Orders (ADMIN ONLY)
curl -H "Authorization: Bearer ADMIN_TOKEN" \
  "http://localhost:5000/api/orders/admin/all?status=pending"
```

**Order Status Values:**
- pending
- processing
- shipped
- delivered
- cancelled

**Create Order Flow:**
1. Add items to cart (`POST /cart`)
2. Create order (`POST /orders`) - cart items become order items
3. Cart is automatically cleared
4. Product stock is decremented

---

### 💳 Payment Tests

```bash
# 1. Create Payment Intent (Stripe)
curl -X POST http://localhost:5000/api/payments/intent \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"orderId":1,"amount":320000}'

# 2. Confirm Payment
curl -X POST http://localhost:5000/api/payments/confirm \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"paymentIntentId":"pi_...","orderId":1}'

# 3. Check Payment Status
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/payments/pi_xxxxx

# 4. Get Payment History
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/payments

# 5. Daraz Payment
curl -X POST http://localhost:5000/api/payments/daraz \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"orderId":1,"amount":320000}'
```

---

### ⭐ Review Tests

```bash
# 1. Get Product Reviews
curl "http://localhost:5000/api/reviews?productId=1&page=1&limit=10"

# 2. Create Review (Only if user purchased product)
curl -X POST http://localhost:5000/api/reviews \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "productId":1,
    "rating":5,
    "title":"Excellent product!",
    "comment":"Very satisfied with this purchase"
  }'

# 3. Update Review
curl -X PUT http://localhost:5000/api/reviews/1 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"rating":4,"title":"Good product","comment":"Updated review"}'

# 4. Delete Review
curl -X DELETE http://localhost:5000/api/reviews/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Rating Values:** 1-5 (integer)

**Auto-Update:** Product rating is automatically recalculated after each review change.

---

### ❤️ Wishlist Tests

```bash
# 1. Get Wishlist
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/wishlist

# 2. Add to Wishlist
curl -X POST http://localhost:5000/api/wishlist \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"productId":1}'

# 3. Check if Product in Wishlist
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/wishlist/check/1

# 4. Remove from Wishlist
curl -X DELETE http://localhost:5000/api/wishlist/1 \
  -H "Authorization: Bearer YOUR_TOKEN"

# 5. Clear Wishlist
curl -X DELETE http://localhost:5000/api/wishlist \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🧪 Integration Test Scenarios

### Scenario 1: Complete Purchase Flow

```bash
# 1. Login
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@techsquare.pk","password":"customer123"}' \
  | grep -o '"token":"[^"]*' | cut -d'"' -f4)

echo "Token: $TOKEN"

# 2. Get Products
curl http://localhost:5000/api/products

# 3. Add Product 1 to Cart
curl -X POST http://localhost:5000/api/cart \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"productId":1,"quantity":1}'

# 4. Add Product 2 to Cart
curl -X POST http://localhost:5000/api/cart \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"productId":2,"quantity":1}'

# 5. View Cart
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:5000/api/cart

# 6. Create Order
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"shipping_address":"123 Main St, Karachi","payment_method":"stripe"}'

# 7. Get Orders
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:5000/api/orders
```

### Scenario 2: Leave Review

```bash
# 1. Login as customer
TOKEN="your_token_here"

# 2. Create Review
curl -X POST http://localhost:5000/api/reviews \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "productId":1,
    "rating":5,
    "title":"Amazing!",
    "comment":"Best product ever"
  }'

# 3. Get Product to See Updated Rating
curl http://localhost:5000/api/products/1
```

### Scenario 3: Admin Operations

```bash
# 1. Login as admin
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@techsquare.pk","password":"admin123"}' \
  | grep -o '"token":"[^"]*' | cut -d'"' -f4)

# 2. Create Product
curl -X POST http://localhost:5000/api/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Admin Product",
    "price":25000,
    "category":"Electronics",
    "quantity_in_stock":100
  }'

# 3. Get All Orders
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:5000/api/orders/admin/all

# 4. Update Order Status
curl -X PUT http://localhost:5000/api/orders/1 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"shipped","tracking_number":"PKG123"}'
```

---

## 🐛 Debugging Tips

### 1. Check Request Headers
```bash
curl -v http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@techsquare.pk","password":"customer123"}'
```
The `-v` flag shows all headers and response details.

### 2. Pretty Print JSON Response
```bash
curl http://localhost:5000/api/products | python -m json.tool
```

### 3. Save Response to File
```bash
curl http://localhost:5000/api/products > response.json
```

### 4. Check Response Headers Only
```bash
curl -I http://localhost:5000/api/products
```

### 5. Test with Different Content-Types
```bash
curl -X POST http://localhost:5000/api/cart \
  -H "Content-Type: application/json" \
  -d '{"productId":1}'
```

---

## 💾 Test Data

### Sample Credentials
```
Admin:
Email: admin@techsquare.pk
Password: admin123

Customer:
Email: customer@techsquare.pk
Password: customer123
```

### Sample Product IDs (After Seed)
- ID 1: Sony WH-1000XM4 Headphones
- ID 2: iPhone 15 Pro
- ID 3: Samsung Tab S9
- ID 4: Dell XPS 13 Laptop
- ID 5: GoPro Hero 12
- ID 6: Nike T-Shirt
- ID 7: Levi's Jeans
- ID 8: Adidas Shoes
- ID 9: Smart LED Lights
- ID 10: Makeup Brush Set

### Sample Categories
- Electronics
- Fashion
- Home & Living
- Beauty

---

## 📊 Status Codes Reference

| Code | Meaning |
|------|---------|
| 200 | OK - Request succeeded |
| 201 | Created - Resource created successfully |
| 204 | No Content - Successful deletion |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing/invalid token |
| 403 | Forbidden - Not allowed (not admin) |
| 404 | Not Found - Resource doesn't exist |
| 429 | Too Many Requests - Rate limited |
| 500 | Server Error - Backend issue |

---

## 🔗 Useful Links

- API Documentation: `backend/README.md`
- Stripe Sandbox: https://dashboard.stripe.com/test/dashboard
- Stripe Test Cards: https://stripe.com/docs/testing
- PostgreSQL Docs: https://www.postgresql.org/docs/

---

## ✅ Quick Validation Checklist

- [ ] Login returns token
- [ ] Token can be used in Authorization header
- [ ] Can add items to cart
- [ ] Can create order from cart
- [ ] Cart is cleared after order
- [ ] Can view order history
- [ ] Can leave review on product
- [ ] Product rating updates after review
- [ ] Admin can create products
- [ ] Rate limiting works (>100 requests in 15 min returns 429)

---

**Happy testing! 🚀**

Use these commands while developing to ensure everything works correctly!
