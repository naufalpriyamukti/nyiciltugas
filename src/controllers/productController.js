
const Product = require('../models/Product');

class ProductController {
    static async showHomepage(req, res) {
        try {
            const products = await Product.findAll();
            res.render('index', { 
                products, 
                user: req.session.userId ? { id: req.session.userId, username: req.session.username } : null 
            });
        } catch (error) {
            console.log(error);
            res.status(500).send('Server error');
        }
    }

    static async showProduct(req, res) {
        try {
            const productId = req.params.id;
            const product = await Product.findById(productId);
            
            if (!product) {
                return res.status(404).send('Product not found');
            }
            
            res.render('product', { 
                product,
                user: req.session.userId ? { id: req.session.userId, username: req.session.username } : null
            });
        } catch (error) {
            console.log(error);
            res.status(500).send('Server error');
        }
    }
}

module.exports = ProductController;
