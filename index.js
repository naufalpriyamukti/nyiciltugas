const express = require('express');
const session = require('express-session');
const path = require('path');
const { createTables } = require('./src/utils/database-setup');

// Import routes
const authRoutes = require('./src/routes/auth');
const productRoutes = require('./src/routes/products');
const adminRoutes = require('./src/routes/admin');
const orderRoutes = require('./src/routes/orders');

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

// Routes
app.use('/', authRoutes);
app.use('/', productRoutes);
app.use('/', adminRoutes);
app.use('/', orderRoutes);

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
    createTables();
});