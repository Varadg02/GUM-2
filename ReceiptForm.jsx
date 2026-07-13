import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react'; 
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';
import db from '../services/db';

const ReceiptForm = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const [buildings, setBuildings] = useState([]);
  const [flats, setFlats] = useState([]);
  const [donors, setDonors] = useState([]);
  const [collectors, setCollectors] = useState([]);
  const [settings, setSettings] = useState({
    organizationName: 'Moraj Ganesh Utsav Mandal',
    upiId: 'moraj.mandal@oksbi',
    festivalYear: 2026
  });
  
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  const [formData, setFormData] = useState({
    buildingId: '',
    flatNumber: '',
    donorName: '',
    mobileNumber: '',
    amount: '',
    paymentMode: 'Cash',
    collectorName: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const buildingData = await db.buildings.toArray();
        setBuildings(buildingData);

        const donorData = await db.donors.toArray();
        setDonors(donorData);

        const usersData = await db.users.toArray();
        setCollectors(usersData);

        const settingsData = await db.settings.toArray();
        if (settingsData.length > 0) {
          setSettings(settingsData[0]);
        }

        // Set default collector to logged-in user
        if (currentUser) {
          setFormData(prev => ({
            ...prev,
            collectorName: currentUser.displayName || currentUser.username
          }));
        }
      } catch (error) {
        console.error("Error fetching initial form data:", error);
      }
    };

    fetchData();
  }, [currentUser]);

  // Handle flat fetching based on selected building
  useEffect(() => {
    const fetchFlats = async () => {
      if (formData.buildingId) {
        try {
          const numericBuildingId = Number(formData.buildingId);
          let flatData = await db.flats.where('buildingId').equals(numericBuildingId).toArray();
          
          if (flatData.length === 0) {
            flatData = await db.flats.where('buildingId').equals(formData.buildingId).toArray();
          }

          flatData.sort((a, b) => a.flatNumber.localeCompare(b.flatNumber, undefined, { numeric: true, sensitivity: 'base' }));
          setFlats(flatData);
        } catch (error) {
          console.error("Error fetching flats:", error);
        }
      } else {
        setFlats([]);
      }
    };

    fetchFlats();
  }, [formData.buildingId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Suggestions trigger on donorName typing
    if (name === 'donorName') {
      setShowSuggestions(value.length > 0);
    }
  };

  const handleDonorSelect = (donor) => {
    setFormData(prev => ({
      ...prev,
      donorName: donor.name,
      mobileNumber: donor.mobile
    }));
    setShowSuggestions(false);
  };

  // Generate a sequential receipt number like MGM2026-000001
  const generateReceiptNumber = async (year) => {
    const allReceipts = await db.receipts.toArray();
    const yearPrefix = `MGM${year}-`;
    
    // Filter receipts matching prefix
    const yearReceipts = allReceipts.filter(r => r.receiptNumber && r.receiptNumber.startsWith(yearPrefix));
    
    let nextSeq = 1;
    if (yearReceipts.length > 0) {
      const seqs = yearReceipts.map(r => {
        const parts = r.receiptNumber.split('-');
        return parts.length > 1 ? parseInt(parts[1], 10) : 0;
      });
      nextSeq = Math.max(...seqs) + 1;
    }
    
    const padded = String(nextSeq).padStart(6, '0');
    return `${yearPrefix}${padded}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const year = settings.festivalYear || 2026;
      const nextReceiptNumber = await generateReceiptNumber(year);

      // 1. Construct the complete receipt object
      const receiptToSave = {
        ...formData,
        amount: Number(formData.amount),
        date: new Date().toISOString(),
        receiptNumber: nextReceiptNumber,
        status: 'Generated'
      };

      // 2. Save the receipt to Dexie database
      const receiptId = await db.receipts.add(receiptToSave);
      
      // 3. Auto-save donor details to donors list if not already present
      const donorExists = await db.donors
        .where('mobile')
        .equals(formData.mobileNumber.trim())
        .first();

      if (!donorExists) {
        await db.donors.add({
          name: formData.donorName.trim(),
          mobile: formData.mobileNumber.trim(),
          createdAt: new Date().toISOString()
        });
      }

      // 4. Navigate to receipt preview
      navigate(`/receipt/preview/${receiptId}`);
    } catch (error) {
      console.error('Failed to save receipt data:', error);
      alert('There was an error generating the receipt. Please try again.');
    }
  };

  const handleClear = () => {
    setFormData({
      buildingId: '',
      flatNumber: '',
      donorName: '',
      mobileNumber: '',
      amount: '',
      paymentMode: 'Cash',
      collectorName: currentUser?.displayName || currentUser?.username || '',
    });
    setShowSuggestions(false);
  };

  return (
    <Layout title="New Receipt" backUrl="/dashboard">
      <main className="p-4 max-w-lg mx-auto">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-md p-6 border border-gray-100 space-y-5">
          
          {/* Building Selection */}
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-1.5">
              Building Name *
            </label>
            <select
              name="buildingId"
              value={formData.buildingId}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-green bg-white"
              required
            >
              <option value="">Select Building</option>
              {buildings.map(building => (
                <option key={building.id} value={building.id}>
                  {building.name}
                </option>
              ))}
            </select>
          </div>

          {/* Flat Number */}
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-1.5">
              Flat Number *
            </label>
            <select
              name="flatNumber"
              value={formData.flatNumber}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-green bg-white disabled:opacity-50"
              required
              disabled={!formData.buildingId}
            >
              <option value="">Select Flat</option>
              {flats.map(flat => (
                <option key={flat.id} value={flat.flatNumber}>
                  {flat.flatNumber}
                </option>
              ))}
            </select>
          </div>

          {/* Donor Name */}
          <div className="relative">
            <label className="block text-gray-700 text-sm font-bold mb-1.5">
              Donor Name *
            </label>
            <input
              type="text"
              name="donorName"
              placeholder="Enter donor's full name"
              value={formData.donorName}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-green"
              required
              autoComplete="off"
            />

            {/* Donor suggestions overlay */}
            {showSuggestions && donors.length > 0 && (
              <div className="absolute left-0 right-0 mt-1 bg-white rounded-lg shadow-xl border border-gray-200 max-h-40 overflow-y-auto z-10">
                {donors
                  .filter(d => d.name.toLowerCase().includes(formData.donorName.toLowerCase()))
                  .map(donor => (
                    <button
                      key={donor.id}
                      type="button"
                      className="block w-full text-left px-4 py-2 hover:bg-green-50 text-sm text-gray-700 transition-colors border-b border-gray-50"
                      onClick={() => handleDonorSelect(donor)}
                    >
                      👤 {donor.name} ({donor.mobile})
                    </button>
                  ))}
              </div>
            )}
          </div>

          {/* Mobile Number */}
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-1.5">
              Mobile Number *
            </label>
            <input
              type="tel"
              name="mobileNumber"
              placeholder="e.g. 9876543210"
              value={formData.mobileNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, mobileNumber: e.target.value.replace(/\D/g, '') }))}
              maxLength="10"
              className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-green font-mono"
              required
            />
          </div>

          {/* Donation Amount */}
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-1.5">
              Donation Amount (₹) *
            </label>
            <input
              type="number"
              name="amount"
              placeholder="Enter amount"
              value={formData.amount}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-green font-bold text-gray-800"
              min="1"
              required
            />
          </div>

          {/* Payment Mode */}
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Payment Mode *
            </label>
            <div className="flex p-1 bg-gray-100 rounded-lg space-x-1">
              <button
                type="button"
                className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all focus:outline-none ${
                  formData.paymentMode === 'Cash'
                    ? 'bg-white text-primary-green shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => handleInputChange({ target: { name: 'paymentMode', value: 'Cash' } })}
              >
                💵 Cash
              </button>
              <button
                type="button"
                className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all focus:outline-none ${
                  formData.paymentMode === 'UPI'
                    ? 'bg-white text-primary-green shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => handleInputChange({ target: { name: 'paymentMode', value: 'UPI' } })}
              >
                📱 UPI
              </button>
            </div>
          </div>

          {/* Collector Name */}
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-1.5">
              Collector *
            </label>
            <select
              name="collectorName"
              value={formData.collectorName}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-green bg-white"
              required
            >
              <option value="">Select Collector</option>
              {collectors.map(c => (
                <option key={c.id} value={c.displayName}>
                  {c.displayName}
                </option>
              ))}
            </select>
          </div>

          {/* Buttons */}
          <div className="flex space-x-3 pt-3">
            <button
              type="button"
              onClick={handleClear}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3.5 px-4 rounded-lg transition-colors focus:outline-none"
            >
              CLEAR
            </button>
            <button
              type="submit"
              className="flex-grow bg-primary-green hover:bg-green-800 text-white font-bold py-3.5 px-4 rounded-lg transition-colors focus:outline-none shadow-md"
            >
              GENERATE RECEIPT
            </button>
          </div>
          
        </form>
      </main>
    </Layout>
  );
};

export default ReceiptForm;