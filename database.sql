
-- Retro Game Shop Database Setup
-- Run this file if you want to setup database manually

CREATE DATABASE IF NOT EXISTS online_shop;
USE online_shop;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    stock INT DEFAULT 0,
    image_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(255) UNIQUE NOT NULL,
    user_id INT,
    product_id INT,
    quantity INT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'success', 'failed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Insert default admin user (password: admin123)
INSERT INTO users (username, email, password, role) VALUES 
('admin', 'admin@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- Insert sample products
INSERT INTO products (name, description, price, stock, image_url) VALUES
('Mobile Legends Diamond', '275 Diamonds + 29 Bonus Diamonds untuk heroes dan skin favorit', 75000, 100, '/images/ml.png'),
('PUBG Mobile UC', '325 UC + 25 Bonus UC untuk weapon skin dan outfit keren', 85000, 100, '/images/pubg.png'),
('Free Fire Diamond', '210 Diamonds + 21 Bonus Diamonds untuk karakter dan senjata', 50000, 100, '/images/ff.png'),
('Genshin Impact Welkin', 'Blessing of the Welkin Moon - 30 hari mendapat Primogem harian', 65000, 100, '/images/genshin.png'),
('Valorant VP', '1000 Valorant Points untuk skin weapon dan bundle eksklusif', 95000, 50, '/images/valorant.png'),
('Call of Duty Mobile CP', '800 CP + 80 Bonus CP untuk Battle Pass dan Lucky Draw', 70000, 75, '/images/codm.png'),
('Arena of Valor Voucher', '500 Vouchers + 50 Bonus untuk hero dan skin terbaru', 60000, 80, '/images/aov.png'),
('Honkai Impact 3rd Crystal', '980 Crystals + 98 Bonus untuk equipment dan battlesuit', 80000, 60, '/images/honkai.png');

-- Insert sample orders for testing
INSERT INTO orders (order_id, user_id, product_id, quantity, total_amount, status) VALUES
('ORDER-1640995200000', 1, 1, 1, 75000, 'success'),
('ORDER-1640995300000', 1, 2, 2, 170000, 'pending'),
('ORDER-1640995400000', 1, 3, 1, 50000, 'failed');

-- Create index for better performance
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_products_stock ON products(stock);
CREATE INDEX idx_users_email ON users(email);

-- Show tables
SHOW TABLES;

-- Show sample data
SELECT 'Users Count:' as Info, COUNT(*) as Count FROM users
UNION ALL
SELECT 'Products Count:' as Info, COUNT(*) as Count FROM products
UNION ALL
SELECT 'Orders Count:' as Info, COUNT(*) as Count FROM orders;

SELECT * FROM products;
