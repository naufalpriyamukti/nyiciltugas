
const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');
const { requireAdmin } = require('../middlewares/auth');

router.get('/admin', requireAdmin, AdminController.showDashboard);
router.post('/admin/products', requireAdmin, AdminController.createProduct);
router.post('/admin/products/:id/delete', requireAdmin, AdminController.deleteProduct);

module.exports = router;
