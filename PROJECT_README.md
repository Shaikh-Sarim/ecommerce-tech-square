# TechSquare - Modern E-Commerce Platform 🛍️

A full-stack, production-ready e-commerce platform with a modern animated frontend and complete REST API backend.

## 📸 Features Overview

### Frontend Features
- ✨ **Modern Animated Design** - 20+ smooth CSS animations
- 📱 **Responsive Layout** - Works on desktop, tablet, and mobile
- 🏠 **5 Full Pages** - Home, Electronics, Fashion, Deals, About
- 🛒 **Shopping Cart** - Add, remove, and manage items
- ❤️ **Wishlist** - Save favorite products
- 🔍 **Product Filtering** - By category and attributes
- 📱 **Mobile Menu** - Hamburger navigation
- 🎨 **Modern UI Components** - Cards, buttons, badges, animations

### Backend Features
- 🔐 **JWT Authentication** - Secure login/signup with token-based auth
- 📦 **Product Management** - Full CRUD with categories
- 🛒 **Shopping Cart System** - Real-time cart management
- 📋 **Order Management** - Create, track, and manage orders
- 💳 **Payment Processing** - Stripe integration + Daraz support
- ⭐ **Reviews & Ratings** - Product reviews with automatic rating
- ❤️ **Wishlist** - Save products for later
- 👨‍💼 **Admin Dashboard** - Manage products and orders
- 📊 **Database** - PostgreSQL with proper relationships
- 🔒 **Security** - Helmet, CORS, rate limiting
- 📈 **Production Ready** - Error handling, logging, middleware

## 🎯 Project Structure

```
e-commerce/
├── 📁 frontend/                    # Your existing HTML/CSS/JS files
│   ├── index.html                  # Home page
│   ├── electronics.html            # Electronics category
│   ├── fashion.html                # Fashion products
│   ├── deals.html                  # Flash sales
│   ├── about.html                  # About company
│   ├── styles.css                  # Modern animated styles
│   ├── script.js                   # Shared utilities & API integration
│   └── README.md
│
├── 📁 backend/                     # Node.js/Express REST API
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts         # PostgreSQL connection pool
│   │   ├── middleware/
│   │   │   └── auth.ts             # JWT & error handling
│   │   ├── controllers/
│   │   │   ├── authController.ts
│   │   │   ├── productController.ts
│   │   │   ├── cartController.ts
│   │   │   ├── orderController.ts
│   │   │   ├── paymentController.ts
│   │   │   ├── reviewController.ts
│   │   │   └── wishlistController.ts
│   │   ├── routes/
│   │   │   └── index.ts            # All API endpoints
│   │   ├── types/
│   │   │   └── index.ts            # TypeScript interfaces
│   │   ├── migrations/
│   │   │   └── init.ts             # Database schema
│   │   ├── seeds/
│   │   │   └── index.ts            # Sample data
│   │   └── server.ts               # Express app entry point
│   ├── dist/                       # Compiled JavaScript (generated)
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   ├── README.md                   # API Documentation
│   ├── SETUP.md                    # Setup instructions
│   └── TechSquare-API.postman_collection.json
│
├── FRONTEND_INTEGRATION.md         # How to connect frontend to backend
└── Project Overview               # This file
```

## 🚀 Quick Start

### 1. Backend Setup (First Time)

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create .env file with your database credentials
cp .env.example .env
# Edit .env with your PostgreSQL credentials

# Initialize database
npm run migrate

# Seed sample data (optional)
npm run seed

# Start development server
npm run dev

# Server will be running on http://localhost:5000/api
```

### 2. Frontend Setup

The frontend files are already created and styled. To connect to the backend:

1. Open `script.js` in your frontend folder
2. Add the API configuration (see FRONTEND_INTEGRATION.md)
3. Open `index.html` in your browser
4. Test by signing up and adding products to cart

### 3. Testing

Use Postman to test API endpoints:

1. Import `backend/TechSquare-API.postman_collection.json` into Postman
2. Set variable `token` with your JWT token from login response
3. Test all endpoints

## 📚 Documentation

- **Backend API** → See [backend/README.md](backend/README.md)
  - Complete API endpoint documentation
  - Request/response examples
  - Error codes and handling

- **Backend Setup** → See [backend/SETUP.md](backend/SETUP.md)
  - Step-by-step setup instructions
  - Database configuration
  - Environment variables
  - Troubleshooting guide

- **Frontend Integration** → See [FRONTEND_INTEGRATION.md](FRONTEND_INTEGRATION.md)
  - How to connect frontend to backend API
  - Update existing functions with API calls
  - Authentication flow
  - Error handling

## 🔑 Test Credentials

After running `npm run seed`:

```
Admin Account:
Email: admin@techsquare.pk
Password: admin123

