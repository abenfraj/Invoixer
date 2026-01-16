import { createContext, useContext, useReducer, useEffect } from 'react';
import type { ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type {
  AppState,
  User,
  Client,
  Service,
  Quote,
  ClientFormData,
  ServiceFormData,
  QuoteStatus,
  QuoteLine,
} from '../types';
import { loadState, saveState, getNextQuoteNumber } from '../utils/storage';
import { getDefaultValidityDate } from '../utils/calculations';

// Actions
type Action =
  | { type: 'INIT_STATE'; payload: AppState }
  | { type: 'SET_USER'; payload: User }
  | { type: 'UPDATE_USER'; payload: Partial<User> }
  | { type: 'LOGOUT' }
  | { type: 'ADD_CLIENT'; payload: Client }
  | { type: 'UPDATE_CLIENT'; payload: { id: string; data: Partial<Client> } }
  | { type: 'DELETE_CLIENT'; payload: string }
  | { type: 'ADD_SERVICE'; payload: Service }
  | { type: 'UPDATE_SERVICE'; payload: { id: string; data: Partial<Service> } }
  | { type: 'DELETE_SERVICE'; payload: string }
  | { type: 'ADD_QUOTE'; payload: Quote }
  | { type: 'UPDATE_QUOTE'; payload: { id: string; data: Partial<Quote> } }
  | { type: 'DELETE_QUOTE'; payload: string }
  | { type: 'UPDATE_QUOTE_STATUS'; payload: { id: string; status: QuoteStatus } }
  | { type: 'DUPLICATE_QUOTE'; payload: string };

// Reducer
function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'INIT_STATE':
      return action.payload;

    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
      };

    case 'UPDATE_USER':
      if (!state.user) return state;
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };

    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
      };

    case 'ADD_CLIENT':
      return {
        ...state,
        clients: [...state.clients, action.payload],
      };

    case 'UPDATE_CLIENT':
      return {
        ...state,
        clients: state.clients.map((client) =>
          client.id === action.payload.id
            ? { ...client, ...action.payload.data }
            : client
        ),
      };

    case 'DELETE_CLIENT':
      return {
        ...state,
        clients: state.clients.filter((client) => client.id !== action.payload),
      };

    case 'ADD_SERVICE':
      return {
        ...state,
        services: [...state.services, action.payload],
      };

    case 'UPDATE_SERVICE':
      return {
        ...state,
        services: state.services.map((service) =>
          service.id === action.payload.id
            ? { ...service, ...action.payload.data }
            : service
        ),
      };

    case 'DELETE_SERVICE':
      return {
        ...state,
        services: state.services.filter((service) => service.id !== action.payload),
      };

    case 'ADD_QUOTE':
      return {
        ...state,
        quotes: [...state.quotes, action.payload],
      };

    case 'UPDATE_QUOTE':
      return {
        ...state,
        quotes: state.quotes.map((quote) =>
          quote.id === action.payload.id
            ? { ...quote, ...action.payload.data, updatedAt: new Date().toISOString() }
            : quote
        ),
      };

    case 'DELETE_QUOTE':
      return {
        ...state,
        quotes: state.quotes.filter((quote) => quote.id !== action.payload),
      };

    case 'UPDATE_QUOTE_STATUS':
      return {
        ...state,
        quotes: state.quotes.map((quote) =>
          quote.id === action.payload.id
            ? { ...quote, status: action.payload.status, updatedAt: new Date().toISOString() }
            : quote
        ),
      };

    case 'DUPLICATE_QUOTE': {
      const originalQuote = state.quotes.find((q) => q.id === action.payload);
      if (!originalQuote) return state;

      const newQuote: Quote = {
        ...originalQuote,
        id: uuidv4(),
        number: getNextQuoteNumber(state.quotes),
        createdDate: new Date().toISOString(),
        validUntil: getDefaultValidityDate(),
        status: 'draft',
        lines: originalQuote.lines.map((line) => ({
          ...line,
          id: uuidv4(),
        })),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      return {
        ...state,
        quotes: [...state.quotes, newQuote],
      };
    }

    default:
      return state;
  }
}

