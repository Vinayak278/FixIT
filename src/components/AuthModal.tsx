import { FormEvent, useState } from 'react';
import { X, Mail, Lock, User, Phone, MapPin, Briefcase } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'login' | 'signup';
  onModeChange: (mode: 'login' | 'signup') => void;
  onLogin: (
    userType: 'user' | 'worker',
    user?: {
      id?: number;
      name?: string;
      email?: string;
      role?: string;
      phone?: string;
      address?: string;
      profession?: string;
      avatar_url?: string;
      experience?: string;
      hourly_rate?: string;
      location?: string;
      specializations?: string[];
      certifications?: string[];
      notification_prefs?: { email?: boolean; sms?: boolean; whatsapp?: boolean };
    }
  ) => void;
}

export function AuthModal({ isOpen, onClose, mode, onModeChange, onLogin }: AuthModalProps) {
  const [userType, setUserType] = useState<'user' | 'worker'>('user');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    address: '',
    profession: '',
  });
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setIsSubmitting(true);

    // Client-side validation
    if (mode === 'signup') {
      if (!formData.name.trim()) {
        setMessage('Name is required');
        setIsSubmitting(false);
        return;
      }
      if (!formData.email.trim()) {
        setMessage('Email is required');
        setIsSubmitting(false);
        return;
      }
      if (!formData.password.trim()) {
        setMessage('Password is required');
        setIsSubmitting(false);
        return;
      }
      if (userType === 'user' && !formData.phone.trim()) {
        setMessage('Phone number is required');
        setIsSubmitting(false);
        return;
      }
      if (userType === 'user' && !formData.address.trim()) {
        setMessage('Address is required');
        setIsSubmitting(false);
        return;
      }
      if (userType === 'worker' && !formData.profession.trim()) {
        setMessage('Profession is required');
        setIsSubmitting(false);
        return;
      }
    } else {
      if (!formData.email.trim()) {
        setMessage('Email is required');
        setIsSubmitting(false);
        return;
      }
      if (!formData.password.trim()) {
        setMessage('Password is required');
        setIsSubmitting(false);
        return;
      }
    }

    try {
      const endpoint = mode === 'signup' ? 'http://localhost:5000/signup' : 'http://localhost:5000/login';
      const payload = mode === 'signup'
        ? { ...formData, role: userType }
        : { email: formData.email, password: formData.password };

      console.log('Sending request to:', endpoint, payload); // Debug log

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const text = await response.text();
      const isJson = response.headers.get('content-type')?.includes('application/json');
      const data = isJson ? JSON.parse(text) : text;

      console.log('Response:', response.status, data); // Debug log

      if (!response.ok) {
        const errorMessage = typeof data === 'string' ? data : (data?.error ?? 'Unable to complete request');
        throw new Error(errorMessage);
      }

      if (mode === 'login') {
        if (!data || typeof data !== 'object' || !('email' in data)) {
          throw new Error(typeof data === 'string' ? data : 'Login failed');
        }
        onLogin(data.role === 'worker' ? 'worker' : 'user', data);
      } else {
        if (!data || typeof data !== 'object' || !('id' in data)) {
          throw new Error('Signup failed');
        }
        onLogin(userType, data);
      }
      onClose();
    } catch (error) {
      console.error('Request error:', error); // Debug log
      setMessage(error instanceof Error ? error.message : 'Request failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200 transition-colors">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 px-8 py-6 rounded-t-3xl flex items-center justify-between transition-colors">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {mode === 'login' ? 'Sign in to continue' : 'Join FixIT today'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        <div className="px-8 py-6">
          {/* User Type Selector */}
          <div className="grid grid-cols-2 gap-3 mb-8 p-1.5 bg-gray-100 dark:bg-gray-700 rounded-2xl">
            <button
              onClick={() => setUserType('user')}
              className={`py-3 rounded-xl font-medium transition-all ${
                userType === 'user'
                  ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <User className="w-4 h-4 inline mr-2" />
              Customer
            </button>
            <button
              onClick={() => setUserType('worker')}
              className={`py-3 rounded-xl font-medium transition-all ${
                userType === 'worker'
                  ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Briefcase className="w-4 h-4 inline mr-2" />
              Professional
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === 'signup' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500"
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500"
                    placeholder="+91 98765 43210"
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  placeholder="Enter password"
                  required
                />
              </div>
            </div>

            {mode === 'signup' && userType === 'user' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Address
                </label>
                <div className="relative">
                  <MapPin className="w-5 h-5 text-gray-400 absolute left-4 top-4" />
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    rows={3}
                    className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                    placeholder="Enter your complete address"
                    required
                  />
                </div>
              </div>
            )}

            {mode === 'signup' && userType === 'worker' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Profession
                </label>
                <div className="relative">
                  <Briefcase className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <select
                    value={formData.profession}
                    onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
                    className="w-full pl-12 pr-4 py-3.5 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none bg-white dark:bg-gray-700 dark:text-gray-300"
                    required
                  >
                    <option value="">Select your profession</option>
                    <option value="electrician">Electrician</option>
                    <option value="plumber">Plumber</option>
                    <option value="mechanic">Mechanic</option>
                    <option value="carpenter">Carpenter</option>
                    <option value="painter">Painter</option>
                    <option value="cleaning">Cleaning</option>
                    <option value="pest control">Pest Control</option>
                    <option value="ac repair">AC Repair</option>
                    <option value="appliance repair">Appliance Repair</option>
                    <option value="waste management">Waste Management</option>
                  </select>
                </div>
              </div>
            )}

            {message && (
              <p className="text-sm text-red-600 dark:text-red-400 mt-2">{message}</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-4 rounded-xl transition-all font-semibold text-lg ${
                isSubmitting
                  ? 'bg-blue-400 text-white cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:shadow-lg hover:shadow-blue-600/30'
              }`}
            >
              {isSubmitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => onModeChange(mode === 'login' ? 'signup' : 'login')}
              className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 transition-colors"
            >
              {mode === 'login' ? (
                <>
                  Don't have an account?{' '}
                  <span className="font-semibold text-blue-600">Sign up</span>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <span className="font-semibold text-blue-600">Sign in</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
