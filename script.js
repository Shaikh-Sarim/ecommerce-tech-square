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
