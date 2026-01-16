import type { AppState, User, Client, Service, Quote, EmailLog } from '../types';

const STORAGE_KEY = 'invoixer_data';

const defaultState: AppState = {
  user: null,
  clients: [],
  services: [],
  quotes: [],
  emailLogs: [],
  isAuthenticated: false,
};

export function loadState(): AppState {
  try {
    const serializedState = localStorage.getItem(STORAGE_KEY);
    if (serializedState === null) {
      return defaultState;
    }
    return JSON.parse(serializedState);
  } catch (err) {
    console.error('Error loading state from localStorage:', err);
    return defaultState;
  }
}

export function saveState(state: AppState): void {
  try {
    const serializedState = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, serializedState);
  } catch (err) {
    console.error('Error saving state to localStorage:', err);
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('Error clearing state from localStorage:', err);
  }
}

// Helper functions for partial updates
export function updateUser(user: User): void {
  const state = loadState();
  state.user = user;
  state.isAuthenticated = true;
  saveState(state);
}

export function updateClients(clients: Client[]): void {
  const state = loadState();
  state.clients = clients;
  saveState(state);
}

export function updateServices(services: Service[]): void {
  const state = loadState();
  state.services = services;
  saveState(state);
}

export function updateQuotes(quotes: Quote[]): void {
  const state = loadState();
  state.quotes = quotes;
  saveState(state);
}

export function updateEmailLogs(emailLogs: EmailLog[]): void {
  const state = loadState();
  state.emailLogs = emailLogs;
  saveState(state);
}

// Generate next quote number
export function getNextQuoteNumber(quotes: Quote[]): string {
  const year = new Date().getFullYear();
  const prefix = `Q${year}-`;

  const currentYearQuotes = quotes.filter(q => q.number.startsWith(prefix));
  const lastNumber = currentYearQuotes.reduce((max, q) => {
    const num = parseInt(q.number.replace(prefix, ''), 10);
    return num > max ? num : max;
  }, 0);

  return `${prefix}${String(lastNumber + 1).padStart(4, '0')}`;
}

// Export data for backup
export function exportData(): string {
  const state = loadState();
  return JSON.stringify(state, null, 2);
}

// Import data from backup
export function importData(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString) as AppState;
    // Validate basic structure
    if (!data.clients || !data.services || !data.quotes) {
      throw new Error('Invalid data structure');
    }
    saveState(data);
    return true;
  } catch (err) {
    console.error('Error importing data:', err);
    return false;
  }
}
