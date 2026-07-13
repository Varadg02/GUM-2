import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';
import db from '../services/db';

const Dashboard = () => {
  const { userRole } = useAuth();
  const navigate = useNavigate();

  const [summary, setSummary] = useState({
    totalCollection: 0,
    todayCollection: 0,
    totalExpenses: 0,
    balance: 0
  });
  const [festivalYear, setFestivalYear] = useState(2026);

  // Fetch metrics dynamically from Dexie IndexedDB
  useEffect(() => {
    const fetchDashboardMetrics = async () => {
      try {
        const receipts = await db.receipts.toArray();
        const expenses = await db.expenses.toArray();
        const settingsData = await db.settings.toArray();

        if (settingsData && settingsData.length > 0) {
          setFestivalYear(settingsData[0].festivalYear);
        }

        // Calculate totals
        const totalColl = receipts.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
        const totalExp = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
        
        // Calculate today's collections
        const todayStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        const todayColl = receipts
          .filter(r => r.date && r.date.startsWith(todayStr))
          .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

        setSummary({
          totalCollection: totalColl,
          todayCollection: todayColl,
          totalExpenses: totalExp,
          balance: totalColl - totalExp
        });
      } catch (error) {
        console.error("Failed to load dashboard metrics:", error);
      }
    };

    fetchDashboardMetrics();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const summaryCards = [
    { title: 'Total Collection', value: formatCurrency(summary.totalCollection), change: 'All time', icon: '📈', borderClass: 'border-green-600', textClass: 'text-green-600', bgClass: 'bg-green-50' },
    { title: "Today's Collection", value: formatCurrency(summary.todayCollection), change: 'Since midnight', icon: '📅', borderClass: 'border-orange-500', textClass: 'text-orange-500', bgClass: 'bg-orange-50' },
    { title: 'Total Expenses', value: formatCurrency(summary.totalExpenses), change: 'All time', icon: '💸', borderClass: 'border-blue-500', textClass: 'text-blue-500', bgClass: 'bg-blue-50' },
    { title: 'Available Balance', value: formatCurrency(summary.balance), change: 'Current liquidity', icon: '⚖️', borderClass: 'border-purple-500', textClass: 'text-purple-500', bgClass: 'bg-purple-50' },
  ];

  // Quick actions matching Mockup 2
  const adminQuickActions = [
    { name: 'New Receipt', icon: '📄', path: '/receipt/new', color: 'bg-green-50 text-green-700 border-green-200' },
    { name: 'Receipts', icon: '📋', path: '/receipts', color: 'bg-orange-50 text-orange-700 border-orange-200' },
    { name: 'Buildings', icon: '🏢', path: '/buildings', color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { name: 'Donors', icon: '👥', path: '/donors', color: 'bg-pink-50 text-pink-700 border-pink-200' },
    { name: 'Expenses', icon: '💰', path: '/expenses', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
    { name: 'Vendors', icon: '🤝', path: '/vendors', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    { name: 'Reports', icon: '📊', path: '/reports', color: 'bg-red-50 text-red-700 border-red-200' },
    { name: 'Users', icon: '👤', path: '/users', color: 'bg-teal-50 text-teal-700 border-teal-200' },
    { name: 'Receipt Settings', icon: '⚙️', path: '/settings', color: 'bg-gray-50 text-gray-700 border-gray-200' },
    { name: 'Backup', icon: '💾', path: '/backup', color: 'bg-purple-50 text-purple-700 border-purple-200' },
    { name: 'Gallery', icon: '🖼️', path: '/gallery', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ];

  const volunteerQuickActions = [
    { name: 'New Receipt', icon: '📄', path: '/receipt/new', color: 'bg-green-50 text-green-700 border-green-200' },
    { name: 'Receipts', icon: '📋', path: '/receipts', color: 'bg-orange-50 text-orange-700 border-orange-200' },
    { name: 'Gallery', icon: '🖼️', path: '/gallery', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ];

  const quickActions = userRole === 'admin' ? adminQuickActions : volunteerQuickActions;

  return (
    <Layout title={userRole === 'admin' ? 'Admin Dashboard' : 'Volunteer Portal'}>
      <div className="p-4 max-w-7xl mx-auto space-y-6">
        
        {/* Summary Cards Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {summaryCards.map((card, index) => (
            <div 
              key={index} 
              className={`bg-white rounded-2xl shadow-sm p-4 border-l-4 ${card.borderClass} hover:shadow-md transition-shadow flex items-center justify-between border border-gray-100`}
            >
              <div className="space-y-1">
                <h3 className="text-gray-500 text-xs md:text-sm font-semibold">{card.title}</h3>
                <p className="text-lg md:text-2xl font-bold text-gray-800 tracking-tight">{card.value}</p>
                <p className="text-[10px] text-gray-400 font-medium">{card.change}</p>
              </div>
              <div className={`p-3 rounded-xl ${card.bgClass} text-xl md:text-2xl flex items-center justify-center`}>
                {card.icon}
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions Panel */}
        <div className="bg-white rounded-2xl shadow-sm p-5 border border-gray-100">
          <h2 className="text-md font-bold mb-4 text-gray-800 border-b pb-2">Quick Actions</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => navigate(action.path)}
                className={`flex flex-col items-center justify-center p-4 border rounded-xl hover:shadow-md transition-all duration-300 ${action.color}`}
              >
                <span className="text-3xl mb-2.5 transition-transform duration-300 hover:scale-110">{action.icon}</span>
                <span className="text-xs font-semibold text-center leading-tight">{action.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Festival Year Settings Box (at the bottom) */}
        {userRole === 'admin' && (
          <div className="bg-white rounded-2xl shadow-sm p-5 border border-gray-100 flex items-center justify-between">
            <div className="space-y-0.5">
              <h3 className="text-xs text-gray-400 font-bold uppercase tracking-wider">Festival Year</h3>
              <p className="text-lg font-bold text-gray-800">Ganesh Utsav {festivalYear}</p>
            </div>
            <button
              onClick={() => navigate('/settings')}
              className="bg-gray-50 hover:bg-gray-100 text-gray-600 font-semibold p-2.5 rounded-xl border border-gray-200 transition-colors focus:outline-none flex items-center justify-center"
              title="Edit Festival Year in Settings"
            >
              ✏️
            </button>
          </div>
        )}

      </div>
    </Layout>
  );
};

export default Dashboard;