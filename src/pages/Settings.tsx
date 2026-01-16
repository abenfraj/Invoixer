import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Building2,
  Save,
  Upload,
  Download,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import type { User } from '../types';
import { exportData, importData, clearState } from '../utils/storage';

interface SettingsForm {
  companyName: string;
  email: string;
  phone: string;
  address: string;
  zipCode: string;
  city: string;
  taxId?: string;
  vatNumber?: string;
  isSoleProprietor: boolean;
  termsAndConditions: string;
}

export default function Settings() {
  const { state, updateUser, logout } = useApp();
  const [activeTab, setActiveTab] = useState<'company' | 'data'>('company');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<SettingsForm>({
    defaultValues: state.user ? {
      companyName: state.user.companyName,
      email: state.user.email,
      phone: state.user.phone,
      address: state.user.address,
      zipCode: state.user.zipCode,
      city: state.user.city,
      taxId: state.user.taxId || '',
      vatNumber: state.user.vatNumber || '',
      isSoleProprietor: state.user.isSoleProprietor,
      termsAndConditions: state.user.termsAndConditions,
    } : undefined,
  });

  const onSubmit = (data: SettingsForm) => {
    updateUser(data as Partial<User>);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoixer-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target?.result as string;
          if (importData(content)) {
            window.location.reload();
          } else {
            alert('Failed to import data. Please check the file format.');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to delete all your data? This action cannot be undone.')) {
      if (window.confirm('This will permanently delete all your quotes, clients, services, and settings. Continue?')) {
        clearState();
        logout();
        window.location.reload();
      }
    }
  };

  return (
    <div className="p-4 lg:p-8 pt-16 lg:pt-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Manage your company information and preferences</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('company')}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
            activeTab === 'company'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Company Info
        </button>
        <button
          onClick={() => setActiveTab('data')}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
            activeTab === 'data'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Data Management
        </button>
      </div>

      {/* Company Info Tab */}
      {activeTab === 'company' && (
        <div className="card max-w-2xl">
          <div className="card-header flex items-center gap-3">
            <div className="p-2 bg-primary-100 rounded-lg">
              <Building2 className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Company Information</h2>
              <p className="text-sm text-gray-500">This information will appear on your quotes</p>
            </div>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="card-body space-y-4">
            <div>
              <label className="label">Company Name *</label>
              <input
                type="text"
                {...register('companyName', { required: 'Company name is required' })}
                className="input"
              />
              {errors.companyName && (
                <p className="text-sm text-red-600 mt-1">{errors.companyName.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Email *</label>
                <input
                  type="email"
                  {...register('email', { required: 'Email is required' })}
                  className="input"
                />
                {errors.email && (
                  <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>
                )}
              </div>
              <div>
                <label className="label">Phone *</label>
                <input
                  type="tel"
                  {...register('phone', { required: 'Phone is required' })}
                  className="input"
                />
                {errors.phone && (
                  <p className="text-sm text-red-600 mt-1">{errors.phone.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="label">Address *</label>
              <input
                type="text"
                {...register('address', { required: 'Address is required' })}
                className="input"
              />
              {errors.address && (
                <p className="text-sm text-red-600 mt-1">{errors.address.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">ZIP Code *</label>
                <input
                  type="text"
                  {...register('zipCode', { required: 'ZIP code is required' })}
                  className="input"
                />
                {errors.zipCode && (
                  <p className="text-sm text-red-600 mt-1">{errors.zipCode.message}</p>
                )}
              </div>
              <div>
                <label className="label">City *</label>
                <input
                  type="text"
                  {...register('city', { required: 'City is required' })}
                  className="input"
                />
                {errors.city && (
                  <p className="text-sm text-red-600 mt-1">{errors.city.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Tax ID / EIN (optional)</label>
                <input
                  type="text"
                  {...register('taxId')}
                  className="input"
                  placeholder="XX-XXXXXXX"
                />
              </div>
              <div>
                <label className="label">VAT Number (optional)</label>
                <input
                  type="text"
                  {...register('vatNumber')}
                  className="input"
                  placeholder="USXXXXXXXXX"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                {...register('isSoleProprietor')}
                id="isSoleProprietor"
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <label htmlFor="isSoleProprietor" className="text-sm text-gray-600">
                I am a sole proprietor / freelancer
              </label>
            </div>

            <div>
              <label className="label">Default Terms & Conditions</label>
              <textarea
                {...register('termsAndConditions')}
                className="input"
                rows={4}
                placeholder="Payment terms, warranty information, etc."
              />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              {saveSuccess && (
                <p className="text-sm text-green-600">Settings saved successfully!</p>
              )}
              <button
                type="submit"
                disabled={!isDirty}
                className="btn-primary ml-auto"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Data Management Tab */}
      {activeTab === 'data' && (
        <div className="space-y-6 max-w-2xl">
          {/* Export Data */}
          <div className="card p-6">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Download className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">Export Data</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Download all your data as a JSON file for backup purposes.
                </p>
                <button onClick={handleExport} className="btn-secondary mt-3">
                  <Download className="w-4 h-4 mr-2" />
                  Export Data
                </button>
              </div>
            </div>
          </div>

          {/* Import Data */}
          <div className="card p-6">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Upload className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">Import Data</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Restore data from a previously exported backup file. This will replace all current data.
                </p>
                <button onClick={handleImport} className="btn-secondary mt-3">
                  <Upload className="w-4 h-4 mr-2" />
                  Import Data
                </button>
              </div>
            </div>
          </div>

          {/* Delete All Data */}
          <div className="card p-6 border-red-200">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-red-900">Danger Zone</h3>
                <p className="text-sm text-red-600 mt-1">
                  Permanently delete all your data including quotes, clients, services, and settings.
                  This action cannot be undone.
                </p>
                <button onClick={handleClearData} className="btn-danger mt-3">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete All Data
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
