const express = require('express');
const {
  getDashboardStats,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  getAllParcels,
} = require('../controllers/adminController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.use(authGuard, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.post('/users', createUser);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/parcels', getAllParcels);

module.exports = router;
