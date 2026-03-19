import React, { useState, useEffect } from 'react';
import { 
  TransactionType, 
  IncomeCategory, 
  InvestmentCategory, 
  ExpenseCategory, 
  NecessitySubCategory, 
  FunSubCategory,
  Transaction 
} from '../types';
import { 
  INCOME_CATEGORIES, 
  INVESTMENT_CATEGORIES, 
  EXPENSE_CATEGORIES, 
  NECESSITY_SUB_CATEGORIES, 
  FUN_SUB_CATEGORIES,
  COLORS
} from '../constants';
import { GlassCard } from './GlassCard';
import { PlusCircle, X } from 'lucide-react';
import { cn } from '../lib/utils';

interface TransactionFormProps {
  onAdd: (transaction: Omit<Transaction, 'id'>) => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onAdd }) => {
  const [type, setType] = useState<TransactionType>('Expense');
  const [category, setCategory] = useState<string>('');
  const [subCategory, setSubCategory] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  
  const [errors, setErrors] = useState<{ amount?: boolean }>({});

  // Reset category/subCategory when type changes
  useEffect(() => {
    setCategory('');
    setSubCategory('');
  }, [type]);

  // Reset subCategory when category changes
  useEffect(() => {
    setSubCategory('');
  }, [category]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) <= 0) {
      setErrors({ amount: true });
      return;
    }

    onAdd({
      type,
      category,
      subCategory: subCategory || undefined,
      amount: parseFloat(amount),
      description,
      date
    });

    // Reset form
    setAmount('');
    setDescription('');
    setErrors({});
  };

  return (
    <GlassCard className="w-full max-w-md mx-auto" id="transaction-form-container">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-slate-800">Add Transaction</h2>
        <PlusCircle className="text-slate-400" size={20} />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type Selector */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Type</label>
          <div className="grid grid-cols-3 gap-2">
            {(['Income', 'Expense', 'Investment'] as TransactionType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={cn(
                  "py-2 px-3 rounded-lg text-sm font-medium transition-all",
                  type === t 
                    ? "bg-slate-800 text-white shadow-md" 
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Category Selector (Cascading) */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 transition-all"
            required
          >
            <option value="" disabled>Select Category</option>
            {type === 'Income' && INCOME_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            {type === 'Investment' && INVESTMENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            {type === 'Expense' && EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Sub-Category Selector (Cascading for Expense) */}
        {type === 'Expense' && category && (
          <div className="space-y-1 animate-in fade-in slide-in-from-top-2 duration-300">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Sub-Category</label>
            <select
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 transition-all"
              required
            >
              <option value="" disabled>Select Sub-Category</option>
              {category === 'Necessity' && NECESSITY_SUB_CATEGORIES.map(s => <option key={s} value={s}>{s}</option>)}
              {category === 'Fun and Games' && FUN_SUB_CATEGORIES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        )}

        {/* Amount */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Amount (₹)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              if (errors.amount) setErrors({});
            }}
            placeholder="0.00"
            className={cn(
              "w-full bg-slate-50 border rounded-lg py-2 px-3 text-sm focus:outline-none transition-all",
              errors.amount ? "border-red-400 ring-1 ring-red-400" : "border-slate-200 focus:ring-2 focus:ring-slate-400"
            )}
          />
          {errors.amount && <p className="text-[10px] text-red-500 mt-1">Please enter a valid positive amount.</p>}
        </div>

        {/* Date */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 transition-all"
          />
        </div>

        {/* Description */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What was this for?"
            className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 transition-all"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-slate-800 text-white font-medium py-3 rounded-xl shadow-lg hover:bg-slate-700 transition-all active:scale-[0.98] mt-4"
        >
          Save Transaction
        </button>
      </form>
    </GlassCard>
  );
};
