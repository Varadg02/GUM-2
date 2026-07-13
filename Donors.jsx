import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import db from '../services/db';

const Donors = () => {
  const [donors, setDonors] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDonor, setNewDonor] = useState({ name: '', mobile: '' });
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchDonors = useCallback(async () => {
    try {
      const allDonors = await db.donors.toArray();
      allDonors.sort((a, b) => a.name.localeCompare(b.name));
      setDonors(allDonors);
    } catch (error) {
      console.error("Failed to fetch donors:", error);
    }
  }, []);

  useEffect(() => {
    fetchDonors();
  }, [fetchDonors]);

  const handleAddDonor = async () => {
    const { name, mobile } = newDonor;
    
    if (!name.trim() || !mobile.trim()) {
      alert("Please enter both name and mobile number.");
      return;
    }
    
    if (mobile.trim().length !== 10 || isNaN(mobile)) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    setIsProcessing(true);
    try {
      await db.donors.add({
        name: name.trim(),
        mobile: mobile.trim(),
        createdAt: new Date().toISOString()
      });
      
      setNewDonor({ name: '', mobile: '' });
      setShowAddForm(false);
      await fetchDonors();
    } catch (error) {
      console.error('Error adding donor:', error);
      alert('Failed to add donor. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteDonor = async (id, name) => {
    const confirmDelete = window.confirm(`Are you sure you want to remove ${name} from the donors list?`);
    if (confirmDelete) {
      try {
        await db.donors.delete(id);
        await fetchDonors();
      } catch (error) {
        console.error('Error deleting donor:', error);
        alert('Failed to delete donor.');
      }
    }
  };

  return (
    <Layout title="Donors">
      <div className="p-4 max-w-3xl mx-auto space-y-4">
        
        {/* Header Action */}
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-lg font-bold text-gray-800">Donor Records</h2>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-primary-green hover:bg-green-800 text-white font-bold py-2.5 px-5 rounded-lg shadow-sm transition-colors text-sm"
          >
            ➕ Add Donor
          </button>
        </div>

        {/* Empty State */}
        {donors.length === 0 && !showAddForm && (
          <div className="text-center py-12 bg-white rounded-xl shadow border border-gray-100">
            <span className="text-5xl block mb-4">👥</span>
            <h2 className="text-xl font-bold text-gray-700">No Donors Found</h2>
            <p className="text-gray-500 text-sm mt-1 mb-6">Create entries to prefill receipts automatically for regular contributors.</p>
            <button 
              onClick={() => setShowAddForm(true)}
              className="bg-primary-green hover:bg-green-800 text-white py-2 px-6 rounded-lg font-bold transition-colors"
            >
              Add First Donor
            </button>
          </div>
        )}

        {/* Donors list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {donors.map(donor => (
            <div
              key={donor.id}
              className="bg-white rounded-xl shadow-sm p-4 border border-gray-150 border-l-4 border-primary-green flex justify-between items-center hover:shadow-md transition-shadow"
            >
              <div>
                <h3 className="font-bold text-gray-850 text-base">{donor.name}</h3>
                <p className="text-gray-500 text-xs mt-1.5 flex items-center font-mono font-semibold">
                  <span className="mr-1 text-sm">📞</span> {donor.mobile}
                </p>
              </div>
              <button
                onClick={() => handleDeleteDonor(donor.id, donor.name)}
                className="text-gray-300 hover:text-red-500 p-2 transition-colors rounded-full hover:bg-red-50"
                aria-label={`Delete ${donor.name}`}
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Add Donor Modal Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md animate-fade-in-up border border-gray-100">
            <div className="flex justify-between items-center mb-5 pb-2 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">Add New Donor</h2>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold font-sans"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-1.5">Donor Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Rajesh Patil"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green outline-none"
                  value={newDonor.name}
                  onChange={(e) => setNewDonor(prev => ({ ...prev, name: e.target.value }))}
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-1.5">Mobile Number</label>
                <input
                  type="tel"
                  placeholder="e.g. 9876543210"
                  maxLength="10"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green outline-none font-mono"
                  value={newDonor.mobile}
                  onChange={(e) => setNewDonor(prev => ({ ...prev, mobile: e.target.value.replace(/\D/g, '') }))}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddDonor()}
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
                onClick={handleAddDonor}
                disabled={!newDonor.name.trim() || newDonor.mobile.length !== 10 || isProcessing}
                className="flex-grow bg-primary-green hover:bg-green-800 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition-colors flex justify-center items-center shadow-md"
              >
                {isProcessing ? 'Adding...' : 'Add Donor'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Donors;