import React, { createContext, useContext, useState, useEffect } from 'react';
import { API_BASE } from '../config/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('tj_auth_user');
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('tj_auth_token') || '';
  });

  const [userType, setUserType] = useState(() => {
    return localStorage.getItem('tj_auth_type') || (user?.role === 'superadmin' ? 'admin' : user ? 'customer' : null);
  });

  const [loading, setLoading] = useState(false);

  // Sync token to localStorage
  useEffect(() => {
    if (token) {
      localStorage.setItem('tj_auth_token', token);
      if (userType === 'admin') {
        localStorage.setItem('tj_admin_token', token);
      }
    } else {
      localStorage.removeItem('tj_auth_token');
    }
  }, [token, userType]);

  // Sync user to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('tj_auth_user', JSON.stringify(user));
      if (userType === 'admin') {
        localStorage.setItem('tj_admin_user', JSON.stringify(user));
      }
    } else {
      localStorage.removeItem('tj_auth_user');
    }
  }, [user, userType]);

  // Sync userType to localStorage
  useEffect(() => {
    if (userType) {
      localStorage.setItem('tj_auth_type', userType);
    } else {
      localStorage.removeItem('tj_auth_type');
    }
  }, [userType]);

  // Login (Supports Customer & Admin)
  const login = async (identifier, password) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();

      if (data.success && data.token) {
        setToken(data.token);
        setUserType(data.userType);
        const userData = data.user || data.admin;
        setUser(userData);

        if (data.userType === 'admin') {
          localStorage.setItem('tj_admin_token', data.token);
          localStorage.setItem('tj_admin_user', JSON.stringify(data.admin));
        }

        return {
          success: true,
          userType: data.userType,
          redirect: data.redirect || (data.userType === 'admin' ? '/admin' : '/account'),
        };
      } else {
        return {
          success: false,
          message: data.message || 'Invalid username/email or password.',
        };
      }
    } catch (err) {
      return {
        success: false,
        message: 'Unable to connect to server. Please verify backend is running.',
      };
    } finally {
      setLoading(false);
    }
  };

  // Register Customer
  const register = async (userData) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      const data = await res.json();

      if (data.success && data.token) {
        setToken(data.token);
        setUserType('customer');
        setUser(data.user);
        return {
          success: true,
          redirect: '/account',
        };
      } else {
        return {
          success: false,
          message: data.message || 'Registration failed. Please check details.',
        };
      }
    } catch (err) {
      return {
        success: false,
        message: 'Unable to connect to server. Please try again.',
      };
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = () => {
    setUser(null);
    setToken('');
    setUserType(null);
    localStorage.removeItem('tj_auth_user');
    localStorage.removeItem('tj_auth_token');
    localStorage.removeItem('tj_auth_type');
    localStorage.removeItem('tj_admin_token');
    localStorage.removeItem('tj_admin_user');
  };

  // Update Customer Profile
  const updateProfile = async (updateData) => {
    if (!token) return { success: false, message: 'Not authenticated' };
    try {
      const res = await fetch(`${API_BASE}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        return { success: true };
      }
      return { success: false, message: data.message };
    } catch (err) {
      return { success: false, message: 'Failed to update profile.' };
    }
  };

  // Fetch Logged-in Customer Orders
  const fetchMyOrders = async () => {
    if (!token) return [];
    try {
      const res = await fetch(`${API_BASE}/orders/my-orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        return data.orders || [];
      }
      return [];
    } catch (err) {
      console.warn('Failed to fetch user orders', err);
      return [];
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        userType,
        isAuthenticated: !!token && !!user,
        isAdmin: userType === 'admin',
        isCustomer: userType === 'customer',
        loading,
        login,
        register,
        logout,
        updateProfile,
        fetchMyOrders,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
