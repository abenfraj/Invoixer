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

  const StatCard = ({
    icon: Icon,
    label,
    value,
    subValue,
    color,
  }: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string | number;
    subValue?: string;
    color: string;
  }) => (
    <div className="card p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subValue && <p className="text-sm text-gray-500 mt-1">{subValue}</p>}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-4 lg:p-8 pt-16 lg:pt-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">
            Welcome back, {state.user?.companyName || 'there'}!
          </p>
        </div>
        <Link to="/quotes/new" className="btn-primary">
          <Plus className="w-5 h-5 mr-2" />
          New Quote
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={FileText}
          label="Total Quotes"
          value={stats.totalQuotes}
          subValue={`${stats.sentQuotes} sent`}
          color="bg-primary-500"
        />
        <StatCard
          icon={TrendingUp}
          label="Conversion Rate"
          value={`${stats.conversionRate}%`}
          subValue={`${stats.acceptedQuotes} accepted`}
          color="bg-green-500"
        />
        <StatCard
          icon={DollarSign}
          label="Accepted Revenue"
          value={formatCurrency(stats.acceptedRevenue)}
          color="bg-emerald-500"
        />
        <StatCard
          icon={Clock}
          label="Potential Revenue"
          value={formatCurrency(stats.potentialRevenue)}
          subValue="From pending quotes"
          color="bg-amber-500"
        />
      </div>

      {/* Quick Actions & Recent Quotes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
          </div>
          <div className="card-body space-y-3">
            <Link
              to="/quotes/new"
              className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary-100 rounded-lg">
                  <FileText className="w-5 h-5 text-primary-600" />
                </div>
                <span className="font-medium text-gray-900">Create new quote</span>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400" />
            </Link>

            <Link
              to="/clients"
              className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <span className="font-medium text-gray-900">Manage clients</span>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400" />
            </Link>

            <Link
              to="/services"
              className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <DollarSign className="w-5 h-5 text-purple-600" />
                </div>
                <span className="font-medium text-gray-900">Manage services</span>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400" />
            </Link>
          </div>
        </div>

        {/* Recent Quotes */}
        <div className="lg:col-span-2 card">
          <div className="card-header flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Recent Quotes</h2>
            <Link to="/quotes" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              View all
            </Link>
          </div>
          <div className="card-body">
            {recentQuotes.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No quotes yet</p>
                <Link to="/quotes/new" className="text-primary-600 hover:text-primary-700 font-medium text-sm">
                  Create your first quote
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentQuotes.map((quote) => {
                  const statusInfo = getStatusInfo(quote.status);
                  return (
                    <Link
                      key={quote.id}
                      to={`/quotes/${quote.id}`}
                      className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${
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
                          <p className="font-medium text-gray-900">{quote.number}</p>
                          <p className="text-sm text-gray-500">
                            {quote.client?.name || 'Unknown client'} • {formatDate(quote.createdDate)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-gray-900">{formatCurrency(quote.total)}</p>
                        <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${statusInfo.bgColor} ${statusInfo.color}`}>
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
