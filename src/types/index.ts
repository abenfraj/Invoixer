// User/Company Types
export interface User {
  id: string;
  email: string;
  companyName: string;
  taxId?: string;
  logoUrl?: string;
  address: string;
  zipCode: string;
  city: string;
  phone: string;
  vatNumber?: string;
  isSoleProprietor: boolean;
  termsAndConditions: string;
  createdAt: string;
}

// Client Types
export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  zipCode: string;
  city: string;
  notes?: string;
  createdAt: string;
}

// Service/Product Types
export interface Service {
  id: string;
  name: string;
  description?: string;
  unitPrice: number;
  unit: 'unit' | 'hour' | 'sqft' | 'sqm' | 'flat' | 'day';
  taxRate: 20 | 10 | 5 | 0;
  category?: string;
  createdAt: string;
}

// Quote Line Item Types
export interface QuoteLine {
  id: string;
  serviceId?: string;
  description: string;
  details?: string;
  quantity: number;
  unitPrice: number;
  unit: string;
  taxRate: number;
  discount?: number;
  order: number;
}

// Quote Status
export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'declined' | 'expired';

// Quote Types
export interface Quote {
  id: string;
  number: string;
  clientId: string;
  createdDate: string;
  validUntil: string;
  status: QuoteStatus;
  lines: QuoteLine[];
  terms?: string;
  notes?: string;
  deposit?: number;
  createdAt: string;
  updatedAt: string;
}

// Computed Quote Values
export interface QuoteCalculated extends Quote {
  client?: Client;
  subtotal: number;
  taxAmount: number;
  total: number;
}

// Email Log Types
export interface EmailLog {
  id: string;
  quoteId: string;
  sentAt: string;
  recipient: string;
  status: 'sent' | 'error';
}

// App State
export interface AppState {
  user: User | null;
  clients: Client[];
  services: Service[];
  quotes: Quote[];
  emailLogs: EmailLog[];
  isAuthenticated: boolean;
}

// Form Types
export interface ClientFormData {
  name: string;
  email: string;
  phone: string;
  address: string;
  zipCode: string;
  city: string;
  notes?: string;
}

export interface ServiceFormData {
  name: string;
  description?: string;
  unitPrice: number;
  unit: Service['unit'];
  taxRate: Service['taxRate'];
  category?: string;
}

export interface QuoteFormData {
  clientId: string;
  validUntil: string;
  lines: Omit<QuoteLine, 'id'>[];
  terms?: string;
  notes?: string;
  deposit?: number;
}

// Stats Types
export interface DashboardStats {
  totalQuotes: number;
  sentQuotes: number;
  acceptedQuotes: number;
  declinedQuotes: number;
  conversionRate: number;
  potentialRevenue: number;
  acceptedRevenue: number;
}
