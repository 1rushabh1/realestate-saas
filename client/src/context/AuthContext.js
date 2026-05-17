import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

// Setup axios defaults
axios.defaults.baseURL = '';

const setAuthToken = (token) => {
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('re_token', token);
  } else {
    delete axios.defaults.headers.common['Authorization'];
    localStorage.removeItem('re_token');
    localStorage.removeItem('re_user');
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('re_token');
    const savedUser = localStorage.getItem('re_user');
    
    if (token && savedUser) {
      setAuthToken(token);
      setUser(JSON.parse(savedUser));
      // Verify token is still valid
      axios.get('/api/auth/me')
        .then(res => {
          setUser(res.data.user);
          localStorage.setItem('re_user', JSON.stringify(res.data.user));
        })
        .catch(() => {
          setAuthToken(null);
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await axios.post('/api/auth/login', { email, password });
    const { token, user } = res.data;
    setAuthToken(token);
    setUser(user);
    localStorage.setItem('re_user', JSON.stringify(user));
    return user;
  };

  const register = async (data) => {
    const res = await axios.post('/api/auth/register', data);
    const { token, user } = res.data;
    setAuthToken(token);
    setUser(user);
    localStorage.setItem('re_user', JSON.stringify(user));
    return user;
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('re_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};
