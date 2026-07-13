import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import db from '../services/db';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [newUser, setNewUser] = useState({
    username: '',
    displayName: '',
    role: 'admin',
    password: ''
  });

  const fetchUsers = useCallback(async () => {
    try {
      const allUsers = await db.users.toArray();
      // Sort admins first, then volunteers
      allUsers.sort((a, b) => {
        if (a.role === b.role) return a.displayName.localeCompare(b.displayName);
        return a.role === 'admin' ? -1 : 1;
      });
      setUsers(allUsers);
    } catch (error) {
      console.error("Failed to fetch users:", error);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleAddUser = async () => {
    const { username, displayName, role, password } = newUser;

    if (!username.trim() || !displayName.trim() || !password) {
      alert("Please fill in all fields (Username, Display Name, and Password).");
      return;
    }

    setIsProcessing(true);
    try {
      const existingUser = await db.users.where('username').equalsIgnoreCase(username.trim()).first();
      if (existingUser) {
        alert("This username is already taken. Please choose another one.");
        setIsProcessing(false);
        return;
      }

      await db.users.add({
        username: username.trim().toLowerCase(),
        displayName: displayName.trim(),
        role: role,
        password: password,
        createdAt: new Date().toISOString()
      });
      
      setNewUser({ username: '', displayName: '', role: 'admin', password: '' });
      setShowAddForm(false);
      await fetchUsers();
    } catch (error) {
      console.error('Error adding user:', error);
      alert('Failed to add user. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteUser = async (id, username) => {
    if (users.length <= 1) {
      alert("You cannot delete the last remaining user account.");
      return;
    }

    const confirmDelete = window.confirm(`Are you sure you want to delete the user '${username}'?`);
    if (confirmDelete) {
      try {
        await db.users.delete(id);
        await fetchUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Failed to delete user.');
      }
    }
  };

  const handleResetPassword = async (id, username) => {
    const newPassword = window.prompt(`Enter a new password for ${username}:`);
    if (newPassword && newPassword.trim().length > 0) {
      try {
        await db.users.update(id, { password: newPassword.trim() });
        alert(`Password for ${username} has been successfully updated.`);
      } catch (error) {
        console.error('Error updating password:', error);
        alert('Failed to reset password.');
      }
    } else if (newPassword !== null) {
      alert("Password cannot be empty.");
    }
  };

  return (
    <Layout title="Manage System Users">
      <div className="p-4 max-w-3xl mx-auto space-y-4">
        
        {/* Header Action */}
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-lg font-bold text-gray-800">Mandal System Accounts</h2>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-primary-green hover:bg-green-800 text-white font-bold py-2.5 px-5 rounded-lg shadow-sm transition-colors text-sm focus:outline-none"
          >
            ➕ Add User
          </button>
        </div>

        {/* Users list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {users.map(user => (
            <div
              key={user.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h3 className="font-bold text-gray-800 text-base leading-tight">{user.displayName}</h3>
                  <p className="text-gray-400 font-semibold text-xs font-mono">@{user.username}</p>
                  <div className="pt-1.5">
                    <span className={`inline-block px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                      user.role === 'admin' 
                        ? 'bg-purple-150 text-purple-700 border border-purple-200' 
                        : 'bg-green-50 text-primary-green border border-green-200'
                    }`}>
                      {user.role === 'admin' ? 'Admin' : 'Volunteer'}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteUser(user.id, user.username)}
                  className="text-gray-300 hover:text-red-500 p-2 transition-colors rounded-full hover:bg-red-50"
                  aria-label={`Delete ${user.username}`}
                >
                  🗑️
                </button>
              </div>
              
              <div className="mt-4 pt-3.5 border-t border-gray-50">
                <button
                  onClick={() => handleResetPassword(user.id, user.username)}
                  className="w-full bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 font-bold py-2 rounded-lg transition-colors text-xs focus:outline-none"
                >
                  🗝️ Reset Password
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add User Modal Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md animate-fade-in-up border border-gray-100">
            <div className="flex justify-between items-center mb-5 pb-2 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">Add New System Account</h2>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold font-sans"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-1.5">Volunteer/Collector Display Name</label>
                <input
                  type="text"
                  placeholder="e.g. Ramesh Patil"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green outline-none"
                  value={newUser.displayName}
                  onChange={(e) => setNewUser(prev => ({ ...prev, displayName: e.target.value }))}
                  autoFocus
                />
              </div>
              
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-1.5">Username (Login ID)</label>
                <input
                  type="text"
                  placeholder="e.g. ramesh123"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green outline-none font-mono"
                  value={newUser.username}
                  onChange={(e) => setNewUser(prev => ({ ...prev, username: e.target.value }))}
                />
              </div>

              <div>
                <label className="block text-gray-700 text-sm font-bold mb-1.5">Access Authorization Role</label>
                <select
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green outline-none bg-white text-sm"
                  value={newUser.role}
                  onChange={(e) => setNewUser(prev => ({ ...prev, role: e.target.value }))}
                >
                  <option value="admin">Admin (Full Control)</option>
                  <option value="volunteer">Volunteer (Receipts only)</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 text-sm font-bold mb-1.5">Login Password</label>
                <input
                  type="password"
                  placeholder="Set initial password"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green outline-none"
                  value={newUser.password}
                  onChange={(e) => setNewUser(prev => ({ ...prev, password: e.target.value }))}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddUser()}
                />
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowAddForm(false)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 px-4 rounded-lg transition-colors"
                disabled={isProcessing}
              >
                Cancel
              </button>
              <button
                onClick={handleAddUser}
                disabled={!newUser.username.trim() || !newUser.displayName.trim() || !newUser.password || isProcessing}
                className="flex-grow bg-primary-green hover:bg-green-800 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition-colors flex justify-center items-center shadow-md"
              >
                {isProcessing ? 'Adding...' : 'Create Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Users;