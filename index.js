
const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const midtransClient = require('midtrans-client');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));
app.use(session({
    secret: 'retro-game-shop-secret',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }
}));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'online_shop'
});

db.connect((err) => {
    if (err) {
        console.log('Error connecting to database:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Midtrans configuration
const snap = new midtransClient.Snap({
    isProduction: false,
    serverKey: 'SB-Mid-server-YOUR_SERVER_KEY',
    clientKey: 'SB-Mid-client-YOUR_CLIENT_KEY'
});

// Middleware to check if user is logged in
const requireLogin = (req, res, next) => {
    if (req.session.userId) {
        next();
    } else {
        res.redirect('/login');
    }
};

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
    if (req.session.userId && req.session.role === 'admin') {
        next();
    } else {
        res.redirect('/login');
    }
};

// Routes
app.get('/', (req, res) => {
    const query = 'SELECT * FROM products WHERE stock > 0';
    db.query(query, (err, products) => {
        if (err) {
            console.log(err);
            return res.status(500).send('Server error');
        }
        res.render('index', { 
            products, 
            user: req.session.userId ? { id: req.session.userId, username: req.session.username } : null 
        });
    });
});

// Login routes
app.get('/login', (req, res) => {
    res.render('login');
});

app.post('/login', (req, res) => {
    const { email, password } = req.body;
    
    const query = 'SELECT * FROM users WHERE email = ?';
    db.query(query, [email], async (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).send('Server error');
        }
        
        if (results.length === 0) {
            return res.render('login', { error: 'Invalid email or password' });
        }
        
        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);
        
        if (!isMatch) {
            return res.render('login', { error: 'Invalid email or password' });
        }
        
        req.session.userId = user.id;
        req.session.username = user.username;
        req.session.role = user.role;
        
        if (user.role === 'admin') {
            res.redirect('/admin');
        } else {
            res.redirect('/');
        }
    });
});

// Register routes
app.get('/register', (req, res) => {
    res.render('register');
});

app.post('/register', async (req, res) => {
    const { username, email, password, confirmPassword } = req.body;
    
    if (password !== confirmPassword) {
        return res.render('register', { error: 'Passwords do not match' });
    }
    
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const query = 'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)';
        
        db.query(query, [username, email, hashedPassword, 'user'], (err) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.render('register', { error: 'Email already exists' });
                }
                console.log(err);
                return res.status(500).send('Server error');
            }
            res.redirect('/login');
        });
    } catch (error) {
        console.log(error);
        res.status(500).send('Server error');
    }
});

// Product routes
app.get('/product/:id', (req, res) => {
    const productId = req.params.id;
    const query = 'SELECT * FROM products WHERE id = ?';
    
    db.query(query, [productId], (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).send('Server error');
        }
        
        if (results.length === 0) {
            return res.status(404).send('Product not found');
        }
        
        res.render('product', { 
            product: results[0],
            user: req.session.userId ? { id: req.session.userId, username: req.session.username } : null
        });
    });
});

// Checkout routes
app.post('/checkout', requireLogin, (req, res) => {
    const { productId, quantity } = req.body;
    const userId = req.session.userId;
    
    const query = 'SELECT * FROM products WHERE id = ?';
    db.query(query, [productId], async (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).send('Server error');
        }
        
        if (results.length === 0) {
            return res.status(404).send('Product not found');
        }
        
        const product = results[0];
        const totalAmount = product.price * quantity;
        const orderId = 'ORDER-' + Date.now();
        
        // Create order in database
        const orderQuery = 'INSERT INTO orders (order_id, user_id, product_id, quantity, total_amount, status) VALUES (?, ?, ?, ?, ?, ?)';
        db.query(orderQuery, [orderId, userId, productId, quantity, totalAmount, 'pending'], async (err) => {
            if (err) {
                console.log(err);
                return res.status(500).send('Server error');
            }
            
            // Create Midtrans transaction
            const parameter = {
                transaction_details: {
                    order_id: orderId,
                    gross_amount: totalAmount
                },
                credit_card: {
                    secure: true
                },
                customer_details: {
                    first_name: req.session.username,
                    email: req.session.email
                }
            };
            
            try {
                const transaction = await snap.createTransaction(parameter);
                res.json({ token: transaction.token, redirect_url: transaction.redirect_url });
            } catch (error) {
                console.log(error);
                res.status(500).send('Payment error');
            }
        });
    });
});

// Payment callback
app.post('/payment/notification', (req, res) => {
    const notification = req.body;
    const orderId = notification.order_id;
    const transactionStatus = notification.transaction_status;
    
    let status = 'pending';
    if (transactionStatus === 'capture' || transactionStatus === 'settlement') {
        status = 'success';
    } else if (transactionStatus === 'cancel' || transactionStatus === 'deny' || transactionStatus === 'expire') {
        status = 'failed';
    }
    
    const query = 'UPDATE orders SET status = ? WHERE order_id = ?';
    db.query(query, [status, orderId], (err) => {
        if (err) {
            console.log(err);
        }
        res.status(200).send('OK');
    });
});

// Admin routes
app.get('/admin', requireAdmin, (req, res) => {
    const queries = {
        products: 'SELECT * FROM products',
        users: 'SELECT id, username, email, role, created_at FROM users',
        orders: 'SELECT o.*, u.username, p.name as product_name FROM orders o JOIN users u ON o.user_id = u.id JOIN products p ON o.product_id = p.id ORDER BY o.created_at DESC'
    };
    
    db.query(queries.products, (err, products) => {
        if (err) {
            console.log(err);
            return res.status(500).send('Server error');
        }
        
        db.query(queries.users, (err, users) => {
            if (err) {
                console.log(err);
                return res.status(500).send('Server error');
            }
            
            db.query(queries.orders, (err, orders) => {
                if (err) {
                    console.log(err);
                    return res.status(500).send('Server error');
                }
                
                res.render('admin', { products, users, orders });
            });
        });
    });
});

// Admin product management
app.post('/admin/products', requireAdmin, (req, res) => {
    const { name, description, price, stock, image_url } = req.body;
    const query = 'INSERT INTO products (name, description, price, stock, image_url) VALUES (?, ?, ?, ?, ?)';
    
    db.query(query, [name, description, price, stock, image_url], (err) => {
        if (err) {
            console.log(err);
            return res.status(500).send('Server error');
        }
        res.redirect('/admin');
    });
});

app.post('/admin/products/:id/delete', requireAdmin, (req, res) => {
    const productId = req.params.id;
    const query = 'DELETE FROM products WHERE id = ?';
    
    db.query(query, [productId], (err) => {
        if (err) {
            console.log(err);
            return res.status(500).send('Server error');
        }
        res.redirect('/admin');
    });
});

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

// Create tables if they don't exist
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

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
    createTables();
});
