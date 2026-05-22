-- ============================================================
-- schema.sql — MySQL Database Schema
-- For: ShopSense AI — Smart Product Recommendation App
-- Usage: Run in MySQL Workbench or via: mysql -u root -p < schema.sql
--
-- NOTE: The current browser version uses localStorage instead.
-- Use this schema when extending to a Flask + MySQL backend.
-- ============================================================

CREATE DATABASE IF NOT EXISTS shopsense_ai;
USE shopsense_ai;

-- ─── USERS ───────────────────────────────────────────────────
CREATE TABLE users (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  email        VARCHAR(150) NOT NULL UNIQUE,
  password     VARCHAR(255) NOT NULL,   -- bcrypt hashed
  role         ENUM('user','admin') DEFAULT 'user',
  interests    JSON,                    -- e.g. ["Electronics","Books"]
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─── PRODUCTS ────────────────────────────────────────────────
CREATE TABLE products (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(200) NOT NULL,
  category     VARCHAR(100) NOT NULL,
  description  TEXT,
  price        DECIMAL(10, 2) NOT NULL,
  rating       DECIMAL(2, 1) DEFAULT 0.0,
  image_url    VARCHAR(255),
  emoji        VARCHAR(10),
  keywords     JSON,                    -- e.g. ["wireless","premium"]
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─── CART ────────────────────────────────────────────────────
CREATE TABLE cart (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT NOT NULL,
  product_id   INT NOT NULL,
  quantity     INT DEFAULT 1,
  added_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE KEY unique_cart_item (user_id, product_id)
);

-- ─── ORDERS ──────────────────────────────────────────────────
CREATE TABLE orders (
  id             VARCHAR(20) PRIMARY KEY,   -- e.g. ORD12345678
  user_id        INT,
  total          DECIMAL(10, 2) NOT NULL,
  shipping_name  VARCHAR(100),
  shipping_addr  VARCHAR(255),
  pay_method     ENUM('razorpay','cod') DEFAULT 'razorpay',
  status         ENUM('Pending','Confirmed','Shipped','Delivered') DEFAULT 'Confirmed',
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ─── ORDER ITEMS ─────────────────────────────────────────────
CREATE TABLE order_items (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  order_id   VARCHAR(20) NOT NULL,
  product_id INT NOT NULL,
  quantity   INT DEFAULT 1,
  price      DECIMAL(10, 2),
  FOREIGN KEY (order_id)   REFERENCES orders(id)   ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);

-- ─── USER HISTORY ────────────────────────────────────────────
CREATE TABLE user_history (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  product_id INT NOT NULL,
  action     ENUM('view','click','search','purchase') DEFAULT 'view',
  query      VARCHAR(255),              -- for search actions
  acted_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ─── RECOMMENDATIONS ─────────────────────────────────────────
CREATE TABLE recommendations (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  user_id          INT NOT NULL,
  product_id       INT NOT NULL,
  similarity_score DECIMAL(5, 4),
  reason           VARCHAR(100),        -- e.g. "content-based", "interest-match"
  generated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ─── PAYMENTS ────────────────────────────────────────────────
CREATE TABLE payments (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  order_id        VARCHAR(20) NOT NULL,
  razorpay_id     VARCHAR(100),        -- Razorpay payment ID
  amount          DECIMAL(10, 2),
  currency        VARCHAR(5) DEFAULT 'INR',
  status          ENUM('pending','success','failed') DEFAULT 'success',
  paid_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- ─── SAMPLE DATA: Admin User ─────────────────────────────────
INSERT INTO users (name, email, password, role) VALUES
  ('Admin', 'admin@demo.com', '$2b$12$placeholder_bcrypt_hash', 'admin'),
  ('Demo User', 'user@demo.com', '$2b$12$placeholder_bcrypt_hash', 'user');

-- ─── INDEXES for Performance ─────────────────────────────────
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_rating   ON products(rating);
CREATE INDEX idx_history_user      ON user_history(user_id);
CREATE INDEX idx_history_action    ON user_history(action);
CREATE INDEX idx_orders_user       ON orders(user_id);
CREATE INDEX idx_reco_user         ON recommendations(user_id);
