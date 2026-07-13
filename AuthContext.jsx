import React, { createContext, useState, useContext, useEffect } from 'react';
import db from '../services/db';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // 1. Initialize state from sessionStorage if it exists
  const [userRole, setUserRole] = useState(() => sessionStorage.getItem('userRole') || null); 
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = sessionStorage.getItem('currentUser');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = async (username, password) => {
    try {
      const user = await db.users.where('username').equalsIgnoreCase(username.trim()).first();
      
      if (user && user.password === password) {
        setUserRole(user.role);
        setCurrentUser(user);
        
        // 2. Save to sessionStorage on successful login
        sessionStorage.setItem('userRole', user.role);
        sessionStorage.setItem('currentUser', JSON.stringify(user));
        
        return { success: true };
      }
      
      if (username === 'admin' && password === 'admin') {
        const adminUser = { username: 'admin', displayName: 'System Admin', role: 'admin' };
        setUserRole('admin');
        setCurrentUser(adminUser);
        
        // Save admin to sessionStorage
        sessionStorage.setItem('userRole', 'admin');
        sessionStorage.setItem('currentUser', JSON.stringify(adminUser));
        
        return { success: true };
      }

      return { success: false, message: 'Invalid username or password' };
    } catch (error) {
      console.error("Auth error:", error);
      return { success: false, message: 'An error occurred during login.' };
    }
  };

  const logout = () => {
    setUserRole(null);
    setCurrentUser(null);
    // 3. Clear sessionStorage on logout
    sessionStorage.removeItem('userRole');
    sessionStorage.removeItem('currentUser');
  };

  return (
    <AuthContext.Provider value={{ userRole, currentUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);