import React, { createContext, useState, useContext, useEffect } from 'react';
import api, { getToken, setToken, clearToken } from '../utils/api';

export const AuthContext = createContext();

const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    // Only wait for verification when there is a token to verify.
    const [loading, setLoading] = useState(() => Boolean(getToken()));

    useEffect(() => {
        const onLogout = () => setUser(null);
        window.addEventListener('auth:logout', onLogout);

        if (getToken()) {
            api.get('/auth/verify')
                .then(({ data }) => setUser(data.user))
                .catch(() => setUser(null))
                .finally(() => setLoading(false));
        }
        return () => window.removeEventListener('auth:logout', onLogout);
    }, []);

    const login = (userData, token) => {
        setToken(token);
        setUser(userData);
    };

    const logout = () => {
        clearToken();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

export default AuthProvider;
