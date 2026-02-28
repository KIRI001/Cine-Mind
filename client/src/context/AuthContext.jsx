import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('cinemind_token');
        const savedUser = localStorage.getItem('cinemind_user');
        if (token && savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch {
                localStorage.removeItem('cinemind_user');
            }
        }
        setLoading(false);
    }, []);

    const signup = async (username, email, password) => {
        const res = await authAPI.signup({ username, email, password });
        const { token, user: userData } = res.data;
        localStorage.setItem('cinemind_token', token);
        localStorage.setItem('cinemind_user', JSON.stringify(userData));
        setUser(userData);
        toast.success('Welcome to CineMind! 🎬');
        return res.data;
    };

    const login = async (email, password) => {
        const res = await authAPI.login({ email, password });
        const { token, user: userData } = res.data;
        localStorage.setItem('cinemind_token', token);
        localStorage.setItem('cinemind_user', JSON.stringify(userData));
        setUser(userData);
        toast.success(`Welcome back, ${userData.username}! 🎬`);
        return res.data;
    };

    const logout = () => {
        localStorage.removeItem('cinemind_token');
        localStorage.removeItem('cinemind_user');
        setUser(null);
        toast.success('Logged out successfully');
    };

    return (
        <AuthContext.Provider value={{ user, loading, signup, login, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
};
