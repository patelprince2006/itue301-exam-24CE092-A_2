const express = require('express');
const {
  bookParcel,
  getMyParcels,
  getAllParcels,
  getParcelById,
  trackParcelByTrackingId,
  cancelParcel,
  updateParcelStatus,
} = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// Public sanitized tracking lookup
router.get('/track/:trackingId', trackParcelByTrackingId);

router.post('/', authGuard, authorize('customer'), bookParcel);
router.get('/my', authGuard, authorize('customer'), getMyParcels);
router.get('/', authGuard, authorize('agent', 'admin'), getAllParcels);
router.get('/:id', authGuard, getParcelById);
router.patch('/:id/cancel', authGuard, authorize('customer', 'admin'), cancelParcel);
router.patch('/:id/status', authGuard, authorize('agent', 'admin'), updateParcelStatus);

module.exports = router;
