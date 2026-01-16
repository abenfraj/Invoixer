import type { QuoteLine, Quote, QuoteCalculated, Client, DashboardStats } from '../types';

// Calculate line item totals
export function calculateLineTotal(line: QuoteLine): {
  subtotal: number;
  taxAmount: number;
  total: number;
} {
  const baseSubtotal = line.quantity * line.unitPrice;
  const discountAmount = line.discount ? baseSubtotal * (line.discount / 100) : 0;
  const subtotal = baseSubtotal - discountAmount;
  const taxAmount = subtotal * (line.taxRate / 100);
  const total = subtotal + taxAmount;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    total: Math.round(total * 100) / 100,
  };
}

// Calculate quote totals
export function calculateQuoteTotals(lines: QuoteLine[]): {
  subtotal: number;
  taxAmount: number;
  total: number;
  taxBreakdown: { rate: number; base: number; amount: number }[];
} {
  let subtotal = 0;
  let taxAmount = 0;
  const taxByRate: { [key: number]: { base: number; amount: number } } = {};

  lines.forEach(line => {
    const totals = calculateLineTotal(line);
    subtotal += totals.subtotal;
    taxAmount += totals.taxAmount;

    if (!taxByRate[line.taxRate]) {
      taxByRate[line.taxRate] = { base: 0, amount: 0 };
    }
    taxByRate[line.taxRate].base += totals.subtotal;
    taxByRate[line.taxRate].amount += totals.taxAmount;
  });

  const taxBreakdown = Object.entries(taxByRate)
    .map(([rate, values]) => ({
      rate: parseFloat(rate),
      base: Math.round(values.base * 100) / 100,
      amount: Math.round(values.amount * 100) / 100,
    }))
    .filter(item => item.amount > 0)
    .sort((a, b) => a.rate - b.rate);

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    total: Math.round((subtotal + taxAmount) * 100) / 100,
    taxBreakdown,
  };
}

// Enrich quote with calculated values
export function enrichQuote(quote: Quote, clients: Client[]): QuoteCalculated {
  const totals = calculateQuoteTotals(quote.lines);
  const client = clients.find(c => c.id === quote.clientId);

  return {
    ...quote,
    client,
    subtotal: totals.subtotal,
    taxAmount: totals.taxAmount,
    total: totals.total,
  };
}

// Calculate dashboard statistics
export function calculateDashboardStats(quotes: Quote[], clients: Client[]): DashboardStats {
  const enrichedQuotes = quotes.map(q => enrichQuote(q, clients));

  const totalQuotes = quotes.length;
  const sentQuotes = quotes.filter(q => q.status !== 'draft').length;
  const acceptedQuotes = quotes.filter(q => q.status === 'accepted').length;
  const declinedQuotes = quotes.filter(q => q.status === 'declined').length;

  const conversionRate = sentQuotes > 0
    ? Math.round((acceptedQuotes / sentQuotes) * 100)
    : 0;

  const potentialRevenue = enrichedQuotes
    .filter(q => q.status === 'sent')
    .reduce((sum, q) => sum + q.total, 0);

  const acceptedRevenue = enrichedQuotes
    .filter(q => q.status === 'accepted')
    .reduce((sum, q) => sum + q.total, 0);

  return {
    totalQuotes,
    sentQuotes,
    acceptedQuotes,
    declinedQuotes,
    conversionRate,
    potentialRevenue: Math.round(potentialRevenue * 100) / 100,
    acceptedRevenue: Math.round(acceptedRevenue * 100) / 100,
  };
}

// Format currency
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

// Format date
export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString));
}

// Format date for input
export function formatDateForInput(dateString: string): string {
  return dateString.split('T')[0];
}

// Get date 30 days from now
export function getDefaultValidityDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return date.toISOString().split('T')[0];
}

// Get unit label
export function getUnitLabel(unit: string): string {
  const labels: { [key: string]: string } = {
    unit: 'unit',
    hour: 'hour',
    sqft: 'sq ft',
    sqm: 'sq m',
    flat: 'flat rate',
    day: 'day',
  };
  return labels[unit] || unit;
}

// Get status label and color
export function getStatusInfo(status: string): { label: string; color: string; bgColor: string } {
  const statusMap: { [key: string]: { label: string; color: string; bgColor: string } } = {
    draft: { label: 'Draft', color: 'text-gray-700', bgColor: 'bg-gray-100' },
    sent: { label: 'Sent', color: 'text-blue-700', bgColor: 'bg-blue-100' },
    accepted: { label: 'Accepted', color: 'text-green-700', bgColor: 'bg-green-100' },
    declined: { label: 'Declined', color: 'text-red-700', bgColor: 'bg-red-100' },
    expired: { label: 'Expired', color: 'text-orange-700', bgColor: 'bg-orange-100' },
  };
  return statusMap[status] || statusMap.draft;
}
