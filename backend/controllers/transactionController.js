const Transaction = require('../models/Transaction');
const User = require('../models/User');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.getTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 10, type, status } = req.query;

    const filter = { user: req.user.id };

    if (type) filter.type = type;
    if (status) filter.status = status;

    const skip = (page - 1) * limit;

    const transactions = await Transaction.find(filter)
      .populate('relatedBooking')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Transaction.countDocuments(filter);

    return res.status(200).json({
      success: true,
      transactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.purchaseTokens = async (req, res) => {
  try {
    const { amount, tokenPackage } = req.body;

    if (!amount || !tokenPackage) {
      return res.status(400).json({
        success: false,
        message: 'Please provide amount and token package'
      });
    }

    const tokenRates = {
      basic: { amount: 10, tokens: 100 },
      silver: { amount: 25, tokens: 300 },
      gold: { amount: 50, tokens: 700 },
      platinum: { amount: 100, tokens: 1500 }
    };

    if (!tokenRates[tokenPackage]) {
      return res.status(400).json({
        success: false,
        message: 'Invalid token package'
      });
    }

    const user = await User.findById(req.user.id);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: tokenRates[tokenPackage].amount * 100,
      currency: 'usd',
      payment_method_types: ['card'],
      metadata: {
        userId: req.user.id.toString(),
        tokenPackage,
        tokens: tokenRates[tokenPackage].tokens
      }
    });

    const transaction = await Transaction.create({
      user: req.user.id,
      type: 'purchase',
      amount: tokenRates[tokenPackage].amount,
      tokens: tokenRates[tokenPackage].tokens,
      currency: 'USD',
      status: 'pending',
      description: `${tokenPackage} token package purchase`,
      paymentMethod: 'stripe',
      stripePaymentIntentId: paymentIntent.id,
      metadata: {
        ip: req.ip,
        userAgent: req.headers['user-agent'],
        timestamp: new Date()
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Payment intent created',
      clientSecret: paymentIntent.client_secret,
      transaction: transaction._id,
      amount: tokenRates[tokenPackage].amount,
      tokens: tokenRates[tokenPackage].tokens
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.confirmTokenPurchase = async (req, res) => {
  try {
    const { transactionId, paymentIntentId } = req.body;

    if (!transactionId || !paymentIntentId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide transaction ID and payment intent ID'
      });
    }

    const transaction = await Transaction.findById(transactionId);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      transaction.status = 'failed';
      await transaction.save();

      return res.status(400).json({
        success: false,
        message: 'Payment failed'
      });
    }

    transaction.status = 'completed';
    transaction.completedAt = new Date();
    await transaction.save();

    const user = await User.findById(transaction.user);
    user.tokens += transaction.tokens;
    user.wallet.transactions.push(transaction._id);
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Tokens purchased successfully',
      tokens: user.tokens,
      transaction
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getWallet = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('wallet.transactions');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    return res.status(200).json({
      success: true,
      wallet: {
        balance: user.wallet.balance,
        tokens: user.tokens,
        transactions: user.wallet.transactions
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.withdrawFunds = async (req, res) => {
  try {
    const { amount, bankAccountId } = req.body;

    if (!amount || !bankAccountId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide amount and bank account ID'
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Withdrawal amount must be greater than 0'
      });
    }

    if (amount < 10) {
      return res.status(400).json({
        success: false,
        message: 'Minimum withdrawal amount is $10'
      });
    }

    const user = await User.findById(req.user.id);

    if (user.wallet.balance < amount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient wallet balance'
      });
    }

    const transfer = await stripe.transfers.create({
      amount: Math.round(amount * 100),
      currency: 'usd',
      destination: bankAccountId,
      metadata: {
        userId: req.user.id.toString()
      }
    });

    const transaction = await Transaction.create({
      user: req.user.id,
      type: 'withdrawal',
      amount,
      status: 'completed',
      description: 'Withdrawal to bank account',
      paymentMethod: 'stripe',
      stripeTransferId: transfer.id,
      completedAt: new Date(),
      metadata: {
        ip: req.ip,
        userAgent: req.headers['user-agent'],
        timestamp: new Date()
      }
    });

    user.wallet.balance -= amount;
    user.wallet.transactions.push(transaction._id);
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Withdrawal processed successfully',
      amount,
      newBalance: user.wallet.balance,
      transferId: transfer.id
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getTransactionStats = async (req, res) => {
  try {
    const stats = await Transaction.aggregate([
      {
        $match: { user: require('mongoose').Types.ObjectId(req.user.id) }
      },
      {
        $group: {
          _id: null,
          totalTransactions: { $sum: 1 },
          totalSpent: {
            $sum: {
              $cond: [{ $eq: ['$type', 'booking'] }, '$amount', 0]
            }
          },
          totalTokensPurchased: {
            $sum: {
              $cond: [{ $eq: ['$type', 'purchase'] }, '$tokens', 0]
            }
          },
          totalRefunded: {
            $sum: {
              $cond: [{ $eq: ['$type', 'refund'] }, '$amount', 0]
            }
          },
          totalWithdrawn: {
            $sum: {
              $cond: [{ $eq: ['$type', 'withdrawal'] }, '$amount', 0]
            }
          }
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      stats: stats[0] || {
        totalTransactions: 0,
        totalSpent: 0,
        totalTokensPurchased: 0,
        totalRefunded: 0,
        totalWithdrawn: 0
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};