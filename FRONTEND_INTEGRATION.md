# Frontend-Backend Integration Guide

This guide shows you how to integrate your frontend with the TechSquare backend API.

## Overview

The frontend currently has mock functions that work entirely in the browser. Now we'll replace them with real API calls to the backend server running on `http://localhost:5000/api`.

## Step 1: Update script.js with API Base URL

At the top of `script.js`, add:

```javascript
// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';
let currentUser = null;
let authToken = localStorage.getItem('token') || null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
  loadUserData();
  setActiveNavLink();
  setupWishlist();
});

// Load user data from localStorage
function loadUserData() {
  const stored = localStorage.getItem('user');
  if (stored) {
    try {
      currentUser = JSON.parse(stored);
      authToken = localStorage.getItem('token');
    } catch (e) {
      console.log('User data not found');
    }
  }
}

// API Helper: Make authenticated requests
async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers
    });

    if (!response.ok) {
      if (response.status === 401) {
        // Token expired, clear and redirect to login
        handleLogout();
        throw new Error('Session expired. Please log in again.');
      }
      const error = await response.json();
      throw new Error(error.error || 'API request failed');
    }

    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    showToast(error.message || 'Something went wrong');
    throw error;
  }
}
```

## Step 2: Authentication Functions

Replace authentication placeholder functions with real API calls:

```javascript
// Signup
async function handleSignup(email, password, firstName, lastName, phone) {
  try {
    const data = await apiCall('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        first_name: firstName,
        last_name: lastName,
        phone
      })
    });

    // Save token and user data
    authToken = data.token;
    currentUser = data.user;
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    showToast('Account created successfully!');
    closeSignupModal();
    updateAuthUI();
    return true;
  } catch (error) {
    console.error('Signup error:', error);
    return false;
  }
}

// Login
async function handleLogin(email, password) {
  try {
    const data = await apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    // Save token and user data
    authToken = data.token;
    currentUser = data.user;
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    showToast('Logged in successfully!');
    closeLoginModal();
    updateAuthUI();
    return true;
  } catch (error) {
    console.error('Login error:', error);
    return false;
  }
}

// Logout
function handleLogout() {
  authToken = null;
  currentUser = null;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('cart');
  showToast('Logged out successfully');
  updateAuthUI();
  // Redirect to home
  window.location.href = '/';
}

// Update UI based on auth status
function updateAuthUI() {
  const loginBtn = document.querySelector('[data-action="login"]');
  const profileBtn = document.querySelector('[data-action="profile"]');
  
  if (currentUser && authToken) {
    if (loginBtn) loginBtn.style.display = 'none';
    if (profileBtn) {
      profileBtn.style.display = 'block';
      profileBtn.innerHTML = `👤 ${currentUser.first_name || currentUser.email}`;
    }
  } else {
    if (loginBtn) loginBtn.style.display = 'block';
    if (profileBtn) profileBtn.style.display = 'none';
  }
}
```

## Step 3: Product Functions

```javascript
// Get all products
async function loadProducts(category = null, sort = 'latest', page = 1) {
  try {
    let endpoint = `/products?page=${page}&limit=12&sort=${sort}`;
    if (category && category !== 'all') {
      endpoint += `&category=${category}`;
    }

    const data = await apiCall(endpoint);
    displayProducts(data.data);
    return data;
  } catch (error) {
    console.error('Error loading products:', error);
  }
}

// Get single product
async function getProductDetails(productId) {
  try {
    const data = await apiCall(`/products/${productId}`);
    return data;
  } catch (error) {
    console.error('Error loading product:', error);
  }
}

// Get categories
async function loadCategories() {
  try {
    const data = await apiCall('/categories');
    displayCategories(data.data || data);
    return data;
  } catch (error) {
    console.error('Error loading categories:', error);
  }
}

// Display products in grid
function displayProducts(products) {
  const grid = document.querySelector('.prod-grid');
  if (!grid) return;

  grid.innerHTML = products.map(product => `
    <div class="prod-card" style="animation: fadeInUp 0.6s ease-out;">
      <div class="prod-image">
        <img src="${product.image_url || '/placeholder.jpg'}" alt="${product.name}">
        ${product.badge ? `<span class="badge">${product.badge}</span>` : ''}
      </div>
      <div class="prod-info">
        <h3>${product.name}</h3>
        <div class="stars">⭐ ${product.rating || 4.5}</div>
        <div class="price">
          <span class="current">Rs ${product.price.toLocaleString()}</span>
          ${product.old_price ? `<span class="old">Rs ${product.old_price.toLocaleString()}</span>` : ''}
        </div>
        <div class="prod-actions">
          <button class="btn btn-primary" onclick="addToCartHandler(${product.id}, '${product.name}', ${product.price})">
            🛒 Add to Cart
          </button>
          <button class="btn btn-icon" onclick="toggleWishlist(${product.id}, this)">❤️</button>
        </div>
      </div>
    </div>
  `).join('');
}

// Display categories
function displayCategories(categories) {
  const container = document.querySelector('.category-grid');
  if (!container) return;

  container.innerHTML = categories.map(cat => `
    <div class="cat-card" onclick="filterCat(this, '${cat.name}')">
      <span class="cat-emoji">${cat.emoji || '📦'}</span>
      <h4>${cat.name}</h4>
    </div>
  `).join('');
}

// Find product price dynamically (for add to cart)
let productCache = {};

async function getProductPriceAndName(productId) {
  if (!productCache[productId]) {
    const product = await getProductDetails(productId);
    productCache[productId] = {
      name: product.product.name,
      price: product.product.price
    };
  }
  return productCache[productId];
}
```

