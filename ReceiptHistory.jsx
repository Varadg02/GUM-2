import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import db from '../services/db';

const ReceiptHistory = () => {
  const navigate = useNavigate();
  
  const [receipts, setReceipts] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filterOptions, setFilterOptions] = useState({
    paymentMode: 'All',
    building: '',
    fromDate: '',
    toDate: '',
    collector: '',
    minAmount: '',
    maxAmount: ''
  });

  useEffect(() => {
    const fetchReceiptsAndBuildings = async () => {
      try {
        const allReceipts = await db.receipts.toArray();
        const allBuildings = await db.buildings.toArray();
        
        setBuildings(allBuildings);

        // Building map for lookup
        const buildingMap = {};
        allBuildings.forEach(b => {
          buildingMap[b.id] = b.name;
        });

        // Enrich receipts
        const enrichedReceipts = allReceipts.map(receipt => ({
          ...receipt,
          buildingName: buildingMap[Number(receipt.buildingId)] || 'Unknown Building'
        }));

        // Sort descending (newest first)
        enrichedReceipts.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        setReceipts(enrichedReceipts);
      } catch (error) {
        console.error("Error fetching receipt history:", error);
      }
    };

    fetchReceiptsAndBuildings();
  }, []);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilterOptions(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const applyFilters = () => {
    setShowFilters(false);
  };

  const resetFilters = () => {
    setFilterOptions({
      paymentMode: 'All',
      building: '',
      fromDate: '',
      toDate: '',
      collector: '',
      minAmount: '',
      maxAmount: ''
    });
  };

  const filteredReceipts = receipts.filter(receipt => {
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const matchesReceiptNo = receipt.receiptNumber?.toLowerCase().includes(searchLower);
      const matchesDonorName = receipt.donorName?.toLowerCase().includes(searchLower);
      
      if (!matchesReceiptNo && !matchesDonorName) return false;
    }

    if (filterOptions.paymentMode !== 'All' && receipt.paymentMode !== filterOptions.paymentMode) {
      return false;
    }

    if (filterOptions.building && String(receipt.buildingId) !== String(filterOptions.building)) {
      return false;
    }

    if (filterOptions.collector && receipt.collectorName !== filterOptions.collector) {
      return false;
    }

    const amount = Number(receipt.amount) || 0;
    if (filterOptions.minAmount && amount < Number(filterOptions.minAmount)) return false;
    if (filterOptions.maxAmount && amount > Number(filterOptions.maxAmount)) return false;

    if (filterOptions.fromDate || filterOptions.toDate) {
      const receiptDate = new Date(receipt.date);
      receiptDate.setHours(0, 0, 0, 0);
      
      if (filterOptions.fromDate) {
        const from = new Date(filterOptions.fromDate);
        from.setHours(0, 0, 0, 0);
        if (receiptDate < from) return false;
      }
      
      if (filterOptions.toDate) {
        const to = new Date(filterOptions.toDate);
        to.setHours(0, 0, 0, 0);
        if (receiptDate > to) return false;
      }
    }

    return true;
  });

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const hasActiveFilters = Object.values(filterOptions).some(val => val !== '' && val !== 'All');

  return (
    <Layout title="Receipt History">
      <main className="p-4 max-w-3xl mx-auto space-y-4">
        
        {/* Sticky Search and Filter Controls */}
        <div className="flex space-x-3 items-center">
          <div className="relative flex-grow">
            <input
              type="text"
              placeholder="Search by receipt no, donor name..."
              className="w-full p-3 pl-10 border border-gray-300 rounded-xl shadow-sm outline-none focus:ring-2 focus:ring-primary-green"
              value={searchTerm}
              onChange={handleSearch}
            />
            <span className="absolute left-3.5 top-3.5 text-gray-400">🔍</span>
          </div>
          <button 
            onClick={() => setShowFilters(true)} 
            className={`p-3 rounded-xl border relative shadow-sm transition-colors duration-250 ${
              hasActiveFilters 
                ? 'bg-green-50 border-primary-green text-primary-green font-bold' 
                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
            }`}
            aria-label="Filter"
          >
            <span>⚙️ Filter</span>
            {hasActiveFilters && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 rounded-full w-3.5 h-3.5 border-2 border-white"></span>
            )}
          </button>
        </div>

        {/* Empty State */}
        {filteredReceipts.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl shadow border border-gray-150 mt-4">
            <span className="text-5xl block mb-4">📄</span>
            <h2 className="text-lg font-bold text-gray-700">No Receipts Found</h2>
            <p className="text-gray-500 text-sm mt-1 leading-relaxed">Adjust your search keyword or change filters in settings.</p>
            {hasActiveFilters && (
              <button 
                onClick={resetFilters}
                className="mt-4 text-primary-green font-bold hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* Receipt Cards List */}
        <div className="space-y-3">
          {filteredReceipts.map(receipt => (
            <div
              key={receipt.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 cursor-pointer hover:shadow-md hover:border-green-200 transition-all flex flex-col space-y-2.5"
              onClick={() => navigate(`/receipt/preview/${receipt.id}`)}
            >
              <div className="flex justify-between items-start">
                <div className="space-y-0.5">
                  <h3 className="font-extrabold text-gray-800 tracking-tight font-mono">{receipt.receiptNumber}</h3>
                  <p className="text-gray-600 font-bold text-sm">{receipt.donorName}</p>
                </div>
                <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase ${
                  receipt.paymentMode === 'UPI' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'
                }`}>
                  {receipt.paymentMode}
                </span>
              </div>
              <div className="flex justify-between items-end pt-2 border-t border-gray-50">
                <div className="space-y-0.5 text-xs text-gray-500 font-medium">
                  <p>🏢 {receipt.buildingName} - {receipt.flatNumber}</p>
                  <p>📅 {new Date(receipt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                <p className="font-extrabold text-primary-green text-lg">{formatCurrency(receipt.amount)}</p>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Filter Drawer Panel */}
      {showFilters && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity">
          <div className="absolute right-0 top-0 bottom-0 w-80 max-w-full bg-white p-6 overflow-y-auto shadow-2xl flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-6 pb-2 border-b">
                <h2 className="text-xl font-bold text-gray-800">Advanced Filters</h2>
                <button onClick={() => setShowFilters(false)} className="text-gray-400 hover:text-gray-600 text-2xl font-bold">×</button>
              </div>

              <div className="space-y-4">
                {/* Payment Mode */}
                <div>
                  <label className="block text-gray-700 text-xs font-bold mb-1.5 uppercase">Payment Mode</label>
                  <select
                    name="paymentMode"
                    value={filterOptions.paymentMode}
                    onChange={handleFilterChange}
                    className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-green bg-white"
                  >
                    <option value="All">All</option>
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>

                {/* Building */}
                <div>
                  <label className="block text-gray-700 text-xs font-bold mb-1.5 uppercase">Building</label>
                  <select
                    name="building"
                    value={filterOptions.building}
                    onChange={handleFilterChange}
                    className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-green bg-white"
                  >
                    <option value="">All Buildings</option>
                    {buildings.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                {/* Date Ranges */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-700 text-[10px] font-bold mb-1 uppercase">From Date</label>
                    <input
                      type="date"
                      name="fromDate"
                      value={filterOptions.fromDate}
                      onChange={handleFilterChange}
                      className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-green text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-[10px] font-bold mb-1 uppercase">To Date</label>
                    <input
                      type="date"
                      name="toDate"
                      value={filterOptions.toDate}
                      onChange={handleFilterChange}
                      className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-green text-xs"
                    />
                  </div>
                </div>

                {/* Amount Bounds */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-700 text-[10px] font-bold mb-1 uppercase">Min (₹)</label>
                    <input
                      type="number"
                      name="minAmount"
                      placeholder="0"
                      value={filterOptions.minAmount}
                      onChange={handleFilterChange}
                      className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-green text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-[10px] font-bold mb-1 uppercase">Max (₹)</label>
                    <input
                      type="number"
                      name="maxAmount"
                      placeholder="999k"
                      value={filterOptions.maxAmount}
                      onChange={handleFilterChange}
                      className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-green text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex space-x-3 pt-6 border-t border-gray-150">
              <button
                onClick={resetFilters}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-lg transition-colors"
              >
                Reset
              </button>
              <button
                onClick={applyFilters}
                className="flex-grow bg-primary-green hover:bg-green-800 text-white font-bold py-3 rounded-lg transition-colors shadow-md"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default ReceiptHistory;