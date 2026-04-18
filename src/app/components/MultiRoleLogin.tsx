import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Mail, Lock, User, Phone, MapPin, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import API_BASE_URL from '../../config';

type LoginRole = 'customer' | 'pharmacist' | 'admin';

export function MultiRoleLogin() {
  const navigate = useNavigate();
  const [activeRole, setActiveRole] = useState<LoginRole>('customer');
  const [isLogin, setIsLogin] = useState(true); // Toggle between Login/Signup
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    location: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // 1. Determine URL based on mode
    const url = isLogin 
      ? `${API_BASE_URL}/api/users/login` 
      : `${API_BASE_URL}/api/users`;

    try {
      // 2. Prepare data (Add role if signing up)
      const bodyData = isLogin 
        ? { email: formData.email, password: formData.password } 
        : { ...formData, role: activeRole };

      // 3. Send Request
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      // 4. Success! Save Token & Redirect
      localStorage.setItem('userInfo', JSON.stringify(data));
      toast.success(isLogin ? `Welcome back, ${data.name}!` : 'Account created successfully!');

      // Redirect based on Role
      if (data.role === 'pharmacist') {
        navigate('/pharmacist-dashboard');
      } else if (data.role === 'admin') {
        navigate('/admin-dashboard');
      } else {
        navigate('/app');
      }

    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: 'customer' as LoginRole, label: 'Customer' },
    { id: 'pharmacist' as LoginRole, label: 'Pharmacist' },
    { id: 'admin' as LoginRole, label: 'Admin' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-teal-corners">
      <motion.div 
        className="w-full max-w-5xl bg-white rounded-3xl overflow-hidden"
        style={{ boxShadow: '0 20px 60px rgba(0, 0, 0, 0.08)' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex flex-col md:flex-row min-h-[600px]">
          
          {/* Left Sidebar - Tabs */}
          <div className="md:w-64 bg-gradient-to-b from-[#0D9488] to-[#14B8A6] p-8 flex flex-col">
            <div className="mb-12">
              <h1 className="text-white font-semibold text-3xl font-serif">MedDrop</h1>
              <p className="text-white/80 text-sm mt-2">Secure Access Portal</p>
            </div>
            
            <nav className="flex-1 space-y-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveRole(tab.id)}
                  className={`w-full text-left px-6 py-4 rounded-xl transition-all duration-200 ${
                    activeRole === tab.id
                      ? 'bg-white text-[#0D9488] font-semibold shadow-lg'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Right Content Area - Dynamic Form */}
          <div className="flex-1 p-8 md:p-12 flex items-center justify-center overflow-y-auto">
            <div className="w-full max-w-md">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2 font-serif">
                  {isLogin ? 'Welcome Back' : `Join as ${activeRole.charAt(0).toUpperCase() + activeRole.slice(1)}`}
                </h2>
                <p className="text-gray-600">
                  {isLogin ? 'Please enter your details to login.' : 'Fill in the form to create your account.'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                
                {/* SIGN UP ONLY FIELDS */}
                {!isLogin && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0D9488]" />
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-[#0D9488]"
                          placeholder="Your Name"
                          required={!isLogin}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0D9488]" />
                        <input
                          type="text"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-[#0D9488]"
                          placeholder="+91 98765 43210"
                          required={!isLogin}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0D9488]" />
                        <input
                          type="text"
                          name="location"
                          value={formData.location}
                          onChange={handleInputChange}
                          className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-[#0D9488]"
                          placeholder="City, State"
                          required={!isLogin}
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* COMMON FIELDS */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0D9488]" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-[#0D9488]"
                      placeholder="name@example.com"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0D9488]" />
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-[#0D9488]"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                <motion.button
                  type="submit"
                  disabled={isLoading}
                  className="w-full text-white py-4 px-6 rounded-xl font-semibold relative overflow-hidden group disabled:opacity-70"
                  style={{ background: 'linear-gradient(135deg, #0D9488 0%, #14B8A6 100%)' }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="animate-spin" /> Processing...
                    </span>
                  ) : (
                    <span className="relative z-10">{isLogin ? 'Login' : 'Create Account'}</span>
                  )}
                </motion.button>
              </form>

              <div className="mt-6 text-center">
                <button
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-[#0D9488] font-medium hover:underline"
                >
                  {isLogin 
                    ? "Don't have an account? Sign up" 
                    : "Already have an account? Login"}
                </button>
              </div>

            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}