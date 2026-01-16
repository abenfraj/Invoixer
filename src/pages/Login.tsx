import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Sparkles, ArrowRight, ArrowLeft, CheckCircle2, FileText, Users, TrendingUp } from 'lucide-react';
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

const features = [
  { icon: FileText, text: 'Create professional quotes in under 2 minutes' },
  { icon: Users, text: 'Manage clients and services effortlessly' },
  { icon: TrendingUp, text: 'Track conversion rates and revenue' },
];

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
    <div className="min-h-screen flex">
      {/* Left Panel - Decorative */}
      <div
        className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #312e81 0%, #1e1b4b 50%, #0f0d24 100%)',
        }}
      >
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-0 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-white/5 rounded-full" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-white/5 rounded-full" />
        </div>

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-2xl font-bold text-white">Invoixer</span>
            <p className="text-sm text-indigo-300">Quote Generator</p>
          </div>
        </div>

        {/* Features */}
        <div className="relative z-10 space-y-8">
          <h1 className="text-4xl font-bold text-white leading-tight">
            Win more clients with<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-300">
              professional quotes
            </span>
          </h1>
          <div className="space-y-4">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
                  <feature.icon className="w-5 h-5 text-indigo-300" />
                </div>
                <p className="text-indigo-100">{feature.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="relative z-10 text-sm text-indigo-300/60">
          Trusted by 10,000+ freelancers and small businesses
        </p>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 bg-gray-50">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-gray-900">Invoixer</span>
            </div>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center gap-3 mb-8">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold transition-all ${
              step >= 1 ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              {step > 1 ? <CheckCircle2 className="w-5 h-5" /> : '1'}
            </div>
            <div className={`flex-1 h-1 rounded-full transition-all ${
              step >= 2 ? 'bg-indigo-600' : 'bg-gray-200'
            }`} />
            <div className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold transition-all ${
              step >= 2 ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              2
            </div>
          </div>

          {/* Form Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900">
              {step === 1 ? 'Welcome! Let\'s get started' : 'Almost there!'}
            </h2>
            <p className="text-gray-500 mt-2">
              {step === 1
                ? 'Enter your email and company name to begin'
                : 'Add your business address to complete setup'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
                    autoFocus
                  />
                  {errors.email && (
                    <p className="text-sm text-red-600 mt-1.5">{errors.email.message}</p>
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
                    <p className="text-sm text-red-600 mt-1.5">{errors.companyName.message}</p>
                  )}
                </div>

                <div className="flex items-center gap-3 p-4 bg-gray-100 rounded-xl">
                  <input
                    type="checkbox"
                    {...register('isSoleProprietor')}
                    id="isSoleProprietor"
                    className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="isSoleProprietor" className="text-sm text-gray-700">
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
                    autoFocus
                  />
                  {errors.address && (
                    <p className="text-sm text-red-600 mt-1.5">{errors.address.message}</p>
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
                      <p className="text-sm text-red-600 mt-1.5">{errors.zipCode.message}</p>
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
                      <p className="text-sm text-red-600 mt-1.5">{errors.city.message}</p>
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
                    <p className="text-sm text-red-600 mt-1.5">{errors.phone.message}</p>
                  )}
                </div>
              </>
            )}

            <div className="pt-4 flex gap-3">
              {step === 2 && (
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn-secondary"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
              )}
              <button type="submit" className="btn-primary flex-1">
                {step === 1 ? 'Continue' : 'Get started'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          <p className="text-center text-gray-400 text-sm mt-8">
            Your data is stored locally in your browser. No account needed.
          </p>
        </div>
      </div>
    </div>
  );
}