Customer Account:
Email: customer@techsquare.pk
Password: customer123
```

## 💻 Technology Stack

### Frontend
- **HTML5** - Semantic structure
- **CSS3** - Modern styling with animations
- **JavaScript (ES6+)** - Interactive features, localStorage
- **Bootstrap Grid** - Responsive layout

### Backend
- **Node.js** - JavaScript runtime
- **TypeScript** - Type-safe code
- **Express.js** - Web framework
- **PostgreSQL** - Relational database
- **JWT** - Authentication tokens
- **Stripe** - Payment processing
- **Bcryptjs** - Password hashing

## 📝 Key Files

### Frontend
- `styles.css` - 20+ animations, component styles, responsive design
- `script.js` - Shared utilities, API integration, localStorage
- `index.html` - Home page with hero, products, features
- `electronics.html`, `fashion.html`, `deals.html`, `about.html` - Category pages

### Backend
- `src/server.ts` - Express app with middleware
- `src/routes/index.ts` - 46+ API endpoints
- `src/controllers/*` - Business logic for each feature
- `src/migrations/init.ts` - Database schema (10 tables)
- `src/seeds/index.ts` - Sample data

## 🔗 API Endpoints Summary

### Authentication
- `POST /api/auth/signup` - Create account
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile

### Products
- `GET /api/products` - List all products (paginated)
- `GET /api/products/:id` - Get product details
- `GET /api/categories` - Get all categories
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Shopping Cart
- `GET /api/cart` - Get cart items
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:itemId` - Update quantity
- `DELETE /api/cart/:itemId` - Remove item
- `DELETE /api/cart` - Clear cart

### Orders
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get order details
- `POST /api/orders` - Create order
- `PUT /api/orders/:id` - Update order (admin)
- `GET /api/orders/admin/all` - View all orders (admin)

### Payments
- `POST /api/payments/intent` - Create Stripe intent
- `POST /api/payments/confirm` - Confirm payment
- `POST /api/payments/daraz` - Create Daraz payment
- `GET /api/payments` - Payment history

### Reviews
- `GET /api/reviews` - Get product reviews
- `POST /api/reviews` - Create review
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review

### Wishlist
- `GET /api/wishlist` - Get wishlist
- `POST /api/wishlist` - Add to wishlist
- `GET /api/wishlist/check/:productId` - Check if in wishlist
- `DELETE /api/wishlist/:productId` - Remove from wishlist
- `DELETE /api/wishlist` - Clear wishlist

## 🗄️ Database Schema

10 tables with proper relationships:

1. **users** - Account information, roles (admin/customer)
2. **products** - Product catalog with pricing and stock
3. **categories** - Product categories with emoji icons
4. **carts** - User shopping carts
5. **cart_items** - Items in each cart
6. **orders** - Order history with status
7. **order_items** - Items in each order
8. **reviews** - Product reviews and ratings
9. **wishlist** - Saved products
10. **payments** - Payment records with Stripe integration

## 🔒 Security Features

- ✅ JWT token-based authentication
- ✅ Bcryptjs password hashing
- ✅ Helmet security headers
- ✅ CORS configuration
- ✅ Rate limiting (100 requests/15 min per IP)
- ✅ Input validation
- ✅ Role-based access control
- ✅ Secure database connection pooling

## 📦 Installation Summary

1. **Install PostgreSQL** - Create `techsquare` database
2. **Backend Setup** - `npm install`, configure `.env`, run migrations
3. **Seed Data** - Run `npm run seed` (optional)
4. **Start Backend** - `npm run dev` on port 5000
5. **Update Frontend** - Add API configuration to `script.js`
6. **Open Frontend** - Visit `index.html` in browser
7. **Test Integration** - Sign up, add items, create order

## 🚀 Deployment

### Deploy Backend

Options:
- **Render** - `npm run build && npm start`
- **Heroku** - Push to Heroku git remote
- **AWS** - EC2 with Node.js + RDS PostgreSQL
- **DigitalOcean** - App Platform or Droplet
- **Railway** - One-click PostgreSQL + Node.js

### Deploy Frontend

Options:
- **GitHub Pages** - Static hosting
- **Vercel** - Automatic deployments
- **Netlify** - Drag-and-drop or git
- **Same server** - Update CORS_ORIGIN in backend

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong JWT secrets (32+ chars)
- [ ] Configure real Stripe keys
- [ ] Use secure database password
- [ ] Set CORS_ORIGIN to your frontend domain
- [ ] Enable HTTPS
- [ ] Configure email notifications (SMTP)
- [ ] Set up error logging/monitoring
- [ ] Run database backups
- [ ] Test payment flow end-to-end

## 🆘 Troubleshooting

### Backend Issues
- **"Cannot connect to database"** → Check PostgreSQL is running, verify .env credentials
- **"Port already in use"** → Change PORT in .env or kill process using port 5000
- **"CORS error"** → Check frontend URL matches CORS_ORIGIN in .env

### Frontend Issues
- **"API calls not working"** → Make sure backend is running, check API_BASE_URL in script.js
- **"Login not working"** → Check credentials, verify database has seed data (`npm run seed`)
- **"Cart not saving"** → Ensure localStorage is enabled, check browser console for errors

### Database Issues
- **"Table already exists"** → Drop and recreate database, then run migrations again
- **"Foreign key constraint"** → Ensure seed data was created before testing orders
- **"Query timeout"** → Check database connection, increase pool size in .env

## 📞 Support

### Documentation Links
- Express.js: https://expressjs.com/
- PostgreSQL: https://www.postgresql.org/docs/
- Stripe API: https://stripe.com/docs/api
- TypeScript: https://www.typescriptlang.org/

### Common Issues
- See backend/SETUP.md for setup troubleshooting
- See FRONTEND_INTEGRATION.md for integration issues
- Check browser console (F12) for JavaScript errors
- Check terminal output for backend errors

## 📄 License

MIT License - Feel free to use, modify, and distribute

## 🎉 Next Steps

1. ✅ Follow backend/SETUP.md to set up database and server
2. ✅ Test API with Postman (import TechSquare-API.postman_collection.json)
3. ✅ Follow FRONTEND_INTEGRATION.md to connect frontend to API
4. ✅ Update your domain name and branding
5. ✅ Configure payment gateways (Stripe, Daraz)
6. ✅ Deploy to production

---

**Built with ❤️ for your e-commerce success!**

Start by reading [backend/SETUP.md](backend/SETUP.md) to get your backend running. 🚀
