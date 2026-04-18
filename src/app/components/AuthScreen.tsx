import { useState } from 'react';
import { motion } from 'motion/react';
import { User, Mail, Lock, Phone, MapPin, Loader2 } from 'lucide-react';
import { toast } from 'sonner'; // Assuming you have sonner installed for alerts
import API_BASE_URL from '../../config';

interface AuthScreenProps {
  onLogin: (user: UserData) => void;
}

export interface UserData {
  _id?: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  credits: number;
  token?: string;
  donationHistory: any[]; // We will fetch this later
  addresses?: {
    _id: string;
    label: string;
    street: string;
    city: string;
    zip: string;
  }[];
}

export function AuthScreen({ onLogin }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false); // Loading state
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    location: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // 1. Determine the URL (Login vs Register)
    const url = isLogin 
      ? `${API_BASE_URL}/api/users/login`
      : `${API_BASE_URL}/api/users`;

    try {
      // 2. Send Data to Backend
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      // 3. Success! Save to LocalStorage
      localStorage.setItem('userInfo', JSON.stringify(data));
      
      // 4. Update App State (Add empty history for now)
      onLogin({ ...data, donationHistory: [] });
      toast.success(isLogin ? 'Welcome back!' : 'Account created successfully!');

    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 
            className="text-6xl font-bold text-gray-900 mb-2"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            MedDrop
          </h1>
          <p 
            className="text-gray-600 text-lg"
            style={{ fontFamily: 'var(--font-sans)' }}
          >
            {isLogin ? 'Welcome back!' : 'Create your account'}
          </p>
        </div>

        {/* Form */}
        <motion.div
          className="bg-white rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.08)] p-8"
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0D9488]" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-0 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0D9488] focus:outline-none transition-all"
                    placeholder="Rajesh Chatterjee"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0D9488]" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-0 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0D9488] focus:outline-none transition-all"
                  placeholder="your.email@example.com"
                />
              </div>
            </div>

            {!isLogin && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0D9488]" />
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-0 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0D9488] focus:outline-none transition-all"
                      placeholder="+91 98300 12345"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0D9488]" />
                    <input
                      type="text"
                      required
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-0 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0D9488] focus:outline-none transition-all"
                      placeholder="Salt Lake, Kolkata"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0D9488]" />
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-0 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0D9488] focus:outline-none transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={isLoading}
              className="w-full text-white py-4 px-6 rounded-xl font-semibold relative overflow-hidden group disabled:opacity-70"
              style={{
                background: 'linear-gradient(135deg, #0D9488 0%, #14B8A6 100%)',
                boxShadow: '0 12px 40px rgba(13, 148, 136, 0.25)',
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="animate-spin" /> Processing...
                </span>
              ) : (
                <span className="relative z-10">{isLogin ? 'Login' : 'Sign Up'}</span>
              )}
            </motion.button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-[#0D9488] font-medium hover:underline"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Login'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}