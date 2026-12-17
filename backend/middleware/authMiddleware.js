const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      res.status(401);
      throw new Error('Not authorized, no authentication token provided');
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'pairup_dev_secret_key_2026_secure'
    );

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      res.status(401);
      throw new Error('Not authorized, user account no longer exists');
    }

    req.user = user;
    next();
  } catch (error) {
    if (res.statusCode === 200) {
      res.status(401);
    }
    next(
      new Error(
        error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError'
          ? 'Session expired or invalid token. Please log in again.'
          : error.message
      )
    );
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'pairup_dev_secret_key_2026_secure'
      );
      const user = await User.findById(decoded.id).select('-password');
      if (user) {
        req.user = user;
      }
    }
  } catch (_err) {
    // Ignore invalid optional token for public endpoints
  }
  next();
};

module.exports = { protect, optionalAuth };
