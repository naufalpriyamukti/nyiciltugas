
const express = require('express');
const router = express.Router();
const OrderController = require('../controllers/orderController');
const { requireLogin } = require('../middlewares/auth');

router.post('/checkout', requireLogin, OrderController.checkout);
router.post('/payment/notification', OrderController.paymentNotification);

module.exports = router;
