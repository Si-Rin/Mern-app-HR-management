import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import HttpError from '../utils/httpError.js';

const verifyUser = async (req, res, next) => {
    const [scheme, token] = req.headers.authorization?.split(' ') ?? [];
    if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'No token provided');

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_KEY, { algorithms: ['HS256'] });
    } catch {
        throw new HttpError(401, 'Invalid or expired token');
    }

    const user = await User.findById(decoded._id).select('-password');
    if (!user) throw new HttpError(401, 'User no longer exists');

    req.user = user;
    next();
};

// The role is read from the database (req.user), not from the token.
export const requireRole = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) throw new HttpError(403, 'Access denied');
    next();
};

export default verifyUser;
