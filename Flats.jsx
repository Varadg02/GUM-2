import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import db from '../services/db';

const Flats = () => {
  const navigate = useNavigate();
  const { buildingId } = useParams();
  
  const [buildingName, setBuildingName] = useState('Loading...');
  const [flats, setFlats] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newFlatNumber, setNewFlatNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchFlatsData = useCallback(async () => {
    if (!buildingId) return;
    
    try {
      const parsedBuildingId = Number(buildingId);
      const building = await db.buildings.get(parsedBuildingId);
      setBuildingName(building ? building.name : 'Unknown Building');

      const buildingFlats = await db.flats.where('buildingId').equals(parsedBuildingId).toArray();
      
      buildingFlats.sort((a, b) => 
        a.flatNumber.localeCompare(b.flatNumber, undefined, { numeric: true, sensitivity: 'base' })
      );
      
      setFlats(buildingFlats);
    } catch (error) {
      console.error("Failed to fetch flats:", error);
      setBuildingName('Error loading');
    }
  }, [buildingId]);

  useEffect(() => {
    fetchFlatsData();
  }, [fetchFlatsData]);

  const handleAddFlat = async () => {
    const flatNum = newFlatNumber.trim();
    if (!flatNum || !buildingId) return;

    setIsProcessing(true);
    try {
      const parsedBuildingId = Number(buildingId);
      
      const existingFlat = await db.flats
        .where('buildingId')
        .equals(parsedBuildingId)
        .and(f => f.flatNumber.toLowerCase() === flatNum.toLowerCase())
        .first();

      if (existingFlat) {
        alert(`Flat ${flatNum} already exists in this building.`);
        setIsProcessing(false);
        return;
      }

      await db.flats.add({
        buildingId: parsedBuildingId,
        flatNumber: flatNum,
        createdAt: new Date().toISOString()
      });
      
      setNewFlatNumber('');
      setShowAddForm(false);
      await fetchFlatsData();
    } catch (error) {
      console.error('Error adding flat:', error);
      alert('Failed to add flat. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteFlat = async (id, flatNumber) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete Flat ${flatNumber}?`);
    if (confirmDelete) {
      try {
        await db.flats.delete(id);
        await fetchFlatsData();
      } catch (error) {
        console.error('Error deleting flat:', error);
        alert('Failed to delete flat.');
      }
    }
  };

  return (
    <Layout title={`Flats in ${buildingName}`} backUrl="/buildings">
      <div className="p-4 max-w-4xl mx-auto space-y-4">
        
        {/* Header Action */}
        <div className="flex justify-between items-center mb-2">
          <div className="space-y-0.5">
            <h2 className="text-lg font-bold text-gray-800">Flat Management</h2>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">{buildingName}</p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-primary-green hover:bg-green-800 text-white font-bold py-2.5 px-5 rounded-lg shadow-sm transition-colors text-sm"
          >
            ➕ Add Flat
          </button>
        </div>

        {/* Empty State */}
        {flats.length === 0 && !showAddForm && (
          <div className="text-center py-12 bg-white rounded-xl shadow border border-gray-100 mt-4">
            <span className="text-5xl block mb-4">🚪</span>
            <h2 className="text-xl font-bold text-gray-700">No Flats Found</h2>
            <p className="text-gray-500 text-sm mt-1 mb-6">Add flats to {buildingName} to collect active donation receipts.</p>
            <button 
              onClick={() => setShowAddForm(true)}
              className="bg-primary-green hover:bg-green-800 text-white py-2 px-6 rounded-lg font-bold transition-colors"
            >
              Add First Flat
            </button>
          </div>
        )}

        {/* Flats Grid */}
        {flats.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mt-2">
            {flats.map((flat) => (
              <div
                key={flat.id}
                className="bg-white rounded-xl shadow-sm p-4 flex justify-between items-center border border-gray-150 hover:border-primary-green hover:shadow-md transition-all"
              >
                <span className="font-bold text-gray-850 text-base font-mono">{flat.flatNumber}</span>
                <button
                  onClick={() => handleDeleteFlat(flat.id, flat.flatNumber)}
                  className="text-gray-300 hover:text-red-500 p-1.5 transition-colors rounded hover:bg-red-50"
                  aria-label={`Delete Flat ${flat.flatNumber}`}
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Flat Modal Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md animate-fade-in-up border border-gray-100">
            <div className="flex justify-between items-center mb-5 pb-2 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800 border-none">Add Flat to {buildingName}</h2>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold font-sans"
              >
                ×
              </button>
            </div>
            
            <div className="mb-6">
              <label className="block text-gray-700 text-sm font-bold mb-1.5">Flat Number / Unit ID</label>
              <input
                type="text"
                placeholder="e.g. 101, A-204, G-01"
                className="w-full p-3.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green outline-none"
                value={newFlatNumber}
                onChange={(e) => setNewFlatNumber(e.target.value)}
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleAddFlat()}
              />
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
                onClick={handleAddFlat}
                disabled={!newFlatNumber.trim() || isProcessing}
                className="flex-grow bg-primary-green hover:bg-green-800 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition-colors flex justify-center items-center shadow-md"
              >
                {isProcessing ? 'Adding...' : 'Add Flat'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Flats;