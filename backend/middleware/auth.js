import jwt from 'jsonwebtoken';

function getJwtSecret() {
  return process.env.JWT_SECRET || 'change-this-in-production';
}

function readToken(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  return authHeader.slice('Bearer '.length).trim();
}

function decodeToken(req, res) {
  const token = readToken(req);
  if (!token) {
    res.status(401).json({ message: 'Unauthorized: missing bearer token' });
    return null;
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    return payload;
  } catch {
    res.status(401).json({ message: 'Unauthorized: invalid token' });
    return null;
  }
}

export function requireAuth(req, res, next) {
  const payload = decodeToken(req, res);
  if (!payload) return;

  req.authUser = payload;

  const routeUserId = req.params.userId;
  if (routeUserId && payload.role !== 'admin' && payload.userId !== routeUserId) {
    return res.status(403).json({ message: 'Forbidden: user mismatch' });
  }

  return next();
}

export function requireUser(req, res, next) {
  const payload = decodeToken(req, res);
  if (!payload) return;

  if (payload.role !== 'customer') {
    return res.status(403).json({ message: 'Forbidden: user access required' });
  }

  req.authUser = payload;
  const routeUserId = req.params.userId;
  if (routeUserId && payload.userId !== routeUserId) {
    return res.status(403).json({ message: 'Forbidden: user mismatch' });
  }

  return next();
}

export function requireAdmin(req, res, next) {
  const payload = decodeToken(req, res);
  if (!payload) return;

  if (payload.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden: admin access required' });
  }
  req.authUser = payload;
  return next();
}
