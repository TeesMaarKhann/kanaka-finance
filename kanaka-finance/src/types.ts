export type TransactionType = 'Income' | 'Expense' | 'Investment';

export type IncomeCategory = 'Salary' | 'Gifts' | 'Freelance' | 'Splitwise' | 'Refunds';

export type InvestmentCategory = 'Stocks' | 'Mutual Funds' | 'Gold' | 'Crypto' | 'Fixed Deposit';

export type ExpenseCategory = 'Necessity' | 'Fun and Games';

export type NecessitySubCategory = 
  | 'Rent' 
  | 'Gas' 
  | 'Phone Bill' 
  | 'Electricity Bill' 
  | 'Travel and Logistics' 
  | 'Groceries' 
  | 'Medical';

export type FunSubCategory = 
  | 'Eating Out' 
  | 'Daaru (Alcohol)' 
  | 'Juice/Cafe' 
  | 'Shopping' 
  | 'Fun Activities' 
  | 'Movies/OTT' 
  | 'Gaming/Skins' 
  | 'Travel/Vacation' 
  | 'Hobbies' 
  | 'Impulse Buy';

export type Transaction = {
  id: string;
  date: string;
  type: TransactionType;
  category: string;
  subCategory?: string;
  amount: number;
  description: string;
};

export type Budget = {
  category: string;
  subCategory?: string;
  allocated: number;
  month: string; // YYYY-MM
};

export type OpeningBalance = {
  amount: number;
  month: string; // YYYY-MM
};
