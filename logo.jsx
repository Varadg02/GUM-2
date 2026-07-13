import React from 'react';

export const LogoPlaceholder = ({ className = "w-16 h-16" }) => {
  return (
    <img 
      src="/mandal_logo.jpg" 
      alt="Moraj Ganesh Utsav Mandal Logo" 
      className={`${className} rounded-full object-cover shadow-md`}
      onError={(e) => {
        // Fallback in case of load failure
        e.target.onerror = null;
        e.target.style.display = 'none';
      }}
    />
  );
};