const express = require('express');
const {
  getTransactions,
  purchaseTokens,
  confirmTokenPurchase,
  getWallet,
  withdrawFunds,
  getTransactionStats
} = require('../controllers/transactionController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, getTransactions);
router.post('/purchase-tokens', authenticate, purchaseTokens);
router.post('/confirm-purchase', authenticate, confirmTokenPurchase);
router.get('/wallet/details', authenticate, getWallet);
router.post('/withdraw', authenticate, withdrawFunds);
router.get('/stats/all', authenticate, getTransactionStats);

module.exports = router;