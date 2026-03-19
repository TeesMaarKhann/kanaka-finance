import { 
  IncomeCategory, 
  InvestmentCategory, 
  ExpenseCategory, 
  NecessitySubCategory, 
  FunSubCategory 
} from './types';

export const COLORS = {
  Income: '#4A9B8F',
  Expense: '#D98282',
  Investment: '#7B8FC8',
  Background: '#F8F9FA',
  Card: 'rgba(255, 255, 255, 0.7)',
};

export const INCOME_CATEGORIES: IncomeCategory[] = [
  'Salary', 'Gifts', 'Freelance', 'Splitwise', 'Refunds'
];

export const INVESTMENT_CATEGORIES: InvestmentCategory[] = [
  'Stocks', 'Mutual Funds', 'Gold', 'Crypto', 'Fixed Deposit'
];

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Necessity', 'Fun and Games'
];

export const NECESSITY_SUB_CATEGORIES: NecessitySubCategory[] = [
  'Rent', 'Gas', 'Phone Bill', 'Electricity Bill', 'Travel and Logistics', 'Groceries', 'Medical'
];

export const FUN_SUB_CATEGORIES: FunSubCategory[] = [
  'Eating Out', 'Daaru (Alcohol)', 'Juice/Cafe', 'Shopping', 'Fun Activities', 'Movies/OTT', 'Gaming/Skins', 'Travel/Vacation', 'Hobbies', 'Impulse Buy'
];
