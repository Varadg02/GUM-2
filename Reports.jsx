import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from 'recharts';
import Layout from '../components/Layout';
import db from '../services/db';

const Reports = () => {
  const navigate = useNavigate();
  const [period, setPeriod] = useState('This Year');
  const [receipts, setReceipts] = useState([]);
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const allReceipts = await db.receipts.toArray();
        const allExpenses = await db.expenses.toArray();
        setReceipts(allReceipts);
        setExpenses(allExpenses);
      } catch (error) {
        console.error("Failed to load report data:", error);
      }
    };
    fetchAllData();
  }, []);

  // Compute filtered data based on period selection
  const { filteredReceipts, filteredExpenses } = useMemo(() => {
    const now = new Date();
    let startDate = new Date(2000, 0, 1); // fallback (All time)
    let endDate = new Date();

    if (period === 'This Year') {
      startDate = new Date(now.getFullYear(), 0, 1);
    } else if (period === 'Last Month') {
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
    } else if (period === 'Last 3 Months') {
      startDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
    }

    const filterByDate = (item) => {
      if (!item.date) return false;
      const itemDate = new Date(item.date);
      return itemDate >= startDate && itemDate <= endDate;
    };

    return {
      filteredReceipts: receipts.filter(filterByDate),
      filteredExpenses: expenses.filter(filterByDate)
    };
  }, [period, receipts, expenses]);

  // Calculate Summary Metrics
  const metrics = useMemo(() => {
    let totalCollection = 0;
    let upiCollection = 0;
    let cashCollection = 0;
    let totalExpenses = 0;

    filteredReceipts.forEach(r => {
      const amount = Number(r.amount) || 0;
      totalCollection += amount;
      if (r.paymentMode === 'UPI') upiCollection += amount;
      if (r.paymentMode === 'Cash') cashCollection += amount;
    });

    filteredExpenses.forEach(e => {
      totalExpenses += (Number(e.amount) || 0);
    });

    return { totalCollection, upiCollection, cashCollection, totalExpenses };
  }, [filteredReceipts, filteredExpenses]);

  // Data for summary cards
  const summaryData = [
    { name: 'Total Collection', value: metrics.totalCollection, border: 'border-green-600' },
    { name: 'Total Expenses', value: metrics.totalExpenses, border: 'border-red-500' },
    { name: 'Cash Collection', value: metrics.cashCollection, border: 'border-orange-500' },
    { name: 'UPI Collection', value: metrics.upiCollection, border: 'border-purple-600' }
  ];

  // Donut chart segments
  const collectionPieData = [
    { name: 'UPI', value: metrics.upiCollection },
    { name: 'Cash', value: metrics.cashCollection }
  ].filter(d => d.value > 0);

  // Group trends by month
  const trendData = useMemo(() => {
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const grouped = {};

    filteredReceipts.forEach(r => {
      const d = new Date(r.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`; 
      
      if (!grouped[key]) {
        grouped[key] = {
          name: monthNames[d.getMonth()],
          year: d.getFullYear(),
          sortValue: d.getFullYear() * 12 + d.getMonth(),
          upi: 0,
          cash: 0
        };
      }
      
      const amt = Number(r.amount) || 0;
      if (r.paymentMode === 'UPI') grouped[key].upi += amt;
      if (r.paymentMode === 'Cash') grouped[key].cash += amt;
    });

    return Object.values(grouped).sort((a, b) => a.sortValue - b.sortValue);
  }, [filteredReceipts]);

  // Colors matching theme: green for UPI, orange for Cash
  const COLORS = ['#0F5C3F', '#F97316'];

  const formatCurrency = (value) => `₹${value.toLocaleString('en-IN')}`;

  return (
    <Layout title="Financial Reports">
      <main className="p-4 max-w-4xl mx-auto space-y-6">
        
        {/* Period Selector */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <label className="text-gray-700 font-bold text-sm">Select Period:</label>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-green bg-white text-sm font-semibold text-gray-700"
          >
            <option value="This Year">This Year</option>
            <option value="Last Month">Last Month</option>
            <option value="Last 3 Months">Last 3 Months</option>
            <option value="All Time">All Time</option>
          </select>
        </div>

        {/* Summary Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {summaryData.map((item, index) => (
            <div key={index} className={`bg-white rounded-xl shadow-sm p-4 border-t-4 ${item.border} border border-gray-100`}>
              <h3 className="text-gray-400 text-[11px] sm:text-xs font-bold uppercase tracking-wider">{item.name}</h3>
              <p className="text-base sm:text-lg font-extrabold mt-1 text-gray-800 tracking-tight">{formatCurrency(item.value)}</p>
            </div>
          ))}
        </div>

        {/* Collection Overview Donut Chart */}
        <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <h2 className="text-md font-bold mb-4 border-b pb-2 text-gray-800">Collection Overview</h2>
          <div className="h-64 flex justify-center items-center">
            {collectionPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={collectionPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {collectionPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [formatCurrency(value), 'Amount']} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-400 text-sm font-semibold">No data available for this period.</p>
            )}
          </div>
        </div>

        {/* Collection Trend Chart */}
        <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <h2 className="text-md font-bold mb-4 border-b pb-2 text-gray-800">Collection Trend</h2>
          <div className="h-72 flex justify-center items-center">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" tick={{fill: '#6b7280', fontSize: 11}} />
                  <YAxis tickFormatter={(val) => `₹${val/1000}k`} tick={{fill: '#6b7280', fontSize: 11}} />
                  <Tooltip formatter={(value) => [formatCurrency(value), undefined]} />
                  <Legend wrapperStyle={{ paddingTop: '10px' }}/>
                  <Bar dataKey="upi" fill="#0F5C3F" name="UPI" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="cash" fill="#F97316" name="Cash" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-400 text-sm font-semibold">No data available for this period.</p>
            )}
          </div>
        </div>

      </main>
    </Layout>
  );
};

export default Reports;