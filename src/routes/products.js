
const express = require('express');
const router = express.Router();
const ProductController = require('../controllers/productController');

router.get('/', ProductController.showHomepage);
router.get('/product/:id', ProductController.showProduct);

module.exports = router;
