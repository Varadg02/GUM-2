import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import db from '../services/db';

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const getTodayString = () => new Date().toISOString().split('T')[0];
  
  const [newExpense, setNewExpense] = useState({
    date: getTodayString(),
    category: '',
    amount: '',
    note: ''
  });

  const fetchExpenses = useCallback(async () => {
    try {
      const allExpenses = await db.expenses.toArray();
      allExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));
      setExpenses(allExpenses);
    } catch (error) {
      console.error("Failed to fetch expenses:", error);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleAddExpense = async () => {
    const { date, category, amount, note } = newExpense;

    if (!date || !category.trim() || !amount) {
      alert("Please fill in the Date, Category, and Amount fields.");
      return;
    }

    setIsProcessing(true);
    try {
      await db.expenses.add({
        date,
        category: category.trim(),
        amount: Number(amount),
        note: note.trim(),
        createdAt: new Date().toISOString()
      });
      
      setNewExpense({ date: getTodayString(), category: '', amount: '', note: '' });
      setShowAddForm(false);
      await fetchExpenses();
    } catch (error) {
      console.error('Error adding expense:', error);
      alert('Failed to add expense. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteExpense = async (id, category) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete this expense for ${category}?`);
    if (confirmDelete) {
      try {
        await db.expenses.delete(id);
        await fetchExpenses();
      } catch (error) {
        console.error('Error deleting expense:', error);
        alert('Failed to delete expense.');
      }
    }
  };

  const totalExpenses = expenses.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <Layout title="Expenses">
      <div className="p-4 max-w-3xl mx-auto space-y-5">
        
        {/* Summary Card */}
        <div className="bg-white rounded-2xl shadow-sm p-5 border-l-4 border-red-500 border border-gray-100 flex justify-between items-center">
          <div>
            <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider">Total Expenses</h3>
            <p className="text-3xl font-extrabold mt-1 text-gray-800 tracking-tight">{formatCurrency(totalExpenses)}</p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-primary-green hover:bg-green-800 text-white font-bold py-2.5 px-5 rounded-lg shadow-sm transition-colors text-sm focus:outline-none"
          >
            ➕ Add Expense
          </button>
        </div>

        {/* Empty State */}
        {expenses.length === 0 && !showAddForm && (
          <div className="text-center py-12 bg-white rounded-xl shadow border border-gray-100">
            <span className="text-5xl block mb-4">💸</span>
            <h2 className="text-xl font-bold text-gray-700">No Expenses Recorded</h2>
            <p className="text-gray-500 text-sm mt-1 mb-6">Log any mandal expenses like decoration setup, aarti prasad, sound system rentals, etc.</p>
            <button 
              onClick={() => setShowAddForm(true)}
              className="bg-primary-green hover:bg-green-800 text-white py-2 px-6 rounded-lg font-bold transition-colors"
            >
              Add First Expense
            </button>
          </div>
        )}

        {/* Expenses List */}
        <div className="space-y-4">
          {expenses.map(expense => (
            <div
              key={expense.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow flex flex-col space-y-3"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-0.5">
                  <h3 className="font-bold text-gray-800 text-base">{expense.category}</h3>
                  {expense.note && (
                    <p className="text-gray-500 text-xs leading-snug">{expense.note}</p>
                  )}
                </div>
                <button
                  onClick={() => handleDeleteExpense(expense.id, expense.category)}
                  className="text-gray-300 hover:text-red-500 p-2 transition-colors rounded-full hover:bg-red-50"
                  aria-label="Delete Expense"
                >
                  🗑️
                </button>
              </div>
              <div className="flex justify-between items-center pt-2.5 border-t border-gray-50">
                <p className="text-xs font-semibold text-gray-500 flex items-center">
                  <span className="mr-1.5 text-sm">📅</span> 
                  {new Date(expense.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
                <p className="font-extrabold text-red-600 text-lg">
                  -{formatCurrency(expense.amount)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Expense Modal Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md animate-fade-in-up border border-gray-100">
            <div className="flex justify-between items-center mb-5 pb-2 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">Add New Expense</h2>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold font-sans"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-1.5">Expense Date</label>
                <input
                  type="date"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green outline-none"
                  value={newExpense.date}
                  onChange={(e) => setNewExpense(prev => ({ ...prev, date: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-1.5">Category Name</label>
                <input
                  type="text"
                  placeholder="e.g. Stage Decoration, Pooja Prasad"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green outline-none"
                  value={newExpense.category}
                  onChange={(e) => setNewExpense(prev => ({ ...prev, category: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-1.5">Amount (₹)</label>
                <input
                  type="number"
                  placeholder="Enter expense amount"
                  min="1"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green outline-none font-bold text-gray-800"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense(prev => ({ ...prev, amount: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-1.5">Note Details (Optional)</label>
                <textarea
                  placeholder="e.g. stage builder advance payment, material bill numbers"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green outline-none resize-none h-20"
                  value={newExpense.note}
                  onChange={(e) => setNewExpense(prev => ({ ...prev, note: e.target.value }))}
                ></textarea>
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
                onClick={handleAddExpense}
                disabled={!newExpense.category.trim() || !newExpense.amount || !newExpense.date || isProcessing}
                className="flex-grow bg-primary-green hover:bg-green-800 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition-colors flex justify-center items-center shadow-md"
              >
                {isProcessing ? 'Adding...' : 'Add Expense'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Expenses;