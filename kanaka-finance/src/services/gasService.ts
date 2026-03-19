import { Transaction, Budget, OpeningBalance } from '../types';

const WEBAPP_URL = (import.meta as any).env.VITE_GAS_WEBAPP_URL;

export const gasService = {
  async fetchData() {
    if (!WEBAPP_URL || WEBAPP_URL.includes('...')) {
      console.warn('GAS WebApp URL not configured. Using local data.');
      return null;
    }
    try {
      const response = await fetch(WEBAPP_URL);
      if (!response.ok) throw new Error('Failed to fetch data from GAS');
      return await response.json();
    } catch (error) {
      console.error('Error fetching from GAS:', error);
      return null;
    }
  },

  async addTransaction(transaction: Omit<Transaction, 'id'>) {
    if (!WEBAPP_URL || WEBAPP_URL.includes('...')) return null;
    try {
      const response = await fetch(WEBAPP_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: JSON.stringify({ action: 'addTransaction', data: transaction }),
      });
      return response;
    } catch (error) {
      console.error('Error adding transaction to GAS:', error);
      return null;
    }
  },

  async updateBudget(budget: Budget) {
    if (!WEBAPP_URL || WEBAPP_URL.includes('...')) return null;
    try {
      const response = await fetch(WEBAPP_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: JSON.stringify({ action: 'updateBudget', data: budget }),
      });
      return response;
    } catch (error) {
      console.error('Error updating budget in GAS:', error);
      return null;
    }
  },

  async setOpeningBalance(ob: OpeningBalance) {
    if (!WEBAPP_URL || WEBAPP_URL.includes('...')) return null;
    try {
      const response = await fetch(WEBAPP_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: JSON.stringify({ action: 'setOB', data: ob }),
      });
      return response;
    } catch (error) {
      console.error('Error setting OB in GAS:', error);
      return null;
    }
  }
};