## Step 4: Cart Functions

```javascript
// Add to cart
async function addToCartHandler(productId, productName, price) {
  if (!authToken) {
    showToast('Please log in to add items to cart');
    openLoginModal();
    return;
  }

  try {
    await apiCall('/cart', {
      method: 'POST',
      body: JSON.stringify({
        productId,
        quantity: 1
      })
    });

    showToast(`${productName} added to cart!`);
    updateCartCount();
  } catch (error) {
    console.error('Error adding to cart:', error);
  }
}

// Get cart
async function getCart() {
  if (!authToken) return { items: [], total: 0 };

  try {
    const data = await apiCall('/cart');
    return data;
  } catch (error) {
    console.error('Error getting cart:', error);
    return { items: [], total: 0 };
  }
}

// Update cart item quantity
async function updateCartItemQuantity(cartItemId, quantity) {
  if (!authToken) return;

  try {
    await apiCall(`/cart/${cartItemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity })
    });

    showToast('Cart updated');
    const cart = await getCart();
    displayCart(cart);
  } catch (error) {
    console.error('Error updating cart:', error);
  }
}

// Remove from cart
async function removeCartItem(itemId) {
  if (!authToken) return;

  try {
    await apiCall(`/cart/${itemId}`, {
      method: 'DELETE'
    });

    showToast('Item removed from cart');
    const cart = await getCart();
    displayCart(cart);
  } catch (error) {
    console.error('Error removing cart item:', error);
  }
}

// Display cart
function displayCart(cart) {
  const container = document.querySelector('.cart-items');
  if (!container) return;

  if (!cart.items || cart.items.length === 0) {
    container.innerHTML = '<p>Your cart is empty</p>';
    return;
  }

  container.innerHTML = cart.items.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}">
      <div class="item-details">
        <h4>${item.name}</h4>
        <p>Rs ${item.price.toLocaleString()}</p>
      </div>
      <div class="quantity">
        <input type="number" value="${item.quantity}" min="1"
          onchange="updateCartItemQuantity(${item.id}, this.value)">
      </div>
      <div class="remove">
        <button onclick="removeCartItem(${item.id})">✕</button>
      </div>
    </div>
  `).join('');

  // Update total
  const totalEl = document.querySelector('.cart-total');
  if (totalEl) {
    totalEl.textContent = `Rs ${(cart.total || 0).toLocaleString()}`;
  }
}

// Update cart count in navbar
async function updateCartCount() {
  if (!authToken) return;

  try {
    const cart = await getCart();
    const count = cart.items ? cart.items.length : 0;
    const badge = document.querySelector('.cart-count');
    if (badge) {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'block' : 'none';
    }
  } catch (error) {
    console.error('Error updating cart count:', error);
  }
}
```

## Step 5: Order Functions

```javascript
// Create order
async function createOrder(shippingAddress, paymentMethod = 'stripe') {
  if (!authToken) {
    showToast('Please log in to place order');
    return null;
  }

  try {
    const data = await apiCall('/orders', {
      method: 'POST',
      body: JSON.stringify({
        shipping_address: shippingAddress,
        payment_method: paymentMethod
      })
    });

    showToast('Order created successfully!');
    return data.order;
  } catch (error) {
    console.error('Error creating order:', error);
    return null;
  }
}

// Get user's orders
async function getUserOrders() {
  if (!authToken) return [];

  try {
    const data = await apiCall('/orders');
    return data.orders || data.data || [];
  } catch (error) {
    console.error('Error getting orders:', error);
    return [];
  }
}

// Get single order details
async function getOrderDetails(orderId) {
  if (!authToken) return null;

  try {
    const data = await apiCall(`/orders/${orderId}`);
    return data.order;
  } catch (error) {
    console.error('Error getting order:', error);
    return null;
  }
}
```

## Step 6: Review Functions

```javascript
// Create review
async function createReview(productId, rating, title, comment) {
  if (!authToken) {
    showToast('Please log in to leave a review');
    return false;
  }

  try {
    await apiCall('/reviews', {
      method: 'POST',
      body: JSON.stringify({
        productId,
        rating,
        title,
        comment
      })
    });

    showToast('Review posted successfully!');
    return true;
  } catch (error) {
    console.error('Error posting review:', error);
    return false;
  }
}

// Get product reviews
async function getProductReviews(productId) {
  try {
    const data = await apiCall(`/reviews?productId=${productId}`);
    return data.reviews || [];
  } catch (error) {
    console.error('Error getting reviews:', error);
    return [];
  }
}
```

