/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Transaction, Budget, OpeningBalance } from './types';
import { Dashboard } from './components/Dashboard';
import { TransactionForm } from './components/TransactionForm';
import { BudgetForm } from './components/BudgetForm';
import { GlassCard } from './components/GlassCard';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, Plus, History, Settings, Wallet, TrendingUp, TrendingDown, Target } from 'lucide-react';
import { cn, formatCurrency } from './lib/utils';
import { gasService } from './services/gasService';

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([
    { category: 'Necessity', subCategory: 'Rent', allocated: 25000, month: '2026-03' },
    { category: 'Necessity', subCategory: 'Groceries', allocated: 8000, month: '2026-03' },
    { category: 'Fun and Games', subCategory: 'Eating Out', allocated: 5000, month: '2026-03' },
    { category: 'Fun and Games', subCategory: 'Daaru (Alcohol)', allocated: 4000, month: '2026-03' },
  ]);
  const [openingBalance, setOpeningBalance] = useState<number>(50000);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'add' | 'history' | 'settings'>('dashboard');
  const [addMode, setAddMode] = useState<'transaction' | 'budget'>('transaction');

  // Load data from GAS or local storage on mount
  useEffect(() => {
    const initData = async () => {
      const gasData = await gasService.fetchData();
      if (gasData) {
        if (gasData.transactions) setTransactions(gasData.transactions);
        if (gasData.budgets) setBudgets(gasData.budgets);
        if (gasData.openingBalance) setOpeningBalance(gasData.openingBalance);
      } else {
        const savedTransactions = localStorage.getItem('kanaka_transactions');
        if (savedTransactions) setTransactions(JSON.parse(savedTransactions));
        
        const savedBudgets = localStorage.getItem('kanaka_budgets');
        if (savedBudgets) setBudgets(JSON.parse(savedBudgets));

        const savedOB = localStorage.getItem('kanaka_ob');
        if (savedOB) setOpeningBalance(parseFloat(savedOB));
      }
    };
    initData();
  }, []);

  // Sync to local storage as backup
  useEffect(() => {
    localStorage.setItem('kanaka_transactions', JSON.stringify(transactions));
    localStorage.setItem('kanaka_budgets', JSON.stringify(budgets));
    localStorage.setItem('kanaka_ob', openingBalance.toString());
  }, [transactions, budgets, openingBalance]);

  const handleAddTransaction = async (newTx: Omit<Transaction, 'id'>) => {
    const transaction: Transaction = {
      ...newTx,
      id: Math.random().toString(36).substring(2, 9),
    };
    setTransactions([transaction, ...transactions]);
    await gasService.addTransaction(newTx);
    setActiveTab('dashboard');
  };

  const handleSaveBudget = async (newBudget: Budget) => {
    const updatedBudgets = budgets.filter(b => 
      !(b.category === newBudget.category && b.subCategory === newBudget.subCategory && b.month === newBudget.month)
    );
    const finalBudgets = [...updatedBudgets, newBudget];
    setBudgets(finalBudgets);
    await gasService.updateBudget(newBudget);
    setActiveTab('dashboard');
  };

  const handleSaveOB = async (amount: number, month: string) => {
    setOpeningBalance(amount);
    await gasService.setOpeningBalance({ amount, month });
    setActiveTab('dashboard');
  };

  const deleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 font-sans selection:bg-slate-200">
      {/* Sidebar / Navigation */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
        <div className="bg-white/80 backdrop-blur-xl border border-white/20 rounded-full shadow-2xl px-4 py-2 flex items-center gap-2">
          <NavButton 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')}
            icon={<LayoutDashboard size={20} />}
            label="Dashboard"
          />
          <NavButton 
            active={activeTab === 'add'} 
            onClick={() => setActiveTab('add')}
            icon={<Plus size={20} />}
            label="Add"
          />
          <NavButton 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')}
            icon={<History size={20} />}
            label="History"
          />
        </div>
      </nav>

      {/* Header */}
      <header className="pt-8 pb-4 px-6 max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-lg">
            <Wallet size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Kanaka Finance</h1>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-widest">Premium Wealth Management</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:block text-right">
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Current Liquidity</p>
            <p className="text-lg font-bold text-slate-800">
              {formatCurrency(openingBalance + transactions.filter(t => t.type === 'Income').reduce((a, b) => a + b.amount, 0) - transactions.filter(t => t.type !== 'Income').reduce((a, b) => a + b.amount, 0))}
            </p>
          </div>
          <button 
            onClick={() => setActiveTab('settings')}
            className={cn(
              "p-2 border rounded-full transition-colors shadow-sm",
              activeTab === 'settings' ? "bg-slate-900 border-slate-900 text-white" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
            )}
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 pb-32 pt-4">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            >
              <Dashboard 
                transactions={transactions} 
                budgets={budgets} 
                openingBalance={openingBalance} 
              />
            </motion.div>
          )}

          {activeTab === 'add' && (
            <motion.div
              key="add"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
              className="py-8"
            >
              <div className="max-w-md mx-auto mb-8 flex p-1 bg-slate-100 rounded-xl">
                <button 
                  onClick={() => setAddMode('transaction')}
                  className={cn(
                    "flex-1 py-2 text-sm font-medium rounded-lg transition-all",
                    addMode === 'transaction' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  Transaction
                </button>
                <button 
                  onClick={() => setAddMode('budget')}
                  className={cn(
                    "flex-1 py-2 text-sm font-medium rounded-lg transition-all",
                    addMode === 'budget' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  Budget Allocation
                </button>
              </div>

              {addMode === 'transaction' ? (
                <TransactionForm onAdd={handleAddTransaction} />
              ) : (
                <BudgetForm onSave={handleSaveBudget} onSaveOB={handleSaveOB} />
              )}
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4 }}
            >
              <GlassCard className="max-w-4xl mx-auto">
                <h2 className="text-xl font-semibold mb-6">Transaction History</h2>
                <div className="space-y-3">
                  {transactions.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 italic">No transactions recorded yet.</div>
                  ) : (
                    transactions.map((t) => (
                      <div key={t.id} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-xl border border-slate-100 hover:border-slate-200 transition-all group">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center text-white shadow-sm",
                            t.type === 'Income' ? "bg-[#4A9B8F]" : t.type === 'Investment' ? "bg-[#7B8FC8]" : "bg-[#D98282]"
                          )}>
                            {t.type === 'Income' ? <TrendingUp size={18} /> : t.type === 'Investment' ? <PieIcon size={18} /> : <TrendingDown size={18} />}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800">{t.description || t.subCategory || t.category}</p>
                            <p className="text-xs text-slate-500">{t.date} • {t.category}{t.subCategory ? ` > ${t.subCategory}` : ''}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <p className={cn(
                            "font-bold text-lg",
                            t.type === 'Income' ? "text-[#4A9B8F]" : "text-slate-800"
                          )}>
                            {t.type === 'Income' ? '+' : '-'}{formatCurrency(t.amount)}
                          </p>
                          <button 
                            onClick={() => deleteTransaction(t.id)}
                            className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-red-500 transition-all"
                          >
                            <X size={18} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </GlassCard>
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="py-8"
            >
              <div className="max-w-md mx-auto">
                <h2 className="text-2xl font-bold mb-6 text-center">Settings & Configuration</h2>
                <BudgetForm onSave={handleSaveBudget} onSaveOB={handleSaveOB} />
                
                <GlassCard className="mt-6">
                  <h3 className="text-lg font-semibold mb-4">Data Sync</h3>
                  <p className="text-sm text-slate-500 mb-4">
                    Your data is currently synced with Google Sheets via Apps Script.
                  </p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Status</span>
                      <span className="text-emerald-500 font-medium">Connected</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Last Sync</span>
                      <span className="text-slate-800">Just now</span>
                    </div>
                  </div>
                </GlassCard>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300",
        active ? "bg-slate-900 text-white shadow-lg" : "text-slate-500 hover:bg-slate-100"
      )}
    >
      {icon}
      {active && <span className="text-sm font-medium">{label}</span>}
    </button>
  );
}

function PieIcon({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
      <path d="M22 12A10 10 0 0 0 12 2v10z" />
    </svg>
  );
}

function X({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}
