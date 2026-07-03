import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

export const protect = async (req, res, next) => {
  let token = req.headers.authorization;
  if (token && token.startsWith('Bearer')) {
    try {
      const decoded = jwt.verify(token.split(' ')[1], process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      return next();
    } catch (error) {
      res.status(401);
      return next(new Error('Not authorized, token verification failed.'));
    }
  }
  res.status(401);
  next(new Error('Not authorized, no token provided.'));
};

export const admin = (req, res, next) => {
  if (req.user && req.user.isAdmin) { next(); } else { res.status(403); next(new Error('Admin access required.')); }
};