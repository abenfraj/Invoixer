import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  FileText,
  MoreVertical,
  Eye,
  Edit2,
  Copy,
  Trash2,
  Send,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import type { QuoteStatus } from '../types';
import { enrichQuote, formatCurrency, formatDate, getStatusInfo } from '../utils/calculations';

const statusFilters: { value: QuoteStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'sent', label: 'Sent' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'declined', label: 'Declined' },
  { value: 'expired', label: 'Expired' },
];

export default function Quotes() {
  const { state, deleteQuote, updateQuoteStatus, duplicateQuote } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<QuoteStatus | 'all'>('all');
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const enrichedQuotes = state.quotes
    .map(q => enrichQuote(q, state.clients))
    .filter(q => {
      const matchesSearch =
        q.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (q.client?.name.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesStatus = statusFilter === 'all' || q.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this quote?')) {
      deleteQuote(id);
    }
    setOpenDropdown(null);
  };

  const handleDuplicate = (id: string) => {
    duplicateQuote(id);
    setOpenDropdown(null);
  };

  const handleStatusChange = (id: string, status: QuoteStatus) => {
    updateQuoteStatus(id, status);
    setOpenDropdown(null);
  };

  return (
    <div className="p-4 lg:p-8 pt-16 lg:pt-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quotes</h1>
          <p className="text-gray-500 mt-1">
            {state.quotes.length} {state.quotes.length === 1 ? 'quote' : 'quotes'} total
          </p>
        </div>
        <Link to="/quotes/new" className="btn-primary">
          <Plus className="w-5 h-5 mr-2" />
          New Quote
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search quotes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input pl-10"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
          {statusFilters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setStatusFilter(filter.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                statusFilter === filter.value
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quotes List */}
      {enrichedQuotes.length === 0 ? (
        <div className="card p-12 text-center">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">No quotes found</h3>
          <p className="text-gray-500 mb-4">
            {searchQuery || statusFilter !== 'all'
              ? 'Try different filters'
              : 'Create your first quote to get started'}
          </p>
          {!searchQuery && statusFilter === 'all' && (
            <Link to="/quotes/new" className="btn-primary">
              <Plus className="w-5 h-5 mr-2" />
              New Quote
            </Link>
          )}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">
                    Quote
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">
                    Client
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">
                    Date
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">
                    Amount
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">
                    Status
                  </th>
                  <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {enrichedQuotes.map((quote) => {
                  const statusInfo = getStatusInfo(quote.status);
                  return (
                    <tr key={quote.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <Link
                          to={`/quotes/${quote.id}`}
                          className="font-medium text-gray-900 hover:text-primary-600"
                        >
                          {quote.number}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-900">{quote.client?.name || 'Unknown'}</p>
                        <p className="text-sm text-gray-500">{quote.client?.email}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-900">{formatDate(quote.createdDate)}</p>
                        <p className="text-sm text-gray-500">
                          Valid until {formatDate(quote.validUntil)}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">{formatCurrency(quote.total)}</p>
                        <p className="text-sm text-gray-500">
                          {formatCurrency(quote.subtotal)} + tax
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${statusInfo.bgColor} ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="relative inline-block">
                          <button
                            onClick={() => setOpenDropdown(openDropdown === quote.id ? null : quote.id)}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            <MoreVertical className="w-5 h-5" />
                          </button>
                          {openDropdown === quote.id && (
                            <>
                              <div
                                className="fixed inset-0 z-10"
                                onClick={() => setOpenDropdown(null)}
                              />
                              <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                                <Link
                                  to={`/quotes/${quote.id}`}
                                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                  onClick={() => setOpenDropdown(null)}
                                >
                                  <Eye className="w-4 h-4" />
                                  View
                                </Link>
                                <Link
                                  to={`/quotes/${quote.id}/edit`}
                                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                  onClick={() => setOpenDropdown(null)}
                                >
                                  <Edit2 className="w-4 h-4" />
                                  Edit
                                </Link>
                                <button
                                  onClick={() => handleDuplicate(quote.id)}
                                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                >
                                  <Copy className="w-4 h-4" />
                                  Duplicate
                                </button>
                                <hr className="my-1 border-gray-200" />
                                {quote.status === 'draft' && (
                                  <button
                                    onClick={() => handleStatusChange(quote.id, 'sent')}
                                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-blue-600 hover:bg-blue-50"
                                  >
                                    <Send className="w-4 h-4" />
                                    Mark as Sent
                                  </button>
                                )}
                                {quote.status === 'sent' && (
                                  <>
                                    <button
                                      onClick={() => handleStatusChange(quote.id, 'accepted')}
                                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-green-600 hover:bg-green-50"
                                    >
                                      <CheckCircle className="w-4 h-4" />
                                      Mark as Accepted
                                    </button>
                                    <button
                                      onClick={() => handleStatusChange(quote.id, 'declined')}
                                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                    >
                                      <XCircle className="w-4 h-4" />
                                      Mark as Declined
                                    </button>
                                  </>
                                )}
                                <hr className="my-1 border-gray-200" />
                                <button
                                  onClick={() => handleDelete(quote.id)}
                                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Delete
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
