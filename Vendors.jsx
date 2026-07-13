import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import db from '../services/db';

const Vendors = () => {
  const navigate = useNavigate();
  
  const [vendors, setVendors] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [newVendor, setNewVendor] = useState({
    name: '',
    mobile: '',
    service: 'Decorations'
  });

  const servicesList = [
    'Decorations & Mandap',
    'Sound System & DJ',
    'Lighting & Electrics',
    'Pooja Materials',
    'Prasad & Catering',
    'Idol Sculptor',
    'Security',
    'Cleaning & Sanitation',
    'Other Service'
  ];

  // Fetch vendors from database
  const fetchVendors = useCallback(async () => {
    try {
      if (db.vendors) {
        const allVendors = await db.vendors.toArray();
        // Sort alphabetically by name
        allVendors.sort((a, b) => a.name.localeCompare(b.name));
        setVendors(allVendors);
      }
    } catch (error) {
      console.error('Failed to fetch vendors:', error);
    }
  }, []);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  const handleAddVendor = async () => {
    const { name, mobile, service } = newVendor;
    
    if (!name.trim() || !mobile.trim()) {
      alert('Please fill in both Name and Mobile fields.');
      return;
    }

    if (mobile.trim().length !== 10 || isNaN(mobile)) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsProcessing(true);
    try {
      await db.vendors.add({
        name: name.trim(),
        mobile: mobile.trim(),
        service: service,
        createdAt: new Date().toISOString()
      });

      setNewVendor({ name: '', mobile: '', service: 'Decorations & Mandap' });
      setShowAddForm(false);
      await fetchVendors();
    } catch (error) {
      console.error('Failed to add vendor:', error);
      alert('Failed to add vendor. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteVendor = async (id, name) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete vendor '${name}'?`);
    if (confirmDelete) {
      try {
        await db.vendors.delete(id);
        await fetchVendors();
      } catch (error) {
        console.error('Failed to delete vendor:', error);
        alert('Failed to delete vendor.');
      }
    }
  };

  return (
    <Layout title="Manage Vendors">
      <div className="p-4 max-w-3xl mx-auto">
        
        {/* Header Action */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold text-gray-800">Active Service Providers</h2>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-primary-green hover:bg-green-800 text-white font-bold py-2.5 px-5 rounded-lg shadow-sm transition-colors focus:outline-none flex items-center space-x-2 text-sm"
          >
            <span>➕ Add Vendor</span>
          </button>
        </div>

        {/* Empty State */}
        {vendors.length === 0 && !showAddForm && (
          <div className="text-center py-12 bg-white rounded-xl shadow border border-gray-100">
            <span className="text-5xl block mb-4">🤝</span>
            <h2 className="text-xl font-bold text-gray-700">No Vendors Found</h2>
            <p className="text-gray-500 text-sm mt-1 mb-6">Add contact information for decorators, stages, musicians, and other mandal contractors.</p>
            <button 
              onClick={() => setShowAddForm(true)}
              className="bg-primary-green hover:bg-green-800 text-white py-2 px-6 rounded-lg font-bold transition-colors"
            >
              Add First Vendor
            </button>
          </div>
        )}

        {/* Vendors List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {vendors.map(vendor => (
            <div
              key={vendor.id}
              className="bg-white rounded-xl shadow-md p-5 border-l-4 border-primary-green flex justify-between items-start hover:shadow-lg transition-shadow duration-300"
            >
              <div className="space-y-1">
                <h3 className="font-bold text-gray-800 text-lg leading-tight">{vendor.name}</h3>
                <span className="inline-block bg-green-50 text-primary-green border border-green-200 text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase mt-1">
                  {vendor.service}
                </span>
                <p className="text-gray-600 text-sm pt-2 flex items-center">
                  <span className="mr-1.5 text-base">📞</span> 
                  <a href={`tel:${vendor.mobile}`} className="hover:underline font-mono font-bold text-gray-700">{vendor.mobile}</a>
                </p>
              </div>
              <button
                onClick={() => handleDeleteVendor(vendor.id, vendor.name)}
                className="text-gray-300 hover:text-red-500 p-2 transition-colors rounded-full hover:bg-red-50"
                aria-label={`Delete ${vendor.name}`}
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Add Vendor Modal Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md animate-fade-in-up border border-gray-100">
            <div className="flex justify-between items-center mb-5 pb-2 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">Add New Vendor</h2>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-1.5">Mandal Vendor Name</label>
                <input
                  type="text"
                  placeholder="e.g. Ramesh Kumar (Sound)"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green outline-none"
                  value={newVendor.name}
                  onChange={(e) => setNewVendor(prev => ({ ...prev, name: e.target.value }))}
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-1.5">Mobile Number</label>
                <input
                  type="tel"
                  maxLength="10"
                  placeholder="10-digit mobile number"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green outline-none font-mono"
                  value={newVendor.mobile}
                  onChange={(e) => setNewVendor(prev => ({ ...prev, mobile: e.target.value.replace(/\D/g, '') }))}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-1.5">Service Category</label>
                <select
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green outline-none bg-white"
                  value={newVendor.service}
                  onChange={(e) => setNewVendor(prev => ({ ...prev, service: e.target.value }))}
                >
                  {servicesList.map((service, idx) => (
                    <option key={idx} value={service}>{service}</option>
                  ))}
                </select>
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
                onClick={handleAddVendor}
                disabled={!newVendor.name.trim() || newVendor.mobile.length !== 10 || isProcessing}
                className="flex-grow bg-primary-green hover:bg-green-800 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition-colors flex justify-center items-center shadow-md"
              >
                {isProcessing ? 'Adding...' : 'Add Vendor'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Vendors;
