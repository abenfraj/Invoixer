import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Briefcase,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import type { Service, ServiceFormData } from '../types';
import { formatCurrency, getUnitLabel } from '../utils/calculations';

const unitOptions = [
  { value: 'unit', label: 'Unit' },
  { value: 'hour', label: 'Hour' },
  { value: 'day', label: 'Day' },
  { value: 'sqft', label: 'Square Foot' },
  { value: 'sqm', label: 'Square Meter' },
  { value: 'flat', label: 'Flat Rate' },
];

const taxRateOptions = [
  { value: 0, label: 'No tax (0%)' },
  { value: 5, label: '5%' },
  { value: 10, label: '10%' },
  { value: 20, label: '20%' },
];

export default function Services() {
  const { state, addService, updateService, deleteService } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ServiceFormData>();

  const filteredServices = state.services.filter(
    (service) =>
      service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (service.category?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const openModal = (service?: Service) => {
    if (service) {
      setEditingService(service);
      reset(service);
    } else {
      setEditingService(null);
      reset({
        name: '',
        description: '',
        unitPrice: 0,
        unit: 'hour',
        taxRate: 0,
        category: '',
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingService(null);
    reset();
  };

  const onSubmit = (data: ServiceFormData) => {
    const formattedData = {
      ...data,
      unitPrice: Number(data.unitPrice),
      taxRate: Number(data.taxRate) as Service['taxRate'],
    };

    if (editingService) {
      updateService(editingService.id, formattedData);
    } else {
      addService(formattedData);
    }
    closeModal();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      deleteService(id);
    }
  };

  // Group services by category
  const servicesByCategory = filteredServices.reduce((acc, service) => {
    const category = service.category || 'Uncategorized';
    if (!acc[category]) acc[category] = [];
    acc[category].push(service);
    return acc;
  }, {} as Record<string, Service[]>);

  return (
    <div className="p-4 lg:p-8 pt-16 lg:pt-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Services</h1>
          <p className="text-gray-500 mt-1">
            {state.services.length} {state.services.length === 1 ? 'service' : 'services'} in your library
          </p>
        </div>
        <button onClick={() => openModal()} className="btn-primary">
          <Plus className="w-5 h-5 mr-2" />
          Add Service
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search services..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input pl-10"
        />
      </div>

      {/* Services List */}
      {filteredServices.length === 0 ? (
        <div className="card p-12 text-center">
          <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">No services found</h3>
          <p className="text-gray-500 mb-4">
            {searchQuery ? 'Try a different search term' : 'Add your first service to get started'}
          </p>
          {!searchQuery && (
            <button onClick={() => openModal()} className="btn-primary">
              <Plus className="w-5 h-5 mr-2" />
              Add Service
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(servicesByCategory).map(([category, services]) => (
            <div key={category}>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                {category}
              </h2>
              <div className="card divide-y divide-gray-200">
                {services.map((service) => (
                  <div key={service.id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Briefcase className="w-5 h-5 text-purple-600" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-medium text-gray-900 truncate">{service.name}</h3>
                            {service.description && (
                              <p className="text-sm text-gray-500 truncate">{service.description}</p>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 ml-4">
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">
                            {formatCurrency(service.unitPrice)}
                          </p>
                          <p className="text-sm text-gray-500">
                            per {getUnitLabel(service.unit)}
                            {service.taxRate > 0 && ` • ${service.taxRate}% tax`}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openModal(service)}
                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(service.id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={closeModal} />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingService ? 'Edit Service' : 'Add Service'}
              </h2>
              <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
              <div>
                <label className="label">Name *</label>
                <input
                  type="text"
                  {...register('name', { required: 'Name is required' })}
                  className="input"
                  placeholder="Web Development"
                />
                {errors.name && (
                  <p className="text-sm text-red-600 mt-1">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="label">Description (optional)</label>
                <textarea
                  {...register('description')}
                  className="input"
                  rows={2}
                  placeholder="Brief description of the service..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Unit Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    {...register('unitPrice', {
                      required: 'Price is required',
                      min: { value: 0, message: 'Price must be positive' },
                    })}
                    className="input"
                    placeholder="100.00"
                  />
                  {errors.unitPrice && (
                    <p className="text-sm text-red-600 mt-1">{errors.unitPrice.message}</p>
                  )}
                </div>
                <div>
                  <label className="label">Unit *</label>
                  <select {...register('unit')} className="input">
                    {unitOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Tax Rate</label>
                  <select {...register('taxRate')} className="input">
                    {taxRateOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Category (optional)</label>
                  <input
                    type="text"
                    {...register('category')}
                    className="input"
                    placeholder="Development"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={closeModal} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  {editingService ? 'Save Changes' : 'Add Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
