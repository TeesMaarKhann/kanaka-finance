import React from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend 
} from 'recharts';
import { Transaction, Budget, OpeningBalance } from '../types';
import { COLORS } from '../constants';
import { GlassCard } from './GlassCard';
import { formatCurrency } from '../lib/utils';
import { TrendingUp, TrendingDown, Wallet, PieChart as PieIcon } from 'lucide-react';

interface DashboardProps {
  transactions: Transaction[];
  budgets: Budget[];
  openingBalance: number;
}

export const Dashboard: React.FC<DashboardProps> = ({ transactions, budgets, openingBalance }) => {
  const totalIncome = transactions
    .filter(t => t.type === 'Income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'Expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalInvestment = transactions
    .filter(t => t.type === 'Investment')
    .reduce((acc, t) => acc + t.amount, 0);

  const netBalance = (openingBalance + totalIncome) - (totalExpense + totalInvestment);

  // Data for Donut Chart (Expenses by Category)
  const expenseByCategory = transactions
    .filter(t => t.type === 'Expense')
    .reduce((acc: any, t) => {
      const key = t.category;
      if (!acc[key]) acc[key] = 0;
      acc[key] += t.amount;
      return acc;
    }, {});

  const pieData = Object.keys(expenseByCategory).map(key => ({
    name: key,
    value: expenseByCategory[key]
  }));

  // Data for Budget vs Actual
  const budgetVsActualData = budgets.map(b => {
    const actual = transactions
      .filter(t => t.type === 'Expense' && t.category === b.category && (!b.subCategory || t.subCategory === b.subCategory))
      .reduce((acc, t) => acc + t.amount, 0);
    
    return {
      name: b.subCategory || b.category,
      Allocated: b.allocated,
      Actual: actual
    };
  });

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const total = pieData.reduce((acc, d) => acc + d.value, 0);
      const value = payload[0].value;
      const percentage = ((value / total) * 100).toFixed(1);
      return (
        <div className="bg-white/90 backdrop-blur-sm p-3 border border-slate-100 rounded-lg shadow-xl">
          <p className="text-sm font-semibold text-slate-800">{payload[0].name}</p>
          <p className="text-sm font-medium text-slate-600">{formatCurrency(value)} ({percentage}%)</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6" id="dashboard-container">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="flex flex-col justify-between border-l-4 border-l-[#4A9B8F]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Income</span>
            <TrendingUp size={18} className="text-[#4A9B8F]" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatCurrency(totalIncome)}</div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between border-l-4 border-l-[#D98282]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Expense</span>
            <TrendingDown size={18} className="text-[#D98282]" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatCurrency(totalExpense)}</div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between border-l-4 border-l-[#7B8FC8]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Investment</span>
            <PieIcon size={18} className="text-[#7B8FC8]" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatCurrency(totalInvestment)}</div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between border-l-4 border-l-slate-800 bg-slate-900/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Net Balance</span>
            <Wallet size={18} className="text-slate-800" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{formatCurrency(netBalance)}</div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Distribution */}
        <GlassCard className="h-[400px] flex flex-col">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Expense Distribution</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#D98282' : '#F2A6A6'} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Budget vs Actual */}
        <GlassCard className="h-[400px] flex flex-col">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Budget vs Actual</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={budgetVsActualData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(val) => `₹${val/1000}k`} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend />
                <Bar dataKey="Allocated" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Actual" fill="#D98282" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
