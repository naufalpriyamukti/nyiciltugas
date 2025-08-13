
const db = require('../config/database');

class Order {
    static async create(orderData) {
        const { order_id, user_id, product_id, quantity, total_amount, status = 'pending' } = orderData;
        return new Promise((resolve, reject) => {
            const query = 'INSERT INTO orders (order_id, user_id, product_id, quantity, total_amount, status) VALUES (?, ?, ?, ?, ?, ?)';
            db.query(query, [order_id, user_id, product_id, quantity, total_amount, status], (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(result);
                }
            });
        });
    }

    static async updateStatus(orderId, status) {
        return new Promise((resolve, reject) => {
            const query = 'UPDATE orders SET status = ? WHERE order_id = ?';
            db.query(query, [status, orderId], (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(result);
                }
            });
        });
    }

    static async findAllWithDetails() {
        return new Promise((resolve, reject) => {
            const query = `
                SELECT o.*, u.username, p.name as product_name 
                FROM orders o 
                JOIN users u ON o.user_id = u.id 
                JOIN products p ON o.product_id = p.id 
                ORDER BY o.created_at DESC
            `;
            db.query(query, (err, results) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(results);
                }
            });
        });
    }
}

module.exports = Order;
