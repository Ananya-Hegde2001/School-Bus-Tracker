import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { User } from '../models/User.js';

export function auth(requiredRoles = []) {
  return async (req, res, next) => {
    try {
      const header = req.headers.authorization || '';
      const token = header.startsWith('Bearer ') ? header.slice(7) : null;
      if (!token) return res.status(401).json({ message: 'Missing token' });
      const payload = jwt.verify(token, config.jwtSecret);
      req.user = payload;
      if (requiredRoles.length) {
        if (!requiredRoles.includes(payload.role)) {
          return res.status(403).json({ message: 'Forbidden' });
        }
      }
      // Optionally fetch full user
      req.userDoc = await User.findById(payload.sub).lean();
      next();
    } catch (e) {
      console.error(e);
      return res.status(401).json({ message: 'Invalid token' });
    }
  }
}

export function signJwt(user) {
  const payload = { sub: user._id.toString(), role: user.role, name: user.name };
  return jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}
