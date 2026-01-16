import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit2,
  Download,
  Send,
  CheckCircle,
  XCircle,
  Copy,
  Trash2,
  FileText,
  Calendar,
  User,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  enrichQuote,
  formatCurrency,
  formatDate,
  getStatusInfo,
  calculateQuoteTotals,
  getUnitLabel,
} from '../utils/calculations';
import { generatePDF } from '../utils/pdf';

export default function QuoteView() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { state, getQuote, updateQuoteStatus, duplicateQuote, deleteQuote } = useApp();

  const quote = id ? getQuote(id) : null;

  if (!quote) {
    return (
      <div className="p-4 lg:p-8 pt-16 lg:pt-8">
        <div className="card p-12 text-center">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">Quote not found</h3>
          <p className="text-gray-500 mb-4">The quote you're looking for doesn't exist.</p>
          <Link to="/quotes" className="btn-primary">
            Back to Quotes
          </Link>
        </div>
      </div>
    );
  }

  const enrichedQuote = enrichQuote(quote, state.clients);
  const totals = calculateQuoteTotals(quote.lines);
  const statusInfo = getStatusInfo(quote.status);

  const handleDownloadPDF = () => {
    if (!enrichedQuote.client || !state.user) return;
    generatePDF(quote, enrichedQuote.client, state.user);
  };

  const handleDuplicate = () => {
    duplicateQuote(quote.id);
    navigate('/quotes');
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this quote?')) {
      deleteQuote(quote.id);
      navigate('/quotes');
    }
  };

  return (
    <div className="p-4 lg:p-8 pt-16 lg:pt-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <Link to="/quotes" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{quote.number}</h1>
              <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${statusInfo.bgColor} ${statusInfo.color}`}>
                {statusInfo.label}
              </span>
            </div>
            <p className="text-gray-500 mt-1">
              Created {formatDate(quote.createdDate)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={handleDownloadPDF} className="btn-secondary">
            <Download className="w-4 h-4 mr-2" />
            Download PDF
          </button>
          <Link to={`/quotes/${quote.id}/edit`} className="btn-secondary">
            <Edit2 className="w-4 h-4 mr-2" />
            Edit
          </Link>
          <button onClick={handleDuplicate} className="btn-secondary">
            <Copy className="w-4 h-4 mr-2" />
            Duplicate
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quote Preview Card */}
          <div className="card overflow-hidden">
            {/* Header */}
            <div className="bg-primary-600 text-white p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold">{state.user?.companyName}</h2>
                  <p className="text-primary-100 mt-1">{state.user?.email}</p>
                  <p className="text-primary-100">{state.user?.phone}</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold">QUOTE</p>
                  <p className="text-primary-100 mt-1">{quote.number}</p>
                </div>
              </div>
            </div>

            {/* Client & Dates */}
            <div className="p-6 border-b border-gray-200">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">BILL TO</p>
                  {enrichedQuote.client ? (
                    <>
                      <p className="font-semibold text-gray-900">{enrichedQuote.client.name}</p>
                      <p className="text-gray-600">{enrichedQuote.client.email}</p>
                      <p className="text-gray-600">{enrichedQuote.client.address}</p>
                      <p className="text-gray-600">{enrichedQuote.client.zipCode} {enrichedQuote.client.city}</p>
                    </>
                  ) : (
                    <p className="text-gray-500">Client not found</p>
                  )}
                </div>
                <div className="text-right">
                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-500">QUOTE DATE</p>
                    <p className="text-gray-900">{formatDate(quote.createdDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">VALID UNTIL</p>
                    <p className="text-gray-900">{formatDate(quote.validUntil)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Line Items */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase px-6 py-3">Description</th>
                    <th className="text-right text-xs font-semibold text-gray-500 uppercase px-6 py-3">Qty</th>
                    <th className="text-right text-xs font-semibold text-gray-500 uppercase px-6 py-3">Price</th>
                    <th className="text-right text-xs font-semibold text-gray-500 uppercase px-6 py-3">Tax</th>
                    <th className="text-right text-xs font-semibold text-gray-500 uppercase px-6 py-3">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {quote.lines.map((line, index) => {
                    const lineTotal = line.quantity * line.unitPrice;
                    const discount = line.discount ? lineTotal * (line.discount / 100) : 0;
                    const subtotal = lineTotal - discount;
                    return (
                      <tr key={line.id || index}>
                        <td className="px-6 py-4">
                          <p className="font-medium text-gray-900">{line.description}</p>
                          {line.details && (
                            <p className="text-sm text-gray-500 mt-1">{line.details}</p>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right text-gray-900">
                          {line.quantity} {getUnitLabel(line.unit)}
                        </td>
                        <td className="px-6 py-4 text-right text-gray-900">
                          {formatCurrency(line.unitPrice)}
                        </td>
                        <td className="px-6 py-4 text-right text-gray-500">
                          {line.taxRate}%
                        </td>
                        <td className="px-6 py-4 text-right font-medium text-gray-900">
                          {formatCurrency(subtotal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="p-6 bg-gray-50">
              <div className="max-w-xs ml-auto space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-medium">{formatCurrency(totals.subtotal)}</span>
                </div>
                {totals.taxBreakdown.map((tax, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-gray-500">Tax ({tax.rate}%)</span>
                    <span className="font-medium">{formatCurrency(tax.amount)}</span>
                  </div>
                ))}
                <hr className="my-2" />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary-600">{formatCurrency(totals.total)}</span>
                </div>
              </div>
            </div>

            {/* Notes & Terms */}
            {(quote.notes || quote.terms) && (
              <div className="p-6 border-t border-gray-200 space-y-4">
                {quote.notes && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">NOTES</p>
                    <p className="text-gray-700 whitespace-pre-wrap">{quote.notes}</p>
                  </div>
                )}
                {quote.terms && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">TERMS & CONDITIONS</p>
                    <p className="text-gray-700 text-sm whitespace-pre-wrap">{quote.terms}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Actions */}
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Update Status</h3>
            <div className="space-y-2">
              {quote.status === 'draft' && (
                <button
                  onClick={() => updateQuoteStatus(quote.id, 'sent')}
                  className="w-full flex items-center justify-center gap-2 p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <Send className="w-5 h-5" />
                  Mark as Sent
                </button>
              )}
              {quote.status === 'sent' && (
                <>
                  <button
                    onClick={() => updateQuoteStatus(quote.id, 'accepted')}
                    className="w-full flex items-center justify-center gap-2 p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Mark as Accepted
                  </button>
                  <button
                    onClick={() => updateQuoteStatus(quote.id, 'declined')}
                    className="w-full flex items-center justify-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                  >
                    <XCircle className="w-5 h-5" />
                    Mark as Declined
                  </button>
                </>
              )}
              {(quote.status === 'accepted' || quote.status === 'declined' || quote.status === 'expired') && (
                <button
                  onClick={() => updateQuoteStatus(quote.id, 'draft')}
                  className="w-full flex items-center justify-center gap-2 p-3 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <FileText className="w-5 h-5" />
                  Revert to Draft
                </button>
              )}
            </div>
          </div>

          {/* Quote Info */}
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Quote Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">Quote Number:</span>
                <span className="font-medium ml-auto">{quote.number}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">Created:</span>
                <span className="font-medium ml-auto">{formatDate(quote.createdDate)}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">Valid Until:</span>
                <span className="font-medium ml-auto">{formatDate(quote.validUntil)}</span>
              </div>
              {enrichedQuote.client && (
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">Client:</span>
                  <span className="font-medium ml-auto">{enrichedQuote.client.name}</span>
                </div>
              )}
            </div>
          </div>

          {/* Danger Zone */}
          <div className="card p-6 border-red-200">
            <h3 className="font-semibold text-red-900 mb-4">Danger Zone</h3>
            <button
              onClick={handleDelete}
              className="w-full flex items-center justify-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
            >
              <Trash2 className="w-5 h-5" />
              Delete Quote
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
