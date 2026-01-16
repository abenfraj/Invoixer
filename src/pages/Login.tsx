import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { FileText, ArrowRight } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useApp } from '../contexts/AppContext';
import type { User } from '../types';

interface OnboardingData {
  email: string;
  companyName: string;
  address: string;
  zipCode: string;
  city: string;
  phone: string;
  isSoleProprietor: boolean;
}

export default function Login() {
  const navigate = useNavigate();
  const { setUser } = useApp();
  const [step, setStep] = useState(1);
  const { register, handleSubmit, formState: { errors } } = useForm<OnboardingData>({
    defaultValues: {
      isSoleProprietor: false,
    },
  });

  const onSubmit = (data: OnboardingData) => {
    if (step === 1) {
      setStep(2);
      return;
    }

    const newUser: User = {
      id: uuidv4(),
      email: data.email,
      companyName: data.companyName,
      address: data.address,
      zipCode: data.zipCode,
      city: data.city,
      phone: data.phone,
      isSoleProprietor: data.isSoleProprietor,
      termsAndConditions: 'Payment due within 30 days of invoice date. Quote valid for 30 days from issue date.',
      createdAt: new Date().toISOString(),
    };

    setUser(newUser);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
              <FileText className="w-7 h-7 text-primary-600" />
            </div>
            <span className="text-3xl font-bold text-white">Invoixer</span>
          </div>
          <p className="text-primary-100">
            Professional quote generator for freelancers and small businesses
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step >= 1 ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                1
              </div>
              <div className={`flex-1 h-1 rounded ${step >= 2 ? 'bg-primary-600' : 'bg-gray-200'}`} />
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step >= 2 ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                2
              </div>
            </div>
            <h2 className="text-xl font-semibold text-gray-900">
              {step === 1 ? 'Welcome! Let\'s get started' : 'Business details'}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {step === 1 ? 'Enter your email and company name' : 'Enter your business address'}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {step === 1 && (
              <>
                <div>
                  <label className="label">Email address</label>
                  <input
                    type="email"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address',
                      },
                    })}
                    className="input"
                    placeholder="you@company.com"
                  />
                  {errors.email && (
                    <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label className="label">Company name</label>
                  <input
                    type="text"
                    {...register('companyName', { required: 'Company name is required' })}
                    className="input"
                    placeholder="Your Company LLC"
                  />
                  {errors.companyName && (
                    <p className="text-sm text-red-600 mt-1">{errors.companyName.message}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2">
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
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <label className="label">Street address</label>
                  <input
                    type="text"
                    {...register('address', { required: 'Address is required' })}
                    className="input"
                    placeholder="123 Main Street"
                  />
                  {errors.address && (
                    <p className="text-sm text-red-600 mt-1">{errors.address.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">ZIP code</label>
                    <input
                      type="text"
                      {...register('zipCode', { required: 'ZIP code is required' })}
                      className="input"
                      placeholder="10001"
                    />
                    {errors.zipCode && (
                      <p className="text-sm text-red-600 mt-1">{errors.zipCode.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="label">City</label>
                    <input
                      type="text"
                      {...register('city', { required: 'City is required' })}
                      className="input"
                      placeholder="New York"
                    />
                    {errors.city && (
                      <p className="text-sm text-red-600 mt-1">{errors.city.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="label">Phone number</label>
                  <input
                    type="tel"
                    {...register('phone', { required: 'Phone is required' })}
                    className="input"
                    placeholder="(555) 123-4567"
                  />
                  {errors.phone && (
                    <p className="text-sm text-red-600 mt-1">{errors.phone.message}</p>
                  )}
                </div>
              </>
            )}

            <div className="pt-4 flex gap-3">
              {step === 2 && (
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn-secondary flex-1"
                >
                  Back
                </button>
              )}
              <button type="submit" className="btn-primary flex-1">
                {step === 1 ? 'Continue' : 'Get started'}
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </div>
          </form>
        </div>

        <p className="text-center text-primary-100 text-sm mt-6">
          Your data is stored locally in your browser.
        </p>
      </div>
    </div>
  );
}
