import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogoPlaceholder } from '../assets/logo';
import { QRCodeCanvas } from 'qrcode.react';
import db from '../services/db';

const Layout = ({ children, title, backUrl }) => {
  const { userRole, currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [settings, setSettings] = useState({
    organizationName: 'Moraj Ganesh Utsav Mandal',
    upiId: 'moraj.mandal@oksbi',
    festivalYear: 2026
  });

  // Fetch settings dynamically to ensure the QR code always displays the correct configured UPI ID
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const settingsData = await db.settings.toArray();
        if (settingsData && settingsData.length > 0) {
          setSettings(settingsData[0]);
        }
      } catch (err) {
        console.error('Error fetching settings for Layout:', err);
      }
    };
    fetchSettings();
  }, [location.pathname]); // Re-fetch on route changes to stay updated

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Generate general donation link (without pre-filled amount so user can input on scan)
  const generalUPIString = `upi://pay?pa=${settings.upiId}&pn=${encodeURIComponent(settings.organizationName)}&cu=INR`;

  // Define sidebar links based on role
  const menuItems = [
    { name: 'Dashboard', icon: '🏠', path: '/dashboard', roles: ['admin', 'volunteer'] },
    { name: 'New Receipt', icon: '📄', path: '/receipt/new', roles: ['admin', 'volunteer'] },
    { name: 'Receipt History', icon: '📋', path: '/receipts', roles: ['admin', 'volunteer'] },
    { name: 'Buildings', icon: '🏢', path: '/buildings', roles: ['admin'] },
    { name: 'Donors', icon: '👥', path: '/donors', roles: ['admin'] },
    { name: 'Expenses', icon: '💰', path: '/expenses', roles: ['admin'] },
    { name: 'Vendors', icon: '🤝', path: '/vendors', roles: ['admin'] },
    { name: 'Reports', icon: '📊', path: '/reports', roles: ['admin'] },
    { name: 'Manage Users', icon: '👤', path: '/users', roles: ['admin'] },
    { name: 'Gallery', icon: '🖼️', path: '/gallery', roles: ['admin', 'volunteer'] },
    { name: 'Settings', icon: '⚙️', path: '/settings', roles: ['admin'] },
    { name: 'Backup & Restore', icon: '💾', path: '/backup', roles: ['admin'] },
  ];

  const visibleMenuItems = menuItems.filter(item => item.roles.includes(userRole));

  const navItems = [
    { name: 'Dashboard', icon: '🏠', path: '/dashboard' },
    { name: 'Receipts', icon: '📋', path: '/receipts' },
    { name: 'Expenses', icon: '💰', path: '/expenses' },
    { name: 'Reports', icon: '📊', path: '/reports' },
    { name: 'More', icon: '⋯', path: '/settings' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      
      {/* Header */}
      <header className="bg-primary-green text-white p-4 shadow-md sticky top-0 z-30 print:hidden flex justify-between items-center h-16">
        <div className="flex items-center space-x-3">
          {backUrl ? (
            <button 
              onClick={() => navigate(backUrl)}
              className="hover:opacity-85 transition-opacity focus:outline-none p-1 text-2xl flex items-center justify-center"
              aria-label="Go back"
            >
              ←
            </button>
          ) : (
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="hover:opacity-85 transition-opacity focus:outline-none p-1"
              aria-label="Open menu"
            >
              <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M4 5h16a1 1 0 010 2H4a1 1 0 110-2zm0 6h16a1 1 0 010 2H4a1 1 0 010-2zm0 6h16a1 1 0 010 2H4a1 1 0 110-2z" />
              </svg>
            </button>
          )}
          <span className="text-lg font-bold truncate max-w-[200px] sm:max-w-none">
            {title || 'MGM Portal'}
          </span>
        </div>

        <div className="flex items-center space-x-4">
          {/* Anytime QR Code Button */}
          <button
            onClick={() => setIsQRModalOpen(true)}
            className="hover:bg-green-800 p-2 rounded-full transition-all focus:outline-none flex items-center justify-center relative group"
            title="Preview Donation QR Code"
          >
            <span className="text-xl">🔲</span>
            <span className="absolute bottom-[-24px] left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-[10px] py-0.5 px-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
              Donation QR
            </span>
          </button>

          {/* Notification Icon */}
          <button className="hover:bg-green-800 p-2 rounded-full transition-all focus:outline-none relative">
            <span className="text-xl">🔔</span>
            <span className="absolute top-1.5 right-1.5 bg-red-500 rounded-full w-2.5 h-2.5 border border-primary-green"></span>
          </button>
          
          <button 
            onClick={handleLogout} 
            className="hover:bg-green-800 p-2 rounded-full transition-all focus:outline-none text-xl"
            title="Logout"
          >
            🚪
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow pb-24 max-w-full">
        {children}
      </main>

      {/* Bottom Sticky Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] z-20 print:hidden">
        <div className="flex justify-around items-center max-w-md mx-auto h-16">
          {navItems.map((item, index) => {
            // Check if current path matches
            const isActive = location.pathname === item.path || 
              (item.path !== '/dashboard' && location.pathname.startsWith(item.path)) ||
              (item.path === '/settings' && (location.pathname.startsWith('/users') || location.pathname.startsWith('/backup') || location.pathname.startsWith('/buildings')));
            
            return (
              <button
                key={index}
                onClick={() => {
                  if (item.path === '/settings' && userRole !== 'admin') {
                    // Volunteer has limited menu, "More" leads to Dashboard/Gallery or settings popup
                    setIsSidebarOpen(true);
                  } else {
                    navigate(item.path);
                  }
                }}
                className={`flex flex-col items-center justify-center w-full py-1 ${
                  isActive ? 'text-primary-green font-bold' : 'text-gray-400 hover:text-gray-600'
                } transition-colors focus:outline-none`}
              >
                <span className={`text-xl mb-0.5 ${isActive ? 'scale-110 text-primary-green' : ''} transition-transform`}>
                  {item.icon}
                </span>
                <span className="text-[10px]">{item.name}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Sidebar Drawer Panel */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex print:hidden">
          {/* Backdrop overlay */}
          <div 
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black bg-opacity-50 transition-opacity duration-300 ease-out"
          ></div>
          
          {/* Drawer content */}
          <div className="relative flex-1 flex flex-col max-w-[280px] w-full bg-white h-full shadow-2xl z-50">
            {/* Drawer Header */}
            <div className="bg-primary-green text-white p-6 flex flex-col items-center border-b border-green-800">
              <LogoPlaceholder className="w-20 h-20 border-2 border-white rounded-full mb-3" />
              <h2 className="text-md font-bold text-center leading-tight">{settings.organizationName}</h2>
              <p className="text-xs opacity-75 mt-1">{currentUser?.displayName || 'User'} ({userRole === 'admin' ? 'Admin' : 'Volunteer'})</p>
            </div>

            {/* Scrollable links */}
            <div className="flex-1 overflow-y-auto py-4">
              <nav className="px-2 space-y-1">
                {visibleMenuItems.map((item, index) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <button
                      key={index}
                      onClick={() => {
                        setIsSidebarOpen(false);
                        navigate(item.path);
                      }}
                      className={`flex items-center w-full px-4 py-3 rounded-lg text-sm font-medium transition-colors focus:outline-none ${
                        isActive 
                          ? 'bg-green-50 text-primary-green font-bold' 
                          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                      }`}
                    >
                      <span className="text-lg mr-3">{item.icon}</span>
                      {item.name}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
              <span className="text-[10px] text-gray-400">Festival Year: {settings.festivalYear}</span>
              <button 
                onClick={handleLogout}
                className="text-xs font-bold text-red-600 hover:text-red-800 focus:outline-none flex items-center"
              >
                <span className="mr-1">🚪</span> Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Anytime QR Code Modal popup */}
      {isQRModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm print:hidden">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm border border-gray-100 relative">
            <button 
              onClick={() => setIsQRModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 font-bold text-xl h-8 w-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
            >
              ×
            </button>
            
            <div className="text-center pt-2">
              <div className="flex justify-center mb-3">
                <LogoPlaceholder className="w-16 h-16" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">{settings.organizationName}</h3>
              <p className="text-xs text-primary-green font-bold tracking-wider uppercase mt-0.5">Donation QR Code</p>
              
              <div className="flex justify-center my-6">
                <div className="bg-white p-5 rounded-2xl shadow-md border-2 border-dashed border-green-200">
                  <QRCodeCanvas 
                    value={generalUPIString} 
                    size={200}
                    level={"H"}
                  />
                </div>
              </div>
              
              <div className="bg-green-50 rounded-xl p-3 mb-4">
                <p className="text-xs text-gray-600">Scan this QR code with any BHIM/UPI App (GPay, PhonePe, Paytm, etc.) to make a direct donation to the Mandal.</p>
              </div>

              <div className="text-sm font-semibold text-gray-700 select-all mb-2">
                UPI: <span className="text-primary-green underline font-mono">{settings.upiId}</span>
              </div>

              <button 
                onClick={() => window.print()}
                className="w-full bg-primary-green hover:bg-green-800 text-white font-bold py-2.5 rounded-xl transition-all shadow-md focus:outline-none mt-2"
              >
                🖨️ Print QR Code
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Layout;
