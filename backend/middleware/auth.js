const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided. Please login first'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.accountStatus === 'banned') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been banned'
      });
    }

    req.user = {
      id: user._id,
      email: user.email,
      userType: user.userType
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.userType)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to access this resource'
      });
    }
    next();
  };
};

exports.optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (user) {
      req.user = {
        id: user._id,
        email: user.email,
        userType: user.userType
      };
    }

    next();
  } catch (error) {
    req.user = null;
    next();
  }
};

exports.adminOnly = (req, res, next) => {
  if (req.user.userType !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Only admins can access this resource'
    });
  }
  next();
};

exports.ownerOrAdmin = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const resourceOwnerId = req.params.userId || req.params.ownerId;

    if (req.user.userType === 'admin') {
      return next();
    }

    if (userId.toString() !== resourceOwnerId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to access this resource'
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.validateRequestBody = (allowedFields) => {
  return (req, res, next) => {
    const bodyKeys = Object.keys(req.body);
    const isValid = bodyKeys.every((key) => allowedFields.includes(key));

    if (!isValid) {
      const invalidFields = bodyKeys.filter(
        (key) => !allowedFields.includes(key)
      );
      return res.status(400).json({
        success: false,
        message: `Invalid fields: ${invalidFields.join(', ')}`
      });
    }

    next();
  };
};

exports.sanitizeInput = (req, res, next) => {
  if (req.body) {
    Object.keys(req.body).forEach((key) => {
      if (typeof req.body[key] === 'string') {
        req.body[key] = req.body[key]
          .trim()
          .replace(/[<>]/g, '');
      }
    });
  }

  next();
};

exports.rateLimitCheck = (maxRequests = 100, timeWindowMs = 60000) => {
  const requests = {};

  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();

    if (!requests[key]) {
      requests[key] = [];
    }

    requests[key] = requests[key].filter(
      (timestamp) => now - timestamp < timeWindowMs
    );

    if (requests[key].length >= maxRequests) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests. Please try again later'
      });
    }

    requests[key].push(now);
    next();
  };
};