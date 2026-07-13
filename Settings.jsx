import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { QRCodeCanvas } from 'qrcode.react';
import db from '../services/db';

const Settings = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState({
    organizationName: 'Moraj Ganesh Utsav Mandal',
    upiId: 'moraj.mandal@oksbi',
    festivalYear: 2026
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await db.settings.toArray();
        if (data && data.length > 0) {
          setSettings(data[0]);
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage({ text: '', type: '' });

    try {
      const data = await db.settings.toArray();
      if (data && data.length > 0) {
        // Update existing setting
        await db.settings.update(data[0].id, {
          organizationName: settings.organizationName.trim(),
          upiId: settings.upiId.trim(),
          festivalYear: Number(settings.festivalYear)
        });
      } else {
        // Insert new settings
        await db.settings.add({
          organizationName: settings.organizationName.trim(),
          upiId: settings.upiId.trim(),
          festivalYear: Number(settings.festivalYear)
        });
      }

      setMessage({ text: 'Settings updated successfully!', type: 'success' });
      // Clear message after 3 seconds
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      setMessage({ text: 'Error saving settings. Please try again.', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const generalUPIString = `upi://pay?pa=${settings.upiId}&pn=${encodeURIComponent(settings.organizationName)}&cu=INR`;

  if (isLoading) {
    return (
      <Layout title="Settings">
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-green"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Settings">
      <div className="p-4 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Settings Form Card */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 h-fit">
          <h2 className="text-xl font-bold text-gray-800 border-b pb-3 mb-5 flex items-center">
            ⚙️ Configuration
          </h2>

          {message.text && (
            <div className={`p-3 rounded-lg mb-4 text-sm font-medium ${
              message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Mandal/Organization Name
              </label>
              <input
                type="text"
                name="organizationName"
                value={settings.organizationName}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-green transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                UPI ID (For Donations)
              </label>
              <input
                type="text"
                name="upiId"
                value={settings.upiId}
                onChange={handleChange}
                placeholder="e.g. name@upi"
                className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-green transition-all font-mono"
                required
              />
              <p className="text-[10px] text-gray-400 mt-1">This UPI ID is used to dynamically generate QR codes for donations.</p>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Festival Year
              </label>
              <input
                type="number"
                name="festivalYear"
                value={settings.festivalYear}
                onChange={handleChange}
                min="2020"
                max="2100"
                className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-green transition-all"
                required
              />
            </div>

            <div className="pt-4 flex space-x-3">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 px-4 rounded-lg transition-colors focus:outline-none"
              >
                BACK
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="flex-grow bg-primary-green hover:bg-green-800 text-white font-bold py-3 px-4 rounded-lg transition-colors focus:outline-none shadow-md disabled:bg-gray-400"
              >
                {isSaving ? 'SAVING...' : 'SAVE CHANGES'}
              </button>
            </div>
          </form>
        </div>

        {/* QR Code Presentation Card */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 flex flex-col items-center justify-between text-center">
          <div>
            <h2 className="text-xl font-bold text-gray-800 border-b pb-3 mb-5 w-full flex items-center justify-center">
              🔲 Mandal Donation QR Code
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              This QR code can be shown on screen or printed out to receive open donations from devotees. Scanners can enter any amount they wish to contribute.
            </p>

            <div className="flex justify-center mb-6">
              <div className="bg-white p-5 rounded-2xl shadow-md border-2 border-dashed border-green-200">
                <QRCodeCanvas 
                  value={generalUPIString} 
                  size={200}
                  level={"H"}
                />
              </div>
            </div>

            <div className="text-md font-semibold text-gray-700 select-all mb-1 font-mono">
              {settings.upiId}
            </div>
            <p className="text-[10px] text-gray-400">Tap/Click on UPI ID above to select it.</p>
          </div>

          <div className="w-full pt-6 border-t border-gray-100 flex space-x-3 mt-6">
            <button
              onClick={() => window.print()}
              className="flex-1 border border-primary-green text-primary-green hover:bg-green-50 font-bold py-3 px-4 rounded-lg transition-colors focus:outline-none"
            >
              🖨️ PRINT QR
            </button>
            <button
              onClick={() => {
                // Copy UPI to clipboard
                navigator.clipboard.writeText(settings.upiId);
                alert('UPI ID copied to clipboard!');
              }}
              className="flex-1 bg-primary-green hover:bg-green-800 text-white font-bold py-3 px-4 rounded-lg transition-colors focus:outline-none shadow-md"
            >
              📋 COPY UPI
            </button>
          </div>
        </div>

      </div>
    </Layout>
  );
};

export default Settings;