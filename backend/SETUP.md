# Backend Setup Guide

Follow these steps to get your backend up and running locally.

## Step 1: Install PostgreSQL

### Windows
1. Download from https://www.postgresql.org/download/windows/
2. Run installer
3. During installation:
   - Set password for postgres superuser (remember this!)
   - Port: 5432 (default)
   - Locale: English

### macOS
```bash
brew install postgresql
brew services start postgresql
```

### Linux (Ubuntu)
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

## Step 2: Create Database

### Option A: Using psql Command Line

```bash
# Login to PostgreSQL
psql -U postgres

# In psql prompt, create database:
CREATE DATABASE techsquare;

# Exit
\q
```

### Option B: Using pgAdmin GUI
1. Download from https://www.pgadmin.org/
2. Open pgAdmin
3. Right-click Databases → Create → Database
4. Name: `techsquare`
5. Click Create

## Step 3: Configure Environment Variables

```bash
# In backend folder
cp .env.example .env

# Edit .env file with your settings:
```

**.env Configuration:**
```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=techsquare
DB_USER=postgres
DB_PASSWORD=your_postgres_password

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your_super_secret_jwt_key_here_min_32_chars
REFRESH_TOKEN_SECRET=your_refresh_secret_key_here_min_32_chars

# Stripe (get from stripe.com dashboard)
STRIPE_SECRET_KEY=sk_test_your_stripe_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_key_here

# CORS
CORS_ORIGIN=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Cache & Upload
CACHE_TTL_SECONDS=3600
UPLOAD_DIR=./uploads

# Email (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Frontend
FRONTEND_URL=http://localhost:3000

# Daraz API (when integrating)
DARAZ_API_KEY=your_daraz_key
DARAZ_API_SECRET=your_daraz_secret
```

**To Generate Secure JWT Secrets:**

Windows (PowerShell):
```powershell
[Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes([System.Guid]::NewGuid().ToString() + [System.Guid]::NewGuid().ToString()))
```

macOS/Linux:
```bash
openssl rand -base64 32
```

## Step 4: Install Dependencies

```bash
# Navigate to backend folder
cd backend

# Install npm packages
npm install

# Verify installation
npm list
```

## Step 5: Initialize Database

```bash
# Create tables and indexes
npm run migrate

# You should see:
# ✓ Database connection established
# ✓ Database tables initialized successfully
```

## Step 6: Seed Sample Data (Optional)

```bash
npm run seed

# You should see:
# ✓ Database cleared
# ✓ Admin user created: admin@techsquare.pk (password: admin123)
# ✓ Customer user created: customer@techsquare.pk (password: customer123)
# ✓ 4 categories created
# ✓ 10 products created
```

**Test Credentials:**
```
Admin:
Email: admin@techsquare.pk
Password: admin123

Customer:
Email: customer@techsquare.pk
Password: customer123
```

## Step 7: Start Development Server

```bash
npm run dev

# You should see:
# ✓ Database connection established
# ✓ Database tables initialized
# ✅ Server is running on http://localhost:5000
# 📚 API Documentation: http://localhost:5000/api
# 🌍 Environment: development
# 🔐 CORS Origin: http://localhost:3000
```

Server is now ready! 🚀

## Step 8: Test the API

### Option A: Using cURL

```bash
# Test health endpoint
curl http://localhost:5000/api/health

# Login as customer
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "customer@techsquare.pk",
    "password": "customer123"
  }'

# Get products
curl http://localhost:5000/api/products
```

### Option B: Using Postman

1. Download Postman: https://www.postman.com/downloads/
2. Create new collection
3. Add requests:
   - GET: http://localhost:5000/api/products
   - POST: http://localhost:5000/api/auth/login
   - etc.

### Option C: Using VS Code REST Client

Create `test.http` file:
```
GET http://localhost:5000/api/products

###

POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "customer@techsquare.pk",
  "password": "customer123"
}
```

Install REST Client extension and click "Send Request"

## Step 9: Connect Frontend to Backend

Update `frontend/script.js` to use API endpoints:

```javascript
const API_URL = 'http://localhost:5000/api';

async function loginUser(email, password) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await response.json();
  if (data.token) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
  }
  return data;
}

async function getProducts() {
  const response = await fetch(`${API_URL}/products`);
  return response.json();
}
```

## Troubleshooting

### "Cannot connect to database"
```bash
# Check PostgreSQL is running
# Windows: Look for postgres in Services
# Mac: brew services list
# Linux: sudo systemctl status postgresql

# Test connection:
psql -U postgres -h localhost
```

### "Port 5000 already in use"
```bash
# Change PORT in .env
PORT=5001

# Or kill process using port:
# Windows (PowerShell): Stop-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess
# Mac/Linux: lsof -ti:5000 | xargs kill -9
```

### "npm install fails"
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules
rm -r node_modules

# Reinstall
npm install
```

### "Database table already exists"
```bash
# Drop database and recreate:
dropdb techsquare
createdb techsquare

# Then run migrate again:
npm run migrate
```

## Available Commands

```bash
npm run dev          # Start development server with hot-reload
npm run build        # Compile TypeScript to JavaScript
npm run start        # Start production server
npm run migrate      # Initialize database tables
npm run seed         # Populate sample data
npm run test         # Run tests (if configured)
```

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.ts        # PostgreSQL connection pool
│   ├── middleware/
│   │   └── auth.ts            # JWT verification & error handler
│   ├── controllers/
│   │   ├── authController.ts  # Signup, login, profile
│   │   ├── productController.ts
│   │   ├── cartController.ts
│   │   ├── orderController.ts
│   │   ├── paymentController.ts
│   │   ├── reviewController.ts
│   │   └── wishlistController.ts
│   ├── types/
│   │   └── index.ts           # TypeScript interfaces
│   ├── migrations/
│   │   └── init.ts            # Create database tables
│   ├── routes/
│   │   └── index.ts           # All API endpoints
│   ├── seeds/
│   │   └── index.ts           # Sample data
│   └── server.ts              # Express app setup
├── dist/                       # Compiled JavaScript (after build)
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## Next Steps

1. ✅ Set up PostgreSQL database
2. ✅ Configure .env file
3. ✅ Run `npm install`
4. ✅ Run `npm run migrate`
5. ✅ Run `npm run seed` (optional)
6. ✅ Start server: `npm run dev`
7. ✅ Test API endpoints
8. ✅ Integrate frontend with backend API
9. Deploy to production (Render, Heroku, AWS, etc.)

## Support Resources

- PostgreSQL Docs: https://www.postgresql.org/docs/
- Express Docs: https://expressjs.com/
- Stripe API: https://stripe.com/docs/api
- TypeScript: https://www.typescriptlang.org/docs/

Good luck! 🎉
