// Shared utilities for all pages
let cartCount = 0;

// Get current page name
function getCurrentPage() {
  const path = window.location.pathname;
  return path.split('/').pop() || 'index.html';
}

// Set active nav link
function setActiveNavLink() {
  const currentPage = getCurrentPage();
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// Add to cart functionality
function addToCart(e) {
  e.stopPropagation();
  cartCount++;
  document.getElementById('cartCount').textContent = cartCount;
  showToast('✓ Added to cart!');
}

// Show toast notifications
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

// Filter categories
function filterCat(el, cat) {
  document.querySelectorAll('.cat-card').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  showToast('Showing ' + el.querySelector('.cat-name').textContent);
}

// Set filter
function setFilter(el) {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  showToast('Filtering: ' + el.textContent);
}

// Smooth scroll to products
function scrollToProducts() {
  const products = document.getElementById('products');
  if (products) {
    products.scrollIntoView({ behavior: 'smooth' });
  }
}

// Wishlist toggle
function setupWishlist() {
  document.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isLiked = btn.textContent === '🤍';
      btn.textContent = isLiked ? '❤️' : '🤍';
      showToast(isLiked ? '♥ Added to wishlist!' : 'Removed from wishlist');
    });
  });
}

// Animate elements on scroll
function animateOnScroll() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.prod-card, .feat-card, .cat-card').forEach(el => {
    observer.observe(el);
  });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  setActiveNavLink();
  setupWishlist();
  animateOnScroll();
  checkUserAuth();
});

// Update cart count from localStorage
function initializeCart() {
  const savedCount = localStorage.getItem('cartCount');
  if (savedCount) {
    cartCount = parseInt(savedCount);
    const cartCountEl = document.getElementById('cartCount');
    if (cartCountEl) {
      cartCountEl.textContent = cartCount;
    }
  }
}

// Save cart count to localStorage
function saveCart() {
  localStorage.setItem('cartCount', cartCount.toString());
}

// Override addToCart to save
const originalAddToCart = addToCart;
window.addToCart = function(e) {
  originalAddToCart(e);
  saveCart();
};

initializeCart();

// Smooth navigation clicks
document.querySelectorAll('a[href*=".html"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const href = link.getAttribute('href');
    if (!href.includes('daraz') && !href.includes('instagram') && !href.includes('whatsapp') && !href.includes('tiktok')) {
      // Internal navigation - let browser handle it
    }
  });
});

// ============================================
// AUTHENTICATION FUNCTIONS
// ============================================

// Check user authentication status and update nav
function checkUserAuth() {
  const user = JSON.parse(localStorage.getItem('user'));
  const authNav = document.getElementById('authNav');
  const userNav = document.getElementById('userNav');
  
  if (!authNav || !userNav) return; // Elements don't exist on all pages
  
  if (user) {
    // User is logged in
    authNav.style.display = 'none';
    userNav.style.display = 'flex';
    document.getElementById('userName').textContent = user.first_name || 'User';
  } else {
    // User is not logged in
    authNav.style.display = 'flex';
    userNav.style.display = 'none';
  }
  
  // Update cart count
  updateCartCount();
}

// Handle login form submission
function handleLoginSubmit(event) {
  event.preventDefault();
  
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  
  // Show loading state
  const btn = event.target.querySelector('button');
  const originalText = btn.textContent;
  btn.textContent = 'Signing in...';
  btn.disabled = true;
  
  // Simulate API call
  setTimeout(() => {
    // For demo: accept test credentials or any valid email
    if (email === 'customer@techsquare.pk' && password === 'customer123') {
      // Test account
      localStorage.setItem('user', JSON.stringify({
        id: 1,
        email: email,
        first_name: 'Customer',
        last_name: 'User',
        role: 'customer'
      }));
    } else {
      // Accept any email for demo purposes
      localStorage.setItem('user', JSON.stringify({
        id: Math.random(),
        email: email,
        first_name: email.split('@')[0],
        last_name: 'User',
        role: 'customer'
      }));
    }
    
    localStorage.setItem('token', 'test-token-' + Date.now());
    
    showToast('✅ Logged in successfully!');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1000);
  }, 500);
}

// Handle logout
function logout() {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  showToast('👋 Logged out!');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 1000);
}

// Update cart count
function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const cartCountEl = document.getElementById('cartCount');
  if (cartCountEl) {
    cartCountEl.textContent = totalItems;
  }
}

// Add to cart with proper cart object
function addToCartProper(productId) {
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  const existingItem = cart.find(item => item.id === productId);
  
  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({ id: productId, quantity: 1 });
  }
  
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
  showToast('✓ Added to cart!');
}
