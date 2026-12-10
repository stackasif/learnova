import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';

// Protect admin routes by checking the Bearer JWT token
export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';

    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please log in as admin.',
      });
    }

    const token = authHeader.split(' ')[1];
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret || jwtSecret === 'YOUR_LONG_RANDOM_SECRET') {
      return res.status(500).json({
        success: false,
        message: 'Server JWT_SECRET is not configured.',
      });
    }

    // Verify token signature and expiration
    const decoded = jwt.verify(token, jwtSecret);
    const admin = await Admin.findById(decoded.id).select('-password');

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Admin account not found. Please log in again.',
      });
    }

    req.admin = admin;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please log in again.',
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid token. Please log in again.',
    });
  }
}
