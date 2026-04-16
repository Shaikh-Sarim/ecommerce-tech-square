import { query } from '../config/database';
import bcryptjs from 'bcryptjs';

export async function seedDatabase() {
  try {
    console.log('🌱 Seeding database with sample data...');

    // Clear existing data (for development only)
    await query('DELETE FROM reviews');
    await query('DELETE FROM wishlist');
    await query('DELETE FROM cart_items');
    await query('DELETE FROM carts');
    await query('DELETE FROM order_items');
    await query('DELETE FROM orders');
    await query('DELETE FROM products');
    await query('DELETE FROM categories');
    await query('DELETE FROM users');

    // Create admin user
    const adminPassword = await bcryptjs.hash('admin123', 10);
    const adminResult = await query(
      `INSERT INTO users (email, password_hash, first_name, last_name, phone, role, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      ['admin@techsquare.pk', adminPassword, 'Admin', 'User', '03001234567', 'admin', true]
    );

    // Create test customer user
    const customerPassword = await bcryptjs.hash('customer123', 10);
    const customerResult = await query(
      `INSERT INTO users (email, password_hash, first_name, last_name, phone, role, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      ['customer@techsquare.pk', customerPassword, 'John', 'Doe', '03009876543', 'customer', true]
    );

    const customerId = customerResult.rows[0].id;

    // Create cart for customer
    await query('INSERT INTO carts (user_id) VALUES ($1)', [customerId]);

    // Insert categories
    await query(`INSERT INTO categories (name, emoji) VALUES ($1, $2)`, ['Electronics', '💻']);
    await query(`INSERT INTO categories (name, emoji) VALUES ($1, $2)`, ['Fashion', '👟']);
    await query(`INSERT INTO categories (name, emoji) VALUES ($1, $2)`, ['Home & Living', '🏠']);
    await query(`INSERT INTO categories (name, emoji) VALUES ($1, $2)`, ['Beauty', '✨']);

    // Insert sample products - Electronics
    const products = [
      // Electronics
      {
        name: 'Sony WH-1000XM5 Headphones',
        description: 'Industry-leading noise canceling with premium sound quality',
        price: 48000,
        old_price: 58000,
        sku: 'SONY-WH-XM5',
        category: 'Electronics',
        brand: 'Sony',
        quantity_in_stock: 25,
        image_url: 'https://via.placeholder.com/300?text=Sony+Headphones'
      },
      {
        name: 'iPhone 15 Pro',
        description: 'Latest Apple iPhone with advanced camera system',
        price: 320000,
        old_price: null,
        sku: 'APPLE-IP15PRO',
        category: 'Electronics',
        brand: 'Apple',
        quantity_in_stock: 15,
        image_url: 'https://via.placeholder.com/300?text=iPhone+15'
      },
      {
        name: 'Samsung Galaxy Tab S9',
        description: '12.4-inch tablet with S Pen and AMOLED display',
        price: 210000,
        old_price: null,
        sku: 'SAMSUNG-TAB-S9',
        category: 'Electronics',
        brand: 'Samsung',
        quantity_in_stock: 10,
        image_url: 'https://via.placeholder.com/300?text=Samsung+Tablet'
      },
      {
        name: 'Dell XPS 13 Laptop',
        description: 'Ultra-portable laptop with Intel Core i7 processor',
        price: 140000,
        old_price: 165000,
        sku: 'DELL-XPS13',
        category: 'Electronics',
        brand: 'Dell',
        quantity_in_stock: 8,
        image_url: 'https://via.placeholder.com/300?text=Dell+XPS'
      },
      {
        name: 'GoPro HERO 12 Camera',
        description: 'Action camera for adventure and vlogging',
        price: 72000,
        old_price: 90000,
        sku: 'GOPRO-HERO12',
        category: 'Electronics',
        brand: 'GoPro',
        quantity_in_stock: 12,
        image_url: 'https://via.placeholder.com/300?text=GoPro+Camera'
      },
      // Fashion
      {
        name: 'Nike DRI-FIT T-Shirt',
        description: 'Comfortable moisture-wicking performance t-shirt',
        price: 3200,
        old_price: 4500,
        sku: 'NIKE-TSHIRT',
        category: 'Fashion',
        brand: 'Nike',
        quantity_in_stock: 50,
        image_url: 'https://via.placeholder.com/300?text=Nike+TShirt'
      },
      {
        name: 'Levi\'s Classic Jeans 501',
        description: 'Iconic straight-fit denim jeans',
        price: 6500,
        old_price: null,
        sku: 'LEVIS-501',
        category: 'Fashion',
        brand: 'Levi\'s',
        quantity_in_stock: 35,
        image_url: 'https://via.placeholder.com/300?text=Levis+Jeans'
      },
      {
        name: 'Adidas Ultraboost Sneakers',
        description: 'Premium performance running shoes',
        price: 12500,
        old_price: 18000,
        sku: 'ADIDAS-ULTRA',
        category: 'Fashion',
        brand: 'Adidas',
        quantity_in_stock: 20,
        image_url: 'https://via.placeholder.com/300?text=Adidas+Ultraboost'
      },
      // Home & Living
      {
        name: 'Smart LED Lights Starter Kit',
        description: '16 color adjustable smart lights with remote control',
        price: 8900,
        old_price: null,
        sku: 'SMART-LED-KIT',
        category: 'Home & Living',
        brand: 'Philips Hue',
        quantity_in_stock: 30,
        image_url: 'https://via.placeholder.com/300?text=Smart+Lights'
      },
      // Beauty
      {
        name: 'Pro Makeup Brush Set',
        description: 'Professional 15-piece makeup brush collection',
        price: 4500,
        old_price: null,
        sku: 'MAKEUP-BRUSH-PRO',
        category: 'Beauty',
        brand: 'Pro Makeup',
        quantity_in_stock: 40,
        image_url: 'https://via.placeholder.com/300?text=Makeup+Brushes'
      }
    ];

    for (const product of products) {
      await query(
        `INSERT INTO products (name, description, price, old_price, sku, category, brand, quantity_in_stock, image_url, rating, review_count)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          product.name,
          product.description,
          product.price,
          product.old_price,
          product.sku,
          product.category,
          product.brand,
          product.quantity_in_stock,
          product.image_url,
          4.5 + Math.random() * 0.5,
          Math.floor(50 + Math.random() * 450)
        ]
      );
    }

    console.log('✓ Database seeded successfully');
    console.log(`  - Admin user: admin@techsquare.pk / admin123`);
    console.log(`  - Customer user: customer@techsquare.pk / customer123`);
    console.log(`  - 10 sample products created`);
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

// Run if executed directly
if (require.main === module) {
  import('../config/database').then(async () => {
    await seedDatabase();
    process.exit(0);
  });
}
