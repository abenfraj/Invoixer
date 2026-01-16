import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { v4 as uuidv4 } from 'uuid';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Download,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import type { QuoteLine, Client } from '../types';
import {
  calculateQuoteTotals,
  formatCurrency,
  getDefaultValidityDate,
} from '../utils/calculations';
import { generatePDF } from '../utils/pdf';

interface QuoteFormData {
  clientId: string;
  validUntil: string;
  lines: {
    description: string;
    details?: string;
    quantity: number;
    unitPrice: number;
    unit: string;
    taxRate: number;
    discount?: number;
    order: number;
  }[];
  terms?: string;
  notes?: string;
  deposit?: number;
}

export default function QuoteForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { state, createQuote, updateQuote, getQuote, addClient } = useApp();
  const [showNewClientForm, setShowNewClientForm] = useState(false);
  const [newClient, setNewClient] = useState<Partial<Client>>({});

  const isEditing = !!id;
  const existingQuote = id ? getQuote(id) : null;

  const { register, handleSubmit, control, watch, setValue, formState: { errors } } = useForm<QuoteFormData>({
    defaultValues: existingQuote ? {
      clientId: existingQuote.clientId,
      validUntil: existingQuote.validUntil,
      lines: existingQuote.lines.map(l => ({
        description: l.description,
        details: l.details,
        quantity: l.quantity,
        unitPrice: l.unitPrice,
        unit: l.unit,
        taxRate: l.taxRate,
        discount: l.discount,
        order: l.order,
      })),
      terms: existingQuote.terms,
      notes: existingQuote.notes,
      deposit: existingQuote.deposit,
    } : {
      clientId: '',
      validUntil: getDefaultValidityDate(),
      lines: [{ description: '', quantity: 1, unitPrice: 0, unit: 'unit', taxRate: 0, order: 0 }],
      terms: state.user?.termsAndConditions || '',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'lines',
  });

  const watchedLines = watch('lines');
  const watchedClientId = watch('clientId');
  const selectedClient = state.clients.find(c => c.id === watchedClientId);
  const totals = calculateQuoteTotals(
    watchedLines.map((l, i) => ({
      id: uuidv4(),
      description: l.description,
      quantity: Number(l.quantity) || 0,
      unitPrice: Number(l.unitPrice) || 0,
      unit: l.unit,
      taxRate: Number(l.taxRate) || 0,
      discount: l.discount ? Number(l.discount) : undefined,
      order: i,
    }))
  );

  const handleAddService = (serviceId: string) => {
    const service = state.services.find(s => s.id === serviceId);
    if (service) {
      append({
        description: service.name,
        details: service.description,
        quantity: 1,
        unitPrice: service.unitPrice,
        unit: service.unit,
        taxRate: service.taxRate,
        order: fields.length,
      });
    }
  };

  const handleAddNewClient = () => {
    if (newClient.name && newClient.email) {
      const client = addClient({
        name: newClient.name,
        email: newClient.email,
        phone: newClient.phone || '',
        address: newClient.address || '',
        zipCode: newClient.zipCode || '',
        city: newClient.city || '',
      });
      setValue('clientId', client.id);
      setShowNewClientForm(false);
      setNewClient({});
    }
  };

  const onSubmit = (data: QuoteFormData) => {
    const lines: Omit<QuoteLine, 'id'>[] = data.lines.map((l, i) => ({
      description: l.description,
      details: l.details,
      quantity: Number(l.quantity),
      unitPrice: Number(l.unitPrice),
      unit: l.unit,
      taxRate: Number(l.taxRate),
      discount: l.discount ? Number(l.discount) : undefined,
      order: i,
    }));

    if (isEditing && existingQuote) {
      updateQuote(existingQuote.id, {
        clientId: data.clientId,
        validUntil: data.validUntil,
        lines: lines.map(l => ({ ...l, id: uuidv4() })),
        terms: data.terms,
        notes: data.notes,
        deposit: data.deposit ? Number(data.deposit) : undefined,
      });
      navigate(`/quotes/${existingQuote.id}`);
    } else {
      const quote = createQuote(data.clientId, lines);
      if (data.terms || data.notes || data.deposit) {
        updateQuote(quote.id, {
          terms: data.terms,
          notes: data.notes,
          deposit: data.deposit ? Number(data.deposit) : undefined,
        });
      }
      navigate(`/quotes/${quote.id}`);
    }
  };

  const handleDownloadPDF = () => {
    if (!selectedClient || !state.user) return;

    const quoteData = {
      id: existingQuote?.id || 'preview',
      number: existingQuote?.number || 'PREVIEW',
      clientId: watchedClientId,
      createdDate: existingQuote?.createdDate || new Date().toISOString(),
      validUntil: watch('validUntil'),
      status: existingQuote?.status || 'draft' as const,
      lines: watchedLines.map((l, i) => ({
        id: uuidv4(),
        description: l.description,
        details: l.details,
        quantity: Number(l.quantity) || 0,
        unitPrice: Number(l.unitPrice) || 0,
        unit: l.unit,
        taxRate: Number(l.taxRate) || 0,
        discount: l.discount ? Number(l.discount) : undefined,
        order: i,
      })),
      terms: watch('terms'),
      notes: watch('notes'),
      createdAt: existingQuote?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    generatePDF(quoteData, selectedClient, state.user);
  };

  return (
    <div className="p-4 lg:p-8 pt-16 lg:pt-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link to="/quotes" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditing ? `Edit Quote ${existingQuote?.number}` : 'New Quote'}
            </h1>
            <p className="text-gray-500 mt-1">
              {isEditing ? 'Update quote details' : 'Create a new quote for your client'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {selectedClient && (
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="btn-secondary"
            >
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Client Selection */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Client</h2>
              {!showNewClientForm ? (
                <div className="space-y-3">
                  <select
                    {...register('clientId', { required: 'Please select a client' })}
                    className="input"
                  >
                    <option value="">Select a client...</option>
                    {state.clients.map(client => (
                      <option key={client.id} value={client.id}>
                        {client.name} - {client.email}
                      </option>
                    ))}
                  </select>
                  {errors.clientId && (
                    <p className="text-sm text-red-600">{errors.clientId.message}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowNewClientForm(true)}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    + Add new client
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Name *"
                      value={newClient.name || ''}
                      onChange={e => setNewClient(c => ({ ...c, name: e.target.value }))}
                      className="input"
                    />
                    <input
                      type="email"
                      placeholder="Email *"
                      value={newClient.email || ''}
                      onChange={e => setNewClient(c => ({ ...c, email: e.target.value }))}
                      className="input"
                    />
                  </div>
                  <input
                    type="tel"
                    placeholder="Phone"
                    value={newClient.phone || ''}
                    onChange={e => setNewClient(c => ({ ...c, phone: e.target.value }))}
                    className="input"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowNewClientForm(false)}
                      className="btn-secondary flex-1"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleAddNewClient}
                      className="btn-primary flex-1"
                      disabled={!newClient.name || !newClient.email}
                    >
                      Add Client
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Line Items */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Line Items</h2>
                {state.services.length > 0 && (
                  <div className="relative">
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          handleAddService(e.target.value);
                          e.target.value = '';
                        }
                      }}
                      className="input pr-8 text-sm"
                    >
                      <option value="">Add from library...</option>
                      {state.services.map(service => (
                        <option key={service.id} value={service.id}>
                          {service.name} - {formatCurrency(service.unitPrice)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="p-4 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-12 gap-3">
                      <div className="col-span-12 lg:col-span-5">
                        <label className="label">Description *</label>
                        <input
                          type="text"
                          {...register(`lines.${index}.description`, { required: true })}
                          className="input"
                          placeholder="Service or product name"
                        />
                      </div>
                      <div className="col-span-4 lg:col-span-2">
                        <label className="label">Quantity</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          {...register(`lines.${index}.quantity`)}
                          className="input"
                        />
                      </div>
                      <div className="col-span-4 lg:col-span-2">
                        <label className="label">Unit Price</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          {...register(`lines.${index}.unitPrice`)}
                          className="input"
                        />
                      </div>
                      <div className="col-span-3 lg:col-span-2">
                        <label className="label">Tax %</label>
                        <select {...register(`lines.${index}.taxRate`)} className="input">
                          <option value="0">0%</option>
                          <option value="5">5%</option>
                          <option value="10">10%</option>
                          <option value="20">20%</option>
                        </select>
                      </div>
                      <div className="col-span-1 flex items-end justify-center">
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          disabled={fields.length === 1}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-3">
                      <input
                        type="text"
                        {...register(`lines.${index}.details`)}
                        className="input text-sm"
                        placeholder="Additional details (optional)"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => append({ description: '', quantity: 1, unitPrice: 0, unit: 'unit', taxRate: 0, order: fields.length })}
                className="mt-4 w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-primary-400 hover:text-primary-600 transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Line Item
              </button>
            </div>

            {/* Additional Info */}
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Additional Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="label">Valid Until</label>
                  <input
                    type="date"
                    {...register('validUntil')}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Notes (visible on quote)</label>
                  <textarea
                    {...register('notes')}
                    className="input"
                    rows={2}
                    placeholder="Any notes for the client..."
                  />
                </div>
                <div>
                  <label className="label">Terms & Conditions</label>
                  <textarea
                    {...register('terms')}
                    className="input"
                    rows={3}
                    placeholder="Payment terms, warranty, etc."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Summary Sidebar */}
          <div className="space-y-6">
            <div className="card p-6 sticky top-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Summary</h2>

              {selectedClient && (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <p className="font-medium text-gray-900">{selectedClient.name}</p>
                  <p className="text-sm text-gray-500">{selectedClient.email}</p>
                </div>
              )}

              <div className="space-y-2">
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

              <div className="mt-6 space-y-3">
                <button
                  type="submit"
                  className="btn-primary w-full"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isEditing ? 'Save Changes' : 'Create Quote'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
