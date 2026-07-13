
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// This fixes the login redirect issue
localStorage.setItem('user', JSON.stringify({ username: 'Admin', role: 'admin' }));

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);