# 🎯 Admin Panel - Complete Setup

## ⚡ Quick Start (2 Minutes)

### Step 1: Copy the SQL Command
```sql
INSERT INTO users (email, password_hash, first_name, last_name, phone, role, is_active)
VALUES (
  'admin@techsquare.pk',
  '$2a$10$dXJ3SW6G7P50eS3BqvP9KOYxlh9aj91ZH7JstKQiYr94nJh.F2DPi',
  'Admin',
  'TechSquare',
  '+923001234567',
  'admin',
  true
);
```

### Step 2: Execute in Neon Console
1. Go to: https://console.neon.tech
2. Select your project → SQL Editor
3. Paste the command above and run it
4. You'll see: "Query executed successfully"

### Step 3: Login to Admin Panel
1. Go to: http://localhost:3000/login.html
2. **Email**: `admin@techsquare.pk`
3. **Password**: `admin123`
4. Click "Sign In"
5. ✅ You're now on the **Admin Dashboard**!

---

## 📊 What You Can Do in Admin Panel

### Dashboard (📊 Default)
- See total users, products, orders, revenue
- Quick access buttons to other sections

### Users (👥)
- View all registered users
- See user emails, names, roles
- Manage user status

### Products (📦)
- View all products in database
- Add new products
- Edit product details
- Delete products
- See stock levels

### Orders (🛒)
- View all customer orders
- Check order amounts and dates
- Update order status
- Track revenue

### Reviews (⭐)
- See customer product reviews
- View ratings and comments
- Delete inappropriate reviews

---

## 🔑 Authentication Flow

```
User visits login.html
      ↓
Enters credentials
      ↓
POST /api/auth/login (Backend)
      ↓
Backend verifies password with bcrypt
      ↓
Backend checks user role from database
      ↓
Backend returns user + JWT token
      ↓
Frontend saves to localStorage
      ↓
Frontend checks: Is role === 'admin'?
      ├→ YES: Redirect to admin.html ✅
      └→ NO: Redirect to index.html ❌
      ↓
admin.html loads & verifies admin access
      ├→ Valid admin: Show dashboard ✅
      └→ Not admin: Redirect to login ❌
```

---

## 🛠️ Files Created/Modified

### New Files:
- ✅ **admin.html** - Admin dashboard with sidebar and data tables
- ✅ **ADMIN_SETUP.md** - Detailed setup guide
- ✅ **ADMIN_SETUP.sql** - SQL commands for creating admin users

### Modified Files:
- ✅ **login.html** - Now redirects admins to admin.html instead of index.html

---

## 🔐 How Admin Access Works

### 1. User Logs In
Your login credentials are sent to the backend:
```javascript
POST /api/auth/login
{
  "email": "admin@techsquare.pk",
  "password": "admin123"
}
```

### 2. Backend Verifies Password
Backend checks the user in the `users` table:
- Finds user by email
- Compares password with bcrypt hash
- Returns: `{ user: { id, email, role }, token }`

### 3. Frontend Detects Admin Role
```javascript
// In login.html
if (data.user.role === 'admin') {
  window.location.href = 'admin.html';
}
```

### 4. Admin.html Enforces Access
```javascript
// In admin.html
function checkAdminAuth() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user.role !== 'admin') {
    window.location.href = 'login.html'; // Redirect non-admins
  }
}
```

This double-check ensures security! 🔒

---

## 📱 Admin Navigation

Once logged in, use the left sidebar to navigate:

```
🛠️ Admin Panel
├─ 📊 Dashboard
├─ 👥 Users
├─ 📦 Products
├─ 🛒 Orders
├─ ⭐ Reviews
└─ 🚪 Logout
```

---

## 🌍 Environment Details

| Setting | Value |
|---------|-------|
| Frontend URL | `http://localhost:3000` |
| Backend URL | `http://localhost:5000` |
| Database | Neon PostgreSQL |
| Admin Check | User role must be 'admin' |
| Token Storage | localStorage (7-day expiry) |

---

## 🔍 Database Structure

### users table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  phone VARCHAR(20),
  role VARCHAR(20) DEFAULT 'customer',  -- 'customer' or 'admin'
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Key fields for admin access:**
- `role` - Must be `'admin'` (not `'customer'`)
- `is_active` - Must be `true`
- `password_hash` - Must be bcrypt hash (not plaintext)

---

## ⚠️ Common Issues & Solutions

### "Password incorrect" even with right password
**Reason**: Bcrypt hash mismatch
**Solution**: Generate new hash at https://bcrypt.online/

### Admin panel redirects to login page
**Reason**: Role in database is not 'admin' or localStorage was cleared
**Solution**: Verify in Neon Console: `SELECT role FROM users WHERE id = X;`

### Backend not responding
**Reason**: Backend server not running
**Solution**: 
```bash
cd backend
npm run dev
```

### Can't find Neon Console
**Visit**: https://console.neon.tech/
1. Sign in
2. Select your TechSquare project
3. Go to "SQL Editor"

---

## 🚀 Next Steps

### Phase 1: Get Admin Access
1. ✅ Create admin user using SQL above
2. ✅ Login at http://localhost:3000/login.html
3. ✅ See admin dashboard at http://localhost:3000/admin.html

### Phase 2: Test Admin Features
1. View Users tab
2. View Products tab
3. Add sample products
4. View Orders (once customers make purchases)

### Phase 3: Customize for Production
1. Change passwords
2. Create multiple admin accounts
3. Keep JWT_SECRET secret in .env
4. Use HTTPS in production
5. Add audit logging

---

## 📞 Quick Reference

### Admin Login Details
- **URL**: http://localhost:3000/login.html
- **Email**: admin@techsquare.pk
- **Password**: admin123

### Admin Dashboard
- **URL**: http://localhost:3000/admin.html
- **Direct Access**: Only for logged-in admins

### API for Admin (Bearer Token Required)
All admin endpoints need JWT token in header:
```javascript
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

---

## ✅ Verification Checklist

- [ ] Backend running on http://localhost:5000
- [ ] Frontend accessible on http://localhost:3000
- [ ] Admin user created in Neon database
- [ ] User role is 'admin' (not 'customer')
- [ ] User is_active = true
- [ ] Can login with admin@techsquare.pk / admin123
- [ ] Redirected to admin.html after login
- [ ] All dashboard tabs load without errors

---

## 🎉 Success!

When you see this on the screen:
- ✅ Sidebar with navigation menu
- ✅ Dashboard with stats cards
- ✅ Product, Order, User, Review tables
- ✅ Admin logout button

**You're all set!** Your admin panel is fully functional. 🚀

---

**Questions?** Check the detailed guide in [ADMIN_SETUP.md](./ADMIN_SETUP.md)
