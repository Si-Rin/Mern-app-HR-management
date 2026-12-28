import HttpError from './httpError.js';

export const ADMIN_ROLES = ['admin', 'RH'];
export const isAdmin = (user) => ADMIN_ROLES.includes(user.role);

// Admins can access any record; everyone else only their own.
export const assertSelfOrAdmin = (user, ownerUserId) => {
    if (!isAdmin(user) && String(ownerUserId) !== String(user._id)) {
        throw new HttpError(403, 'Access denied');
    }
};
