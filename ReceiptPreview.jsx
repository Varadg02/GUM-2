import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import Layout from '../components/Layout';
import db from '../services/db';

const ReceiptPreview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState(null);
  const [buildingName, setBuildingName] = useState('Loading...');
  const [loading, setLoading] = useState(true);
  const [isShowQRModalOpen, setIsShowQRModalOpen] = useState(false);

  useEffect(() => {
    const fetchReceiptAndBuilding = async () => {
      try {
        const numericId = Number(id);
        const data = await db.receipts.get(numericId);
        setReceipt(data);
        
        if (data && data.buildingId) {
          const building = await db.buildings.get(Number(data.buildingId));
          setBuildingName(building ? building.name : 'Unknown Building');
        }
      } catch (error) {
        console.error("Error fetching receipt preview data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReceiptAndBuilding();
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Moraj Ganesh Utsav Mandal Donation Receipt',
          text: `Verified Donation Receipt: ₹${receipt.amount} from ${receipt.donorName} for Ganeshotsav 2026.`,
          url: shareUrl
        });
      } catch (err) {
        console.error('Error sharing receipt:', err);
      }
    } else {
      navigator.clipboard.writeText(shareUrl);
      alert('Receipt link copied to clipboard!');
    }
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById('printable-receipt-card');
    if (!element) return;

    try {
      const dataUrl = await toPng(element, { quality: 0.98, pixelRatio: 2.5 });
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      // Calculate aspect ratio to fit the page nicely
      const imgProps = pdf.getImageProperties(dataUrl);
      const imgWidth = pdfWidth - 20; // 10mm margins on left/right
      const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

      pdf.addImage(dataUrl, 'PNG', 10, 15, imgWidth, imgHeight);
      pdf.save(`MGM_Receipt_${receipt.receiptNumber}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please use the Print option as a fallback.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-green"></div>
      </div>
    );
  }

  if (!receipt) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 space-y-4">
        <h2 className="text-2xl font-bold text-red-600">Receipt Not Found</h2>
        <button onClick={() => navigate('/dashboard')} className="bg-primary-green text-white font-bold py-2 px-6 rounded-lg">
          Return to Dashboard
        </button>
      </div>
    );
  }

  const dynamicPreviewUrl = `${window.location.origin}/#/receipt/preview/${id}`;

  return (
    <Layout title="Receipt Preview" backUrl="/receipts">
      <main className="p-4 max-w-lg mx-auto">
        
        {/* Printable Receipt Card Frame */}
        <div 
          id="printable-receipt-card"
          className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200 relative p-6 space-y-6"
        >
          {/* Faded Background Logo Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.06] select-none z-0">
            <img 
              src="/mandal_logo.jpg" 
              alt="Watermark" 
              className="w-[280px] h-[280px] object-contain rounded-full" 
            />
          </div>

          {/* Org Header */}
          <div className="text-center space-y-2 relative z-10 border-b border-gray-100 pb-4">
            <div className="flex justify-center">
              <img 
                src="/mandal_logo.jpg" 
                alt="Logo" 
                className="w-20 h-20 rounded-full object-cover shadow-sm border border-orange-100" 
              />
            </div>
            <h2 className="text-2xl font-extrabold text-orange-600 tracking-tight">मोराज गणेशोत्सव मंडळ</h2>
            <p className="text-sm font-bold text-gray-700 tracking-wide">गणेशोत्सव २०२६</p>
            <p className="text-xs font-semibold text-green-700">बाप्पा माझा पर्वणीचा राजा 🌿</p>
          </div>

          {/* Receipt Data Table */}
          <div className="relative z-10 space-y-3.5 text-sm text-gray-700">
            <div className="flex justify-between items-center border-b border-dashed border-gray-100 pb-2">
              <span className="font-medium text-gray-400">Receipt No.</span>
              <span className="font-bold text-gray-800 font-mono">{receipt.receiptNumber}</span>
            </div>
            <div className="flex justify-between items-center border-b border-dashed border-gray-100 pb-2">
              <span className="font-medium text-gray-400">Date</span>
              <span className="font-bold text-gray-800">
                {new Date(receipt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>
            <div className="flex justify-between items-center border-b border-dashed border-gray-100 pb-2">
              <span className="font-medium text-gray-400">Building / Flat</span>
              <span className="font-bold text-gray-800">{buildingName} - {receipt.flatNumber}</span>
            </div>
            <div className="flex justify-between items-center border-b border-dashed border-gray-100 pb-2">
              <span className="font-medium text-gray-400">Donor Name</span>
              <span className="font-bold text-gray-800 text-base">{receipt.donorName}</span>
            </div>
            <div className="flex justify-between items-center border-b border-dashed border-gray-100 pb-2">
              <span className="font-medium text-gray-400">Mobile Number</span>
              <span className="font-bold text-gray-850 font-mono">{receipt.mobileNumber}</span>
            </div>
            <div className="flex justify-between items-center border-b border-dashed border-gray-100 pb-2">
              <span className="font-medium text-gray-400">Donation Amount</span>
              <span className="font-extrabold text-lg text-primary-green">
                ₹{Number(receipt.amount).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between items-center border-b border-dashed border-gray-100 pb-2">
              <span className="font-medium text-gray-400">Payment Mode</span>
              <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                receipt.paymentMode === 'UPI' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'
              }`}>{receipt.paymentMode}</span>
            </div>
            <div className="flex justify-between items-center pb-1">
              <span className="font-medium text-gray-400">Collector</span>
              <span className="font-bold text-gray-850">{receipt.collectorName}</span>
            </div>
          </div>

          {/* Blessings Section */}
          <div className="text-center py-2 relative z-10 bg-gray-50/50 rounded-xl border border-gray-150 space-y-1">
            <p className="text-xs font-bold text-gray-700">🙏 आपल्या बहुमूल्य सहकार्याबद्दल मन:पूर्वक धन्यवाद 🙏</p>
            <p className="text-[11px] font-semibold text-green-700">🌿 बाप्पा माझा पर्वणीचा राजा 🌿</p>
            <p className="text-xs font-extrabold text-orange-600">|| गणपती बाप्पा मोरया ||</p>
          </div>

          {/* Verification QR Code Footer */}
          <div className="relative z-10 flex items-center justify-between border-t border-gray-100 pt-5 bg-white">
            <div className="space-y-0.5 max-w-[65%]">
              <h4 className="text-xs font-bold text-gray-800">Online Verification</h4>
              <p className="text-[10px] text-gray-400 leading-snug">
                Scan with any smartphone camera to check the digital live authenticity of this record.
              </p>
            </div>
            <div className="bg-white p-1.5 rounded-lg border border-gray-200 shadow-sm flex items-center justify-center">
              <QRCodeCanvas 
                value={dynamicPreviewUrl} 
                size={75}
                level={"M"}
              />
            </div>
          </div>
        </div>

        {/* Action Buttons Panel (Hidden in Prints) */}
        <div className="mt-6 flex flex-col space-y-2.5 print:hidden">
          <button
            onClick={() => setIsShowQRModalOpen(true)}
            className="w-full bg-gradient-to-r from-primary-green to-emerald-800 hover:from-emerald-800 hover:to-green-900 text-white font-extrabold py-3.5 px-4 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg active:scale-[0.99] focus:outline-none text-sm flex items-center justify-center space-x-2"
          >
            <span>📱 SHOW RECEIPT QR FOR DONOR</span>
          </button>
          
          <div className="flex space-x-3">
            <button
              onClick={handleDownloadPDF}
              className="flex-1 bg-primary-green hover:bg-green-800 text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-md focus:outline-none text-sm"
            >
              📥 PDF DOWNLOAD
            </button>
            <button
              onClick={handleShare}
              className="flex-1 bg-primary-green hover:bg-green-800 text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-md focus:outline-none text-sm"
            >
              🔗 SHARE RECEIPT
            </button>
          </div>
          <button
            onClick={handlePrint}
            className="w-full bg-orange hover:bg-orange-600 text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-md focus:outline-none text-sm"
          >
            🖨️ PRINT RECEIPT
          </button>
        </div>

      </main>

      {/* Donor scan receipt QR Code Modal */}
      {isShowQRModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm print:hidden">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm border border-gray-100 relative animate-fade-in-up">
            <button 
              onClick={() => setIsShowQRModalOpen(false)}
              className="absolute top-4 right-4 text-gray-455 hover:text-gray-700 font-bold text-xl h-8 w-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
            >
              ×
            </button>
            
            <div className="text-center pt-2">
              <div className="flex justify-center mb-3">
                <img src="/mandal_logo.jpg" alt="Logo" className="w-16 h-16 rounded-full object-cover border border-orange-100 shadow-sm" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">Scan to Get Receipt</h3>
              <p className="text-xs text-primary-green font-bold tracking-wider uppercase mt-0.5">Receipt #: {receipt.receiptNumber}</p>
              
              <div className="flex justify-center my-6">
                <div className="bg-white p-5 rounded-2xl shadow-md border border-gray-150">
                  <QRCodeCanvas 
                    value={dynamicPreviewUrl} 
                    size={220}
                    level={"H"}
                  />
                </div>
              </div>
              
              <div className="bg-green-50 rounded-xl p-3">
                <p className="text-xs text-gray-600 leading-normal font-semibold">
                  Donor can scan this QR code with their phone camera to instantly view, save, and verify their official digital receipt online.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Embedded print CSS */}
      <style>{`
        @media print {
          body {
            background-color: white !important;
            color: black !important;
          }
          #printable-receipt-card {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 auto !important;
            max-width: 100% !important;
            width: 100% !important;
          }
          .print\\:hidden, header, nav, button {
            display: none !important;
          }
        }
      `}</style>
    </Layout>
  );
};

export default ReceiptPreview;