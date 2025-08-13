
const Product = require('../models/Product');
const Order = require('../models/Order');
const snap = require('../config/midtrans');

class OrderController {
    static async checkout(req, res) {
        try {
            const { productId, quantity } = req.body;
            const userId = req.session.userId;
            
            const product = await Product.findById(productId);
            if (!product) {
                return res.status(404).send('Product not found');
            }
            
            const totalAmount = product.price * quantity;
            const orderId = 'ORDER-' + Date.now();
            
            // Create order in database
            await Order.create({
                order_id: orderId,
                user_id: userId,
                product_id: productId,
                quantity,
                total_amount: totalAmount
            });
            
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
            
            const transaction = await snap.createTransaction(parameter);
            res.json({ token: transaction.token, redirect_url: transaction.redirect_url });
        } catch (error) {
            console.log(error);
            res.status(500).send('Payment error');
        }
    }

    static async paymentNotification(req, res) {
        try {
            const notification = req.body;
            const orderId = notification.order_id;
            const transactionStatus = notification.transaction_status;
            
            let status = 'pending';
            if (transactionStatus === 'capture' || transactionStatus === 'settlement') {
                status = 'success';
            } else if (transactionStatus === 'cancel' || transactionStatus === 'deny' || transactionStatus === 'expire') {
                status = 'failed';
            }
            
            await Order.updateStatus(orderId, status);
            res.status(200).send('OK');
        } catch (error) {
            console.log(error);
            res.status(500).send('Error');
        }
    }
}

module.exports = OrderController;
