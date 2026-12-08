const express = require('express');
const {
  getHubs,
  getHubById,
  createHub,
  updateHub,
  deleteHub,
  getHubCacheMetrics,
} = require('../controllers/hubController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/', getHubs);
router.get('/cache/stats', authGuard, authorize('admin'), getHubCacheMetrics);
router.get('/:id', getHubById);

router.post('/', authGuard, authorize('admin'), createHub);
router.put('/:id', authGuard, authorize('admin'), updateHub);
router.delete('/:id', authGuard, authorize('admin'), deleteHub);

module.exports = router;