// Context
interface AppContextType {
  state: AppState;
  // User actions
  setUser: (user: User) => void;
  updateUser: (data: Partial<User>) => void;
  logout: () => void;
  // Client actions
  addClient: (data: ClientFormData) => Client;
  updateClient: (id: string, data: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  getClient: (id: string) => Client | undefined;
  // Service actions
  addService: (data: ServiceFormData) => Service;
  updateService: (id: string, data: Partial<Service>) => void;
  deleteService: (id: string) => void;
  getService: (id: string) => Service | undefined;
  // Quote actions
  createQuote: (clientId: string, lines: Omit<QuoteLine, 'id'>[]) => Quote;
  updateQuote: (id: string, data: Partial<Quote>) => void;
  deleteQuote: (id: string) => void;
  updateQuoteStatus: (id: string, status: QuoteStatus) => void;
  duplicateQuote: (id: string) => void;
  getQuote: (id: string) => Quote | undefined;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, {
    user: null,
    clients: [],
    services: [],
    quotes: [],
    emailLogs: [],
    isAuthenticated: false,
  });

  // Load state on mount
  useEffect(() => {
    const savedState = loadState();
    dispatch({ type: 'INIT_STATE', payload: savedState });
  }, []);

  // Save state on change
  useEffect(() => {
    if (state.user !== null || state.clients.length > 0 || state.services.length > 0 || state.quotes.length > 0) {
      saveState(state);
    }
  }, [state]);

  // User actions
  const setUser = (user: User) => {
    dispatch({ type: 'SET_USER', payload: user });
  };

  const updateUser = (data: Partial<User>) => {
    dispatch({ type: 'UPDATE_USER', payload: data });
  };

  const logout = () => {
    dispatch({ type: 'LOGOUT' });
  };

  // Client actions
  const addClient = (data: ClientFormData): Client => {
    const newClient: Client = {
      ...data,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_CLIENT', payload: newClient });
    return newClient;
  };

  const updateClient = (id: string, data: Partial<Client>) => {
    dispatch({ type: 'UPDATE_CLIENT', payload: { id, data } });
  };

  const deleteClient = (id: string) => {
    dispatch({ type: 'DELETE_CLIENT', payload: id });
  };

  const getClient = (id: string) => {
    return state.clients.find((c) => c.id === id);
  };

  // Service actions
  const addService = (data: ServiceFormData): Service => {
    const newService: Service = {
      ...data,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_SERVICE', payload: newService });
    return newService;
  };

  const updateService = (id: string, data: Partial<Service>) => {
    dispatch({ type: 'UPDATE_SERVICE', payload: { id, data } });
  };

  const deleteService = (id: string) => {
    dispatch({ type: 'DELETE_SERVICE', payload: id });
  };

  const getService = (id: string) => {
    return state.services.find((s) => s.id === id);
  };

  // Quote actions
  const createQuote = (clientId: string, lines: Omit<QuoteLine, 'id'>[]): Quote => {
    const now = new Date().toISOString();
    const newQuote: Quote = {
      id: uuidv4(),
      number: getNextQuoteNumber(state.quotes),
      clientId,
      createdDate: now,
      validUntil: getDefaultValidityDate(),
      status: 'draft',
      lines: lines.map((line) => ({
        ...line,
        id: uuidv4(),
      })),
      createdAt: now,
      updatedAt: now,
    };
    dispatch({ type: 'ADD_QUOTE', payload: newQuote });
    return newQuote;
  };

  const updateQuote = (id: string, data: Partial<Quote>) => {
    dispatch({ type: 'UPDATE_QUOTE', payload: { id, data } });
  };

  const deleteQuote = (id: string) => {
    dispatch({ type: 'DELETE_QUOTE', payload: id });
  };

  const updateQuoteStatus = (id: string, status: QuoteStatus) => {
    dispatch({ type: 'UPDATE_QUOTE_STATUS', payload: { id, status } });
  };

  const duplicateQuote = (id: string) => {
    dispatch({ type: 'DUPLICATE_QUOTE', payload: id });
  };

  const getQuote = (id: string) => {
    return state.quotes.find((q) => q.id === id);
  };

  const value: AppContextType = {
    state,
    setUser,
    updateUser,
    logout,
    addClient,
    updateClient,
    deleteClient,
    getClient,
    addService,
    updateService,
    deleteService,
    getService,
    createQuote,
    updateQuote,
    deleteQuote,
    updateQuoteStatus,
    duplicateQuote,
    getQuote,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// Hook
export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
