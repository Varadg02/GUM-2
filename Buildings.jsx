import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import db from '../services/db';

const Buildings = () => {
  const navigate = useNavigate();
  const [buildings, setBuildings] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newBuildingName, setNewBuildingName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchBuildings = useCallback(async () => {
    try {
      const allBuildings = await db.buildings.toArray();
      const buildingsWithCounts = await Promise.all(
        allBuildings.map(async (building) => {
          try {
            const count = await db.flats.where('buildingId').equals(building.id).count();
            return { ...building, flatCount: count };
          } catch (e) {
            return { ...building, flatCount: 0 };
          }
        })
      );
      
      buildingsWithCounts.sort((a, b) => a.name.localeCompare(b.name));
      setBuildings(buildingsWithCounts);
    } catch (error) {
      console.error("Failed to fetch buildings:", error);
    }
  }, []);

  useEffect(() => {
    fetchBuildings();
  }, [fetchBuildings]);

  const handleAddBuilding = async () => {
    if (newBuildingName.trim()) {
      setIsProcessing(true);
      try {
        await db.buildings.add({
          name: newBuildingName.trim(),
          createdAt: new Date().toISOString()
        });
        
        setNewBuildingName('');
        setShowAddForm(false);
        await fetchBuildings();
      } catch (error) {
        console.error('Error adding building:', error);
        alert('Failed to add building. Please try again.');
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const handleDeleteBuilding = async (id, name) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete ${name}? This will remove the building record.`);
    if (confirmDelete) {
      try {
        await db.buildings.delete(id);
        await fetchBuildings();
      } catch (error) {
        console.error('Error deleting building:', error);
        alert('Failed to delete building.');
      }
    }
  };

  return (
    <Layout title="Buildings">
      <div className="p-4 max-w-3xl mx-auto space-y-4">
        
        {/* Header Actions */}
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-lg font-bold text-gray-800">Mandal Buildings</h2>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-primary-green hover:bg-green-800 text-white font-bold py-2.5 px-5 rounded-lg shadow-sm transition-colors text-sm"
          >
            ➕ Add Building
          </button>
        </div>

        {/* Empty State */}
        {buildings.length === 0 && !showAddForm && (
          <div className="text-center py-12 bg-white rounded-xl shadow border border-gray-100">
            <span className="text-5xl block mb-4">🏢</span>
            <h2 className="text-xl font-bold text-gray-700">No Buildings Found</h2>
            <p className="text-gray-500 text-sm mt-1 mb-6">Add buildings to establish flat structures and collect donations.</p>
            <button 
              onClick={() => setShowAddForm(true)}
              className="bg-primary-green hover:bg-green-800 text-white py-2 px-6 rounded-lg font-bold transition-colors"
            >
              Add First Building
            </button>
          </div>
        )}

        {/* Buildings Cards list */}
        <div className="space-y-4">
          {buildings.map(building => (
            <div
              key={building.id}
              className="bg-white rounded-xl shadow-sm p-5 border-l-4 border-primary-green border border-gray-100 flex justify-between items-start hover:shadow-md transition-shadow duration-300"
            >
              <div className="flex-1 space-y-3">
                <div>
                  <h3 className="font-bold text-lg text-gray-800 leading-tight">{building.name}</h3>
                  <p className="text-gray-500 text-xs mt-1.5 font-semibold">
                    <span className="inline-block bg-gray-100 rounded px-2.5 py-1">
                      📁 {building.flatCount} {building.flatCount === 1 ? 'flat' : 'flats'}
                    </span>
                  </p>
                </div>
                <button
                  onClick={() => navigate(`/flats/${building.id}`)}
                  className="bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 text-sm font-bold py-2 px-5 rounded-lg transition-colors focus:outline-none"
                >
                  Manage Flats
                </button>
              </div>
              <button
                onClick={() => handleDeleteBuilding(building.id, building.name)}
                className="text-gray-300 hover:text-red-500 p-2 transition-colors rounded-full hover:bg-red-50"
                aria-label="Delete building"
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Add Building Modal Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md animate-fade-in-up border border-gray-100">
            <div className="flex justify-between items-center mb-5 pb-2 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">Add New Building</h2>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
              >
                ×
              </button>
            </div>
            
            <input
              type="text"
              placeholder="e.g. A Wing, Moraj Residency"
              className="w-full p-3.5 border border-gray-300 rounded-lg mb-6 focus:ring-2 focus:ring-primary-green outline-none"
              value={newBuildingName}
              onChange={(e) => setNewBuildingName(e.target.value)}
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleAddBuilding()}
            />
            
            <div className="flex space-x-3">
              <button
                onClick={() => setShowAddForm(false)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 px-4 rounded-lg transition-colors"
                disabled={isProcessing}
              >
                Cancel
              </button>
              <button
                onClick={handleAddBuilding}
                disabled={!newBuildingName.trim() || isProcessing}
                className="flex-grow bg-primary-green hover:bg-green-800 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition-colors flex justify-center items-center shadow-md"
              >
                {isProcessing ? 'Adding...' : 'Add Building'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Buildings;