import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import db from '../services/db';

const Gallery = () => {
  const [photos, setPhotos] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  
  // Seed default gallery images if database is empty
  const defaultPhotos = [
    { id: 'def1', title: 'Lord Ganesha First Look', date: '2026-08-25', url: '/mandal_logo.jpg', isDefault: true },
    { id: 'def2', title: 'MGM Mandap Decoration', date: '2026-08-24', url: '/mandal_logo.jpg', isDefault: true },
    { id: 'def3', title: 'Daily Evening Aarti', date: '2026-08-26', url: '/mandal_logo.jpg', isDefault: true }
  ];

  const fetchPhotos = async () => {
    try {
      // In a more complex setup, you'd store photos in Dexie, but here we can load custom photos from localStorage
      // or check if there's a gallery table in Dexie. Since we didn't add a table, we can easily store photos in localStorage.
      const savedPhotos = localStorage.getItem('mgm_gallery');
      if (savedPhotos) {
        setPhotos([...defaultPhotos, ...JSON.parse(savedPhotos)]);
      } else {
        setPhotos(defaultPhotos);
      }
    } catch (error) {
      console.error('Error fetching gallery photos:', error);
    }
  };

  useEffect(() => {
    fetchPhotos();
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file only.');
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const base64Url = event.target.result;
        const newPhoto = {
          id: `custom_${Date.now()}`,
          title: file.name.split('.')[0] || 'Festival Memory',
          date: new Date().toISOString().split('T')[0],
          url: base64Url,
          isDefault: false
        };

        const existingPhotos = localStorage.getItem('mgm_gallery');
        const updatedCustom = existingPhotos ? JSON.parse(existingPhotos) : [];
        updatedCustom.push(newPhoto);

        localStorage.setItem('mgm_gallery', JSON.stringify(updatedCustom));
        setPhotos([...defaultPhotos, ...updatedCustom]);
      } catch (err) {
        console.error('Error reading upload:', err);
        alert('File upload failed. Ensure the image is not too large.');
      } finally {
        setIsUploading(false);
        e.target.value = ''; // Reset input
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeletePhoto = (id) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this photo from the gallery?');
    if (confirmDelete) {
      const existingPhotos = localStorage.getItem('mgm_gallery');
      if (existingPhotos) {
        const parsed = JSON.parse(existingPhotos);
        const filtered = parsed.filter(p => p.id !== id);
        localStorage.setItem('mgm_gallery', JSON.stringify(filtered));
        setPhotos([...defaultPhotos, ...filtered]);
      }
    }
  };

  return (
    <Layout title="Festival Gallery">
      <div className="p-4 max-w-5xl mx-auto">
        
        {/* Header Action Banner */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 mb-6 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
          <div>
            <h2 className="text-xl font-bold text-gray-800">📸 Ganeshotsav Memories</h2>
            <p className="text-sm text-gray-500 mt-1">Capture and store beautiful photos of Bappa, decoration setups, aarti, and festival activities.</p>
          </div>
          <div className="relative">
            <input
              type="file"
              accept="image/*"
              id="gallery-file-upload"
              onChange={handleFileUpload}
              className="hidden"
              disabled={isUploading}
            />
            <label
              htmlFor="gallery-file-upload"
              className={`bg-primary-green hover:bg-green-800 disabled:bg-gray-400 text-white font-bold py-2.5 px-5 rounded-lg shadow-md transition-colors cursor-pointer flex items-center space-x-2 text-sm ${
                isUploading ? 'opacity-50 pointer-events-none' : ''
              }`}
            >
              <span>{isUploading ? 'UPLOADING...' : '📤 UPLOAD PHOTO'}</span>
            </label>
          </div>
        </div>

        {/* Photo Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {photos.map((photo) => (
            <div 
              key={photo.id} 
              className="bg-white rounded-2xl overflow-hidden shadow-md border border-gray-100 hover:shadow-xl transition-all duration-300 flex flex-col group relative"
            >
              {/* Image Frame */}
              <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden flex items-center justify-center">
                <img 
                  src={photo.url} 
                  alt={photo.title}
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* Delete button overlay for custom images */}
                {!photo.isDefault && (
                  <button
                    onClick={() => handleDeletePhoto(photo.id)}
                    className="absolute top-3 right-3 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 shadow-md transition-colors focus:outline-none opacity-0 group-hover:opacity-100"
                    title="Delete image"
                  >
                    🗑️
                  </button>
                )}
              </div>
              
              {/* Details */}
              <div className="p-4 flex-grow flex flex-col justify-between">
                <h3 className="font-bold text-gray-800 line-clamp-1">{photo.title}</h3>
                <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-50">
                  <span className="text-xs text-gray-400 font-mono">📅 {photo.date}</span>
                  {photo.isDefault && (
                    <span className="text-[10px] bg-green-50 text-primary-green border border-green-200 font-semibold px-2 py-0.5 rounded">
                      Featured
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </Layout>
  );
};

export default Gallery;
