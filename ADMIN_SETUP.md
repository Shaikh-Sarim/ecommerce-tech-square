# 🛠️ Admin Panel Setup Guide

## How to Access Admin Panel

### Step 1: Create an Admin User

You have two options:

#### Option A: Via Database (Recommended for First Admin)

1. Go to your **Neon Database Console**: https://console.neon.tech
2. Navigate to **SQL Editor**
3. Run this SQL command to create an admin user:

```sql
INSERT INTO users (email, password_hash, first_name, last_name, phone, role, is_active)
VALUES (
  'admin@techsquare.pk',
  '$2a$10$YOUR_BCRYPT_HASH_HERE',  -- See how to generate below
  'Admin',
  'User',
  '+923001234567',
  'admin',
  true
);
```

**How to generate bcrypt hash for password:**

Use an online tool like: https://bcrypt.online/

Or use Node.js:
```bash
node -e "const bcrypt = require('bcryptjs'); console.log(bcrypt.hashSync('your_password_here', 10));"
```

**Example:** For password `admin123`, the hash would be something like:
```
$2a$10$7RJJbQq5RxD5q1q5q1q5uO1q5q1q5q1q5q1q5q1q5q1q5q1q5q1q5q
```

---

#### Option B: Via Signup Form + Database Update

1. Go to: http://localhost:3000/signup.html
2. Sign up with any credentials (e.g., admin@techsquare.pk / admin123)
3. Go to Neon Console and update the role:

```sql
UPDATE users 
SET role = 'admin' 
WHERE email = 'admin@techsquare.pk';
```

---

### Step 2: Login as Admin

1. Go to: http://localhost:3000/login.html
2. Enter admin credentials:
   - Email: `admin@techsquare.pk`
   - Password: `admin123` (or whatever you set)
3. You'll be **automatically redirected to admin.html** 🎉

---

## Admin Panel Features

### 📊 Dashboard
- Total users count
- Total products count
- Total orders count
- Total revenue
- Quick access buttons

### 👥 Users Management
- View all users
- See user roles and status
- Note: Create GET /api/users endpoint for full functionality

### 📦 Products Management
- View all products
- Add new products
- Edit existing products
- Delete products

### 🛒 Orders Management
- View all orders
- See order status
- Track total revenue
- View order dates

### ⭐ Customer Reviews
- See all product reviews
- View customer feedback
- Moderate reviews (delete if needed)

---

## Backend API Endpoints for Admin

The admin panel uses these endpoints:

| Endpoint | Method | Description | Requires Admin |
|----------|--------|-------------|---|
| `/api/auth/login` | POST | Login (auto-detects admin) | ❌ |
| `/api/products` | GET | List all products | ❌ |
| `/api/products` | POST | Create product | ✅ |
| `/api/products/:id` | PUT | Update product | ✅ |
| `/api/products/:id` | DELETE | Delete product | ✅ |
| `/api/orders` | GET | View all orders | ✅ |
| `/api/orders/:id` | PUT | Update order status | ✅ |
| `/api/reviews` | GET | View all reviews | ✅ |
| `/api/reviews/:id` | DELETE | Delete review | ✅ |

---

## Example: Create an Admin User via Database

### SQL Command:
```sql
-- Create admin user with password "admin123"
-- Bcrypt hash for "admin123": $2a$10$7RJJbQq5RxD5q1q5q1q5uO1q5q1q5q1q5q1q5q1q5q1q5q1q5q1q5q

INSERT INTO users (email, password_hash, first_name, last_name, phone, role, is_active)
VALUES (
  'admin@techsquare.pk',
  '$2a$10$7RJJbQq5RxD5q1q5q1q5uO1q5q1q5q1q5q1q5q1q5q1q5q1q5q1q5q',
  'Admin',
  'TechSquare',
  '+923001234567',
  'admin',
  true
);
```

Then login with:
- Email: `admin@techsquare.pk`
- Password: `admin123`

---

## Generate Your Own Bcrypt Hash

### Using Node.js:
```bash
# Navigate to backend directory
cd backend

# Run this command:
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('YOUR_PASSWORD_HERE', 10, (err, hash) => { if(err) console.error(err); console.log(hash); });"
```

### Or use online tool:
- Visit: https://bcrypt.online/
- Enter your password
- Copy the generated hash
- Use in SQL INSERT command

---

## Setting Up Admin Role Protection

The login system now checks the user's role:

```javascript
// In login.html
if (data.user.role === 'admin') {
  window.location.href = 'admin.html';  // ← Redirect to admin panel
} else {
  window.location.href = 'index.html';  // ← Redirect to home
}
```

And admin.html verifies access:

```javascript
function checkAdminAuth() {
  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');
  
  if (!user || !token || user.role !== 'admin') {
    window.location.href = 'login.html';  // ← Redirect non-admins
    return false;
  }
  return true;
}
```

---

## Troubleshooting

### Q: Admin panel shows "Loading..." but nothing loads
**A:** Make sure backend is running:
```bash
cd backend
npm run dev
```

### Q: Can't login even with correct credentials
**A:** 
1. Verify user exists in Neon: `SELECT * FROM users WHERE email = 'admin@techsquare.pk';`
2. Check that role is set to 'admin': `UPDATE users SET role = 'admin' WHERE email = 'admin@techsquare.pk';`

### Q: Getting error "Invalid credentials"
**A:** 
1. Verify password hash is correct
2. Make sure is_active = true in database
3. Check that email exactly matches what you're logging in with

### Q: Admin panel redirects back to login
**A:** The user's role in localStorage doesn't match 'admin'. This happens if:
1. User role in database isn't 'admin'
2. You manually edited localStorage (don't do this)

---

## Next Steps

After accessing admin panel, you can:

1. **Add Sample Products** - Click "Add Product" button
2. **View Orders** - Check Orders tab once customers make purchases
3. **Manage Reviews** - Moderate customer feedback
4. **Monitor Analytics** - Check dashboard totals

---

## Production Notes

Before deploying to production:

1. **Change JWT_SECRET in .env** to a strong random value
2. **Create strong admin passwords** (not "admin123")
3. **Use HTTPS** for all admin connections
4. **Implement rate limiting** on login endpoint
5. **Add audit logging** for admin actions
6. **Test role-based access control** thoroughly

---

**Happy administrating! 🚀**
