-- TechSquare Admin Panel - Quick Setup Guide
-- Run these SQL commands in your Neon Database Console

-- Create first admin user (Password: admin123)
-- Bcrypt hash for "admin123": $2a$10$dXJ3SW6G7P50eS3BqvP9KOYxlh9aj91ZH7JstKQiYr94nJh.F2DPi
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

-- Create empty cart for admin user
INSERT INTO carts (user_id, created_at, updated_at) 
VALUES (
  (SELECT id FROM users WHERE email = 'admin@techsquare.pk' LIMIT 1),
  NOW(),
  NOW()
);

-- Verify admin user was created
SELECT id, email, first_name, role, is_active FROM users WHERE email = 'admin@techsquare.pk';

-- ============================================
-- HOW TO LOGIN:
-- ============================================
-- URL: http://localhost:3000/login.html
-- Email: admin@techsquare.pk
-- Password: admin123
-- You will be redirected to: http://localhost:3000/admin.html
-- ============================================

-- ============================================
-- CREATE ADDITIONAL ADMIN USERS:
-- ============================================

-- Option 1: Clone the admin user above, just change the email
-- Change: 'admin@techsquare.pk' to 'newemail@techsquare.pk'

-- Option 2: If you want a different password, use bcrypt.online to generate hash
-- Then use the template above with your new hash

-- ============================================
-- ADMIN PASSWORD HASHES (for common passwords):
-- ============================================
-- Password: admin123
-- Hash: $2a$10$dXJ3SW6G7P50eS3BqvP9KOYxlh9aj91ZH7JstKQiYr94nJh.F2DPi

-- Password: password123
-- Hash: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36P4/3uq

-- Password: admin@123
-- Hash: $2a$10$.cQhCv1k7rVxe3h0RxGkUenk4tK8tJH.RFD8m0B0CIvmVCdZZr3ky

-- For your own password, visit: https://bcrypt.online/
