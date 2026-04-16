# 🚀 Quick Start Checklist

Follow this checklist to get your TechSquare e-commerce platform running in 30 minutes.

## Phase 1: Database & Backend Setup (15 min)

### Step 1: Install PostgreSQL
- [ ] Download from https://www.postgresql.org/download/
- [ ] Run installer
- [ ] Set password for `postgres` user (remember it!)
- [ ] Default port: 5432

### Step 2: Create Database
```bash
# Open Command Prompt / Terminal and run:
createdb -U postgres techsquare

# If that doesn't work, use psql:
psql -U postgres
# Inside psql:
# CREATE DATABASE techsquare;
# \q
```

### Step 3: Configure Backend
- [ ] Navigate to `backend` folder
- [ ] Copy `.env.example` to `.env` (don't delete example!)
- [ ] Edit `.env` with your database password:
  ```
  DB_HOST=localhost
  DB_PORT=5432
  DB_NAME=techsquare
  DB_USER=postgres
  DB_PASSWORD=your_postgres_password_here
  ```

### Step 4: Install Dependencies
```bash
cd backend
npm install
```
- [ ] Wait for installation to complete (1-2 minutes)
- [ ] Check for any errors

### Step 5: Initialize Database
```bash
npm run migrate
```
- [ ] Should see: ✓ Database tables initialized successfully

### Step 6: Seed Sample Data (Optional but Recommended)
```bash
npm run seed
```
- [ ] Should see admin & customer users created
- [ ] Should see 10 sample products created

### Step 7: Start Backend Server
```bash
npm run dev
```
- [ ] Should see: ✅ Server is running on http://localhost:5000
- [ ] Should see: ✓ Database connection established
- [ ] Server is now running!

**Checklist:**
- [ ] PostgreSQL installed and running
- [ ] Database `techsquare` created
- [ ] `.env` file configured with DB password
- [ ] `npm install` completed
- [ ] `npm run migrate` succeeded
- [ ] `npm run seed` succeeded
- [ ] `npm run dev` is running
- [ ] See server startup message in terminal

---

## Phase 2: Test Backend API (5 min)

Open a new terminal/command prompt (keep `npm run dev` running in first terminal).

### Quick API Test
```bash
# Test 1: Check if server is running
curl http://localhost:5000/api/health

# Test 2: Login to get token
curl -X POST http://localhost:5000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"customer@techsquare.pk\",\"password\":\"customer123\"}"

# Test 3: Get products (copy token from previous response)
curl -H "Authorization: Bearer YOUR_TOKEN_HERE" ^
  http://localhost:5000/api/products
```

**Or Use Postman:**
- [ ] Download Postman: https://www.postman.com/downloads/
- [ ] Click "File" → "Import"
- [ ] Select `backend/TechSquare-API.postman_collection.json`
- [ ] Set `token` variable in Postman after login
- [ ] Test endpoints

**Checklist:**
- [ ] Server responds to health check
- [ ] Can login with customer@techsquare.pk / customer123
- [ ] Can get products list

---

## Phase 3: Frontend Integration (10 min)

### Update Frontend Configuration

Open `script.js` in your frontend folder and add at the very top:

```javascript
// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Load user data from localStorage on page load
document.addEventListener('DOMContentLoaded', function() {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  if (token && user) {
    console.log('User logged in:', JSON.parse(user));
  }
});

// API Helper function
async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  try {
    const response = await fetch(url, { ...options, headers });
    if (!response.ok && response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    showToast(error.message || 'Something went wrong');
    throw error;
  }
}
```

### Update Login Function

Replace your login handler with:

```javascript
async function handleLogin(email, password) {
  try {
    const data = await apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    showToast('Logged in successfully!');
    // Reload page to update UI
    location.reload();
  } catch (error) {
    showToast('Login failed');
  }
}
```

See `FRONTEND_INTEGRATION.md` for complete integration guide with all functions.

**Checklist:**
- [ ] Added API_BASE_URL to script.js
- [ ] Added apiCall() helper function
- [ ] Updated login function
- [ ] Frontend can open in browser without errors

---

## Phase 4: Test Complete Flow (10 min)

### Test User Authentication
1. [ ] Open `index.html` in browser
2. [ ] Click "Login" button (if exists) or find login section
3. [ ] Try logging in with:
   - Email: `customer@techsquare.pk`
   - Password: `customer123`
4. [ ] Should see "Logged in successfully!" toast

### Test Products & Cart
1. [ ] Refresh page after login
2. [ ] Click "Add to Cart" on any product
3. [ ] Should see "Added to cart!" toast
4. [ ] Check browser DevTools Console (F12) for errors
5. [ ] Check LocalStorage (F12 → Application → LocalStorage)
   - Should see `token` saved
   - Should see `user` saved

### Test Order Creation
1. [ ] Go to `/cart` page (if exists)
2. [ ] Click "Checkout" button
3. [ ] Enter shipping address
4. [ ] Click "Place Order"
5. [ ] Should show order confirmation

**Checklist:**
- [ ] Login works
- [ ] Token saved in localStorage
- [ ] Can add items to cart
- [ ] Can create order
- [ ] No errors in browser console

---

## 🎉 Success! Your E-commerce Platform is Running!

### What You Have Now:

✅ **Modern Frontend**
- 5 beautiful pages (Home, Electronics, Fashion, Deals, About)
- 20+ CSS animations
- Responsive design
- Shopping cart functionality

✅ **Production Backend**
- 7 controllers (auth, products, cart, orders, payments, reviews, wishlist)
- 10 database tables
- JWT authentication
- Stripe payment integration
- Role-based admin features

✅ **Sample Data**
- Admin user: admin@techsquare.pk / admin123
- Customer user: customer@techsquare.pk / customer123
- 10 sample products
- 4 product categories

---

## 📚 Documentation References

When you need help:

1. **API Documentation** → `backend/README.md`
   - All endpoint details, request/response examples

2. **Setup Troubleshooting** → `backend/SETUP.md`
   - Database setup, environment variables, common issues

3. **Frontend Integration** → `FRONTEND_INTEGRATION.md`
   - How to complete all frontend API integration
   - All functions you need to update

4. **Project Overview** → `PROJECT_README.md`
   - Full project structure and features

---

## ⚠️ Common Issues & Quick Fixes

### "Cannot connect to database"
```bash
# Check PostgreSQL is running
# Windows: Look for postgres service
# Mac: brew services list
# Linux: sudo systemctl status postgresql

# Test with:
psql -U postgres -h localhost
```

### "Port 5000 already in use"
```bash
# Change port in .env:
PORT=5001

# Or kill process (Windows PowerShell):
Stop-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess -Force
```

### "npm run migrate fails"
```bash
# Make sure database exists:
createdb -U postgres techsquare

# Check .env database credentials

# Try again:
npm run migrate
```

### "Frontend API calls fail"
- [ ] Make sure `npm run dev` is running in backend terminal
- [ ] Check API_BASE_URL is `http://localhost:5000/api` in script.js
- [ ] Check browser console (F12) for errors
- [ ] Check backend terminal for request logs

---

## 🚀 Next Steps After Getting It Running

1. **Add Your Products** - Replace sample products
2. **Customize Branding** - Update logo, colors, company name
3. **Configure Stripe** - Get real API keys from stripe.com
4. **Test Payments** - Use Stripe test cards
5. **Deploy to Production** - Render, Heroku, or AWS
6. **Set Up Email** - Configure SMTP for notifications
7. **Add Analytics** - Track user behavior
8. **Go Live!** - Launch your store

---

## 💡 Pro Tips

✅ Keep `npm run dev` running while developing
✅ Use browser DevTools (F12) to debug frontend
✅ Check backend terminal logs for API errors
✅ Use Postman to test API before updating frontend
✅ Always backup your database before major changes
✅ Test payment flow in Stripe sandbox before going live

---

## 📞 Need Help?

1. **Read the docs** - Backend/README.md has all API details
2. **Check the integration guide** - FRONTEND_INTEGRATION.md shows all code samples
3. **Use Postman** - Test endpoints independently
4. **Check console** - Browser (F12) and terminal logs show errors

---

**🎯 Goal: You should have a working e-commerce site in 30 minutes!**

Start with Step 1 above and follow the checklist. Good luck! 🚀
