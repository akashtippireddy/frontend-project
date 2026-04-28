import React, { useEffect, useState, createContext, useContext } from 'react';

export const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userType, setUserType] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedUserType = localStorage.getItem('userType');

    if (savedUser && savedUserType) {
      setUser(JSON.parse(savedUser));
      setUserType(savedUserType);
      setIsAuthenticated(true);
    }
  }, []);

  const login = (userData, type) => {
    setUser(userData);
    setUserType(type);
    setIsAuthenticated(true);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('userType', type);
  };

  const logout = () => {
    setUser(null);
    setUserType(null);
    setIsAuthenticated(false);
    localStorage.removeItem('user');
    localStorage.removeItem('userType');
  };

  const register = (userData, type = 'customer') => {
    const existingUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const nextUsers = [
      ...existingUsers,
      {
        ...userData,
        role: type,
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem('registeredUsers', JSON.stringify(nextUsers));
  };

  const updateProfile = (updates) => {
    if (!user) return;

    const previousEmail = user.email;
    const nextUser = { ...user, ...updates };

    setUser(nextUser);
    localStorage.setItem('user', JSON.stringify(nextUser));

    const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const nextRegisteredUsers = registeredUsers.map((registeredUser) => (
      registeredUser.email === previousEmail
        ? { ...registeredUser, ...updates, role: registeredUser.role || userType }
        : registeredUser
    ));

    localStorage.setItem('registeredUsers', JSON.stringify(nextRegisteredUsers));
  };

  const requestPasswordReset = (email) => {
    const resetRequests = JSON.parse(localStorage.getItem('passwordResetRequests') || '[]');
    const nextRequests = [
      ...resetRequests,
      { email, requestedAt: new Date().toISOString() }
    ];
    localStorage.setItem('passwordResetRequests', JSON.stringify(nextRequests));
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, userType, login, logout, register, requestPasswordReset, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