## Step 7: Wishlist Functions

```javascript
// Add to wishlist
async function addToWishlist(productId) {
  if (!authToken) {
    showToast('Please log in to use wishlist');
    return false;
  }

  try {
    await apiCall('/wishlist', {
      method: 'POST',
      body: JSON.stringify({ productId })
    });

    showToast('Added to wishlist');
    return true;
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    return false;
  }
}

// Check if product is in wishlist
async function isInWishlist(productId) {
  if (!authToken) return false;

  try {
    const data = await apiCall(`/wishlist/check/${productId}`);
    return data.inWishlist || false;
  } catch (error) {
    return false;
  }
}

// Toggle wishlist
async function toggleWishlist(productId, button) {
  if (!authToken) {
    showToast('Please log in to use wishlist');
    openLoginModal();
    return;
  }

  try {
    const inWishlist = await isInWishlist(productId);

    if (inWishlist) {
      await apiCall(`/wishlist/${productId}`, {
        method: 'DELETE'
      });
      button.textContent = '🤍';
      showToast('Removed from wishlist');
    } else {
      await addToWishlist(productId);
      button.textContent = '❤️';
    }
  } catch (error) {
    console.error('Error toggling wishlist:', error);
  }
}

// Get wishlist
async function getWishlist() {
  if (!authToken) return [];

  try {
    const data = await apiCall('/wishlist');
    return data.data || data;
  } catch (error) {
    console.error('Error getting wishlist:', error);
    return [];
  }
}
```

## Step 8: Payment Functions

```javascript
// Create Stripe payment intent
async function createPaymentIntent(orderId, amount) {
  if (!authToken) {
    showToast('Please log in to make payment');
    return null;
  }

  try {
    const data = await apiCall('/payments/intent', {
      method: 'POST',
      body: JSON.stringify({
        orderId,
        amount
      })
    });

    return data.clientSecret;
  } catch (error) {
    console.error('Error creating payment intent:', error);
    return null;
  }
}

// Confirm payment
async function confirmPayment(paymentIntentId, orderId) {
  if (!authToken) return false;

  try {
    const data = await apiCall('/payments/confirm', {
      method: 'POST',
      body: JSON.stringify({
        paymentIntentId,
        orderId
      })
    });

    showToast('Payment confirmed successfully!');
    return true;
  } catch (error) {
    console.error('Error confirming payment:', error);
    return false;
  }
}

// Daraz payment
async function createDarazPayment(orderId, amount) {
  if (!authToken) {
    showToast('Please log in to make payment');
    return null;
  }

  try {
    const data = await apiCall('/payments/daraz', {
      method: 'POST',
      body: JSON.stringify({
        orderId,
        amount
      })
    });

    // Redirect to Daraz payment page
    if (data.redirectUrl) {
      window.location.href = data.redirectUrl;
    }

    return data;
  } catch (error) {
    console.error('Error creating Daraz payment:', error);
    return null;
  }
}
```

## Step 9: Update HTML Event Handlers

Make sure your HTML buttons call the right functions. Example:

```html
<!-- Login Button -->
<button onclick="openLoginModal()">Login</button>

<!-- Add to Cart -->
<button onclick="addToCartHandler(productId, name, price)">Add to Cart</button>

<!-- Checkout -->
<button onclick="handleCheckout()">Checkout</button>
```

## Step 10: Initialize on Page Load

```javascript
// Initialize when page loads
document.addEventListener('DOMContentLoaded', async function() {
  // Load auth status
  loadUserData();
  updateAuthUI();

  // Load products
  await loadProducts();

  // Load categories
  await loadCategories();

  // Update cart count
  await updateCartCount();

  // Set active nav link
  setActiveNavLink();
});
```

## Testing the Integration

### 1. Start Backend Server
```bash
cd backend
npm run dev
```

### 2. Open Frontend in Browser
```bash
# Open index.html in browser
# Or serve with a local server:
python -m http.server 8000
# Visit: http://localhost:8000
```

### 3. Test Flow
1. Click "Login" → Enter credentials → See dashboard
2. Click "Add to Cart" on a product
3. Check cart page → Should show items
4. Create order → See confirmation
5. Create review → See in product page

## Error Handling

The `apiCall` function handles:
- Network errors
- 401 Unauthorized (expired token)
- API validation errors
- Server errors

All errors show a toast notification to the user.

## CORS Configuration

Make sure your backend `.env` has:
```env
CORS_ORIGIN=http://localhost:3000
# or
CORS_ORIGIN=*
```

## Troubleshooting

### "Cannot connect to API"
- Make sure backend is running: `npm run dev`
- Check API_BASE_URL in script.js matches your backend
- Check CORS_ORIGIN in .env

### "401 Unauthorized"
- Token expired or invalid
- User will be logged out automatically
- Need to log in again

### "CORS Error"
- Backend not running
- CORS_ORIGIN not configured correctly
- Frontend URL not matching CORS_ORIGIN

---

Your e-commerce platform is now fully integrated! 🎉
