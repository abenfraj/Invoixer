import { Link } from 'react-router-dom';
import {
  FileText,
  Users,
  TrendingUp,
  DollarSign,
  Plus,
  ArrowRight,
  CheckCircle,
  XCircle,
  Clock,
  Briefcase,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { calculateDashboardStats, enrichQuote, formatCurrency, formatDate, getStatusInfo } from '../utils/calculations';

export default function Dashboard() {
  const { state } = useApp();
  const stats = calculateDashboardStats(state.quotes, state.clients);

  const recentQuotes = state.quotes
    .map(q => enrichQuote(q, state.clients))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div className="p-4 lg:p-8 pt-16 lg:pt-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
            Welcome back! <span className="inline-block animate-bounce">👋</span>
          </h1>
          <p className="text-gray-500 mt-1">
            Here's what's happening with {state.user?.companyName || 'your business'}
          </p>
        </div>
        <Link to="/quotes/new" className="btn-primary btn-lg">
          <Plus className="w-5 h-5" />
          New Quote
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
        {/* Total Quotes */}
        <div className="stat-card group">
          <div className="flex items-start justify-between">
            <div className="stat-card-icon bg-gradient-to-br from-indigo-500 to-purple-600 group-hover:scale-110 transition-transform">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">This month</span>
          </div>
          <div className="mt-4">
            <p className="stat-card-value">{stats.totalQuotes}</p>
            <p className="stat-card-label">Total Quotes</p>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100">
            <span className="text-sm text-indigo-600 font-medium">{stats.sentQuotes} sent</span>
          </div>
        </div>

        {/* Conversion Rate */}
        <div className="stat-card group">
          <div className="flex items-start justify-between">
            <div className="stat-card-icon bg-gradient-to-br from-emerald-500 to-green-600 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Performance</span>
          </div>
          <div className="mt-4">
            <p className="stat-card-value">{stats.conversionRate}%</p>
            <p className="stat-card-label">Conversion Rate</p>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100">
            <span className="text-sm text-emerald-600 font-medium">{stats.acceptedQuotes} accepted</span>
          </div>
        </div>

        {/* Accepted Revenue */}
        <div className="stat-card group">
          <div className="flex items-start justify-between">
            <div className="stat-card-icon bg-gradient-to-br from-green-500 to-teal-600 group-hover:scale-110 transition-transform">
              <DollarSign className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Revenue</span>
          </div>
          <div className="mt-4">
            <p className="stat-card-value text-2xl">{formatCurrency(stats.acceptedRevenue)}</p>
            <p className="stat-card-label">Accepted Revenue</p>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100">
            <span className="text-sm text-green-600 font-medium">Confirmed income</span>
          </div>
        </div>

        {/* Potential Revenue */}
        <div className="stat-card group">
          <div className="flex items-start justify-between">
            <div className="stat-card-icon bg-gradient-to-br from-amber-500 to-orange-600 group-hover:scale-110 transition-transform">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Pending</span>
          </div>
          <div className="mt-4">
            <p className="stat-card-value text-2xl">{formatCurrency(stats.potentialRevenue)}</p>
            <p className="stat-card-label">Potential Revenue</p>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100">
            <span className="text-sm text-amber-600 font-medium">From pending quotes</span>
          </div>
        </div>
      </div>

      {/* Quick Actions & Recent Quotes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>

          <Link
            to="/quotes/new"
            className="card p-4 flex items-center gap-4 hover:border-indigo-200 hover:shadow-md transition-all group"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900">Create new quote</p>
              <p className="text-sm text-gray-500">Start a fresh quote</p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
          </Link>

          <Link
            to="/clients"
            className="card p-4 flex items-center gap-4 hover:border-blue-200 hover:shadow-md transition-all group"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900">Manage clients</p>
              <p className="text-sm text-gray-500">{state.clients.length} clients</p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
          </Link>

          <Link
            to="/services"
            className="card p-4 flex items-center gap-4 hover:border-purple-200 hover:shadow-md transition-all group"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/25 group-hover:scale-105 transition-transform">
              <Briefcase className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900">Manage services</p>
              <p className="text-sm text-gray-500">{state.services.length} services</p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
          </Link>
        </div>

        {/* Recent Quotes */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Quotes</h2>
            <Link to="/quotes" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="card">
            {recentQuotes.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <FileText className="w-8 h-8" />
                </div>
                <h3 className="empty-state-title">No quotes yet</h3>
                <p className="empty-state-description">
                  Create your first quote to start tracking your business
                </p>
                <Link to="/quotes/new" className="btn-primary">
                  <Plus className="w-4 h-4" />
                  Create Quote
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentQuotes.map((quote) => {
                  const statusInfo = getStatusInfo(quote.status);
                  return (
                    <Link
                      key={quote.id}
                      to={`/quotes/${quote.id}`}
                      className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          quote.status === 'accepted' ? 'bg-green-100' :
                          quote.status === 'declined' ? 'bg-red-100' :
                          quote.status === 'sent' ? 'bg-blue-100' :
                          'bg-gray-100'
                        }`}>
                          {quote.status === 'accepted' ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : quote.status === 'declined' ? (
                            <XCircle className="w-5 h-5 text-red-600" />
                          ) : (
                            <FileText className={`w-5 h-5 ${
                              quote.status === 'sent' ? 'text-blue-600' : 'text-gray-600'
                            }`} />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{quote.number}</p>
                          <p className="text-sm text-gray-500">
                            {quote.client?.name || 'Unknown client'} • {formatDate(quote.createdDate)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">{formatCurrency(quote.total)}</p>
                        <span className={`badge badge-${quote.status}`}>
                          {statusInfo.label}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
