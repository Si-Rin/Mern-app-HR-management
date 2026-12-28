export const ADMIN_ROLES = ['admin', 'RH'];

export const homeFor = (role) => {
    if (ADMIN_ROLES.includes(role)) return '/admin-dashboard';
    return role === 'teacher' ? '/teacher-dashboard' : '/employee-dashboard';
};
