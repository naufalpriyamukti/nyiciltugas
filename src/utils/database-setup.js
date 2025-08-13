
const db = require('../config/database');
const bcrypt = require('bcryptjs');

const createTables = () => {
    const tables = [
        `CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role ENUM('user', 'admin') DEFAULT 'user',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS products (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            description TEXT,
            price DECIMAL(10,2) NOT NULL,
            stock INT DEFAULT 0,
            image_url VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS orders (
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
        )`
    ];
    
    tables.forEach(table => {
        db.query(table, (err) => {
            if (err) {
                console.log('Error creating table:', err);
            }
        });
    });
    
    // Insert sample admin user
    const adminCheck = 'SELECT * FROM users WHERE email = "admin@example.com"';
    db.query(adminCheck, async (err, results) => {
        if (err) {
            console.log(err);
            return;
        }
        
        if (results.length === 0) {
            const hashedPassword = await bcrypt.hash('admin123', 10);
            const insertAdmin = 'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)';
            db.query(insertAdmin, ['admin', 'admin@example.com', hashedPassword, 'admin'], (err) => {
                if (err) {
                    console.log('Error creating admin user:', err);
                } else {
                    console.log('Admin user created: admin@example.com / admin123');
                }
            });
        }
    });
    
    // Insert sample products
    const productCheck = 'SELECT COUNT(*) as count FROM products';
    db.query(productCheck, (err, results) => {
        if (err) {
            console.log(err);
            return;
        }
        
        if (results[0].count === 0) {
            const sampleProducts = [
                ['Mobile Legends Diamond', '275 Diamonds + 29 Bonus', 75000, 100, '/images/ml.png'],
                ['PUBG Mobile UC', '325 UC + 25 Bonus', 85000, 100, '/images/pubg.png'],
                ['Free Fire Diamond', '210 Diamonds + 21 Bonus', 50000, 100, '/images/ff.png'],
                ['Genshin Impact Welkin', 'Blessing of the Welkin Moon', 65000, 100, '/images/genshin.png']
            ];
            
            const insertProduct = 'INSERT INTO products (name, description, price, stock, image_url) VALUES ?';
            db.query(insertProduct, [sampleProducts], (err) => {
                if (err) {
                    console.log('Error inserting sample products:', err);
                } else {
                    console.log('Sample products inserted');
                }
            });
        }
    });
};

module.exports = { createTables };
