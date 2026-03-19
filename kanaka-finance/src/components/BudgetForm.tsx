import React, { useState } from 'react';
import { 
  ExpenseCategory, 
  NecessitySubCategory, 
  FunSubCategory,
  Budget 
} from '../types';
import { 
  EXPENSE_CATEGORIES, 
  NECESSITY_SUB_CATEGORIES, 
  FUN_SUB_CATEGORIES 
} from '../constants';
import { GlassCard } from './GlassCard';
import { Target, Save } from 'lucide-react';
import { cn } from '../lib/utils';

interface BudgetFormProps {
  onSave: (budget: Budget) => void;
  onSaveOB: (amount: number, month: string) => void;
}

export const BudgetForm: React.FC<BudgetFormProps> = ({ onSave, onSaveOB }) => {
  const [category, setCategory] = useState<ExpenseCategory>('Necessity');
  const [subCategory, setSubCategory] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [month, setMonth] = useState<string>(new Date().toISOString().slice(0, 7)); // YYYY-MM
  
  const [obAmount, setObAmount] = useState<string>('');

  const handleBudgetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !category || !subCategory) return;

    onSave({
      category,
      subCategory,
      allocated: parseFloat(amount),
      month
    });
    setAmount('');
  };

  const handleOBSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!obAmount) return;
    onSaveOB(parseFloat(obAmount), month);
    setObAmount('');
  };

  return (
    <div className="space-y-6 max-w-md mx-auto" id="budget-allocation-container">
      {/* Opening Balance Section */}
      <GlassCard>
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 bg-slate-100 rounded-lg">
            <Target size={18} className="text-slate-600" />
          </div>
          <h2 className="text-lg font-semibold text-slate-800">Monthly Opening Balance</h2>
        </div>
        <form onSubmit={handleOBSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Month</label>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">OB Amount (₹)</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={obAmount}
                onChange={(e) => setObAmount(e.target.value)}
                placeholder="Enter Opening Balance"
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
              />
              <button 
                type="submit"
                className="bg-slate-800 text-white p-2 rounded-lg hover:bg-slate-700 transition-all"
              >
                <Save size={18} />
              </button>
            </div>
          </div>
        </form>
      </GlassCard>

      {/* Budget Allocation Section */}
      <GlassCard>
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 bg-slate-100 rounded-lg">
            <Target size={18} className="text-slate-600" />
          </div>
          <h2 className="text-lg font-semibold text-slate-800">Allocate Budget</h2>
        </div>

        <form onSubmit={handleBudgetSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            >
              {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Sub-Category</label>
            <select
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
              required
            >
              <option value="" disabled>Select Sub-Category</option>
              {category === 'Necessity' && NECESSITY_SUB_CATEGORIES.map(s => <option key={s} value={s}>{s}</option>)}
              {category === 'Fun and Games' && FUN_SUB_CATEGORIES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Allocated Amount (₹)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-slate-800 text-white font-medium py-3 rounded-xl shadow-lg hover:bg-slate-700 transition-all active:scale-[0.98] mt-2"
          >
            Set Budget
          </button>
        </form>
      </GlassCard>
    </div>
  );
};
