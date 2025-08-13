
const Product = require('../models/Product');
const User = require('../models/User');
const Order = require('../models/Order');

class AdminController {
    static async showDashboard(req, res) {
        try {
            const products = await Product.getAllForAdmin();
            const users = await User.findAll();
            const orders = await Order.findAllWithDetails();
            
            res.render('admin', { products, users, orders });
        } catch (error) {
            console.log(error);
            res.status(500).send('Server error');
        }
    }

    static async createProduct(req, res) {
        try {
            const { name, description, price, stock, image_url } = req.body;
            await Product.create({ name, description, price, stock, image_url });
            res.redirect('/admin');
        } catch (error) {
            console.log(error);
            res.status(500).send('Server error');
        }
    }

    static async deleteProduct(req, res) {
        try {
            const productId = req.params.id;
            await Product.delete(productId);
            res.redirect('/admin');
        } catch (error) {
            console.log(error);
            res.status(500).send('Server error');
        }
    }
}

module.exports = AdminController;
