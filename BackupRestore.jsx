import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import db from '../services/db';

const BackupRestore = () => {
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Export DB to JSON file
  const handleExport = async () => {
    setIsProcessing(true);
    setMessage({ text: '', type: '' });

    try {
      const backupData = {};
      const tables = ['users', 'buildings', 'flats', 'donors', 'receipts', 'expenses', 'settings', 'vendors'];

      // Fetch all items from all tables
      for (const table of tables) {
        if (db[table]) {
          backupData[table] = await db[table].toArray();
        }
      }

      // Convert to JSON String
      const jsonString = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      // Create download link and click it
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      link.href = url;
      link.download = `MGM_Backup_${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setMessage({ text: 'Database exported successfully!', type: 'success' });
    } catch (error) {
      console.error('Database export failed:', error);
      setMessage({ text: 'Failed to export database. Please try again.', type: 'error' });
    } finally {
      setIsProcessing(false);
    }
  };

  // Import JSON File into DB
  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const confirmImport = window.confirm(
      'WARNING: Importing a backup will overwrite all current data in your local database. Are you sure you want to continue?'
    );
    if (!confirmImport) {
      // Reset input value so same file can be selected again
      e.target.value = '';
      return;
    }

    setIsProcessing(true);
    setMessage({ text: '', type: '' });

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const importedData = JSON.parse(event.target.result);
        const tables = ['users', 'buildings', 'flats', 'donors', 'receipts', 'expenses', 'settings', 'vendors'];

        // Perform schema validation check
        const hasValidTables = Object.keys(importedData).some((key) => tables.includes(key));
        if (!hasValidTables) {
          throw new Error('Invalid backup file structure.');
        }

        // Clear existing tables and insert new data
        await db.transaction('rw', tables.map(t => db[t]), async () => {
          for (const table of tables) {
            if (db[table] && importedData[table]) {
              await db[table].clear();
              for (const record of importedData[table]) {
                // Delete primary keys if auto-increment is used and we want fresh IDs, 
                // but since it's a backup restore, it's better to preserve IDs to keep associations intact.
                await db[table].add(record);
              }
            }
          }
        });

        setMessage({ text: 'Database restored successfully! Reloading page...', type: 'success' });
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } catch (error) {
        console.error('Database restore failed:', error);
        setMessage({
          text: `Failed to restore database: ${error.message || 'Invalid JSON backup format'}`,
          type: 'error'
        });
      } finally {
        setIsProcessing(false);
        e.target.value = ''; // Reset file input
      }
    };
    reader.readAsText(file);
  };

  return (
    <Layout title="Backup & Restore">
      <div className="p-4 max-w-2xl mx-auto space-y-6">
        
        {/* Banner */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 border-b pb-3 mb-5 flex items-center">
            💾 Database Maintenance
          </h2>

          {message.text && (
            <div className={`p-4 rounded-lg mb-6 text-sm font-medium ${
              message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {message.text}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Export Card */}
            <div className="border border-gray-200 rounded-xl p-5 bg-gray-50 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-gray-800 text-lg flex items-center">
                  📤 Export Backup
                </h3>
                <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                  Download a full snapshot of your Mandal database (Buildings, Flats, Donors, Receipts, Expenses, and Settings) as a secure JSON file to your local device.
                </p>
              </div>

              <button
                onClick={handleExport}
                disabled={isProcessing}
                className="mt-6 w-full bg-primary-green hover:bg-green-800 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition-colors focus:outline-none shadow-sm flex items-center justify-center space-x-2"
              >
                <span>{isProcessing ? 'PROCESSING...' : 'EXPORT BACKUP'}</span>
              </button>
            </div>

            {/* Import Card */}
            <div className="border border-gray-200 rounded-xl p-5 bg-gray-50 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-red-700 text-lg flex items-center">
                  📥 Restore Database
                </h3>
                <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                  Upload a previously exported `.json` file to restore the Mandal database.
                </p>
                <div className="bg-red-50 text-[11px] text-red-800 border border-red-100 p-2.5 rounded-lg mt-3 leading-snug">
                  <strong>WARNING:</strong> This action replaces all current database contents with the backup file data.
                </div>
              </div>

              <div className="mt-6 w-full relative">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  disabled={isProcessing}
                  id="import-upload"
                  className="hidden"
                />
                <label
                  htmlFor="import-upload"
                  className={`w-full text-center border-2 border-dashed border-red-300 hover:bg-red-50 text-red-800 font-bold py-2.5 px-4 rounded-lg transition-colors focus:outline-none cursor-pointer flex items-center justify-center space-x-2 ${
                    isProcessing ? 'opacity-50 pointer-events-none' : ''
                  }`}
                >
                  <span>RESTORE BACKUP</span>
                </label>
              </div>
            </div>

          </div>

          <div className="mt-8 pt-4 border-t border-gray-100 flex justify-end">
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-2 px-6 rounded-lg transition-colors focus:outline-none text-sm"
            >
              RETURN TO DASHBOARD
            </button>
          </div>

        </div>

      </div>
    </Layout>
  );
};

export default BackupRestore;