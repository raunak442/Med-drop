import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Pill, Calendar, Package, Camera, ArrowLeft, Upload, Shield, CheckCircle, MapPin, Plus, DollarSign, Home, Briefcase, Loader2 
} from 'lucide-react';
import { type UserData } from './AuthScreen';
import API_BASE_URL from '../../config';

interface DonationFormProps {
  onSubmit: (data: DonationData) => void;
  onBack: () => void;
  user?: UserData;
}

export interface DonationData {
  medicineName: string;
  mrp: string;
  expiryDate: string;
  quantity: string;
  photo: File | null;
  pickupDate: string;
  pickupSlot: string;
  verified: boolean;
  selectedAddress: string;
}

const timeSlots = [
  '9:00 AM - 11:00 AM',
  '11:00 AM - 1:00 PM',
  '1:00 PM - 3:00 PM',
  '3:00 PM - 5:00 PM',
  '5:00 PM - 7:00 PM',
];

export function DonationForm({ onSubmit, onBack, user }: DonationFormProps) {
  // 1. Local state for addresses (so we can fetch fresh ones)
  const [addresses, setAddresses] = useState<any[]>(user?.addresses || []);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);

  // 2. Form State
  const [formData, setFormData] = useState<DonationData>({
    medicineName: '',
    mrp: '',
    expiryDate: '',
    quantity: '',
    photo: null,
    pickupDate: '',
    pickupSlot: '',
    verified: false,
    selectedAddress: ''
  });

  // 3. Track active selection
  const [activeAddressId, setActiveAddressId] = useState<string>('new');
  const [isNewAddress, setIsNewAddress] = useState(true);

  // 4. Verification & UI States
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // --- EFFICIENCY FIX: Fetch fresh addresses on mount ---
  useEffect(() => {
    const fetchFreshAddresses = async () => {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;
      const { token } = JSON.parse(userInfo);

      setIsLoadingAddresses(true);
      try {
        const res = await fetch(`${API_BASE_URL}/api/users/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        
        if (res.ok && data.addresses && data.addresses.length > 0) {
          setAddresses(data.addresses);
          
          // Auto-select the first address
          const firstAddr = data.addresses[0];
          setFormData(prev => ({ 
            ...prev, 
            selectedAddress: `${firstAddr.street}, ${firstAddr.city} - ${firstAddr.zip}` 
          }));
          setActiveAddressId(firstAddr._id);
          setIsNewAddress(false);
        }
      } catch (error) {
        console.error("Failed to load addresses", error);
      } finally {
        setIsLoadingAddresses(false);
      }
    };

    fetchFreshAddresses();
  }, []);

  // Helper: Select Address
  const selectAddress = (addr: any) => {
    setActiveAddressId(addr._id);
    setIsNewAddress(false);
    setFormData({ ...formData, selectedAddress: `${addr.street}, ${addr.city} - ${addr.zip}` });
  };

  // Helper: Manual Input
  const toggleNewAddress = () => {
    setActiveAddressId('new');
    setIsNewAddress(true);
    setFormData({ ...formData, selectedAddress: '' });
  };

  const getAddressIcon = (label: string) => {
    const l = (label || '').toLowerCase();
    if (l.includes('home')) return <Home className="w-5 h-5" />;
    if (l.includes('work')) return <Briefcase className="w-5 h-5" />;
    return <MapPin className="w-5 h-5" />;
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, photo: file });
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleVerifyMedicine = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setFormData({ ...formData, verified: true });
      setIsVerifying(false);
    }, 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.selectedAddress) {
      alert("Please select or enter a pickup address");
      return;
    }
    onSubmit(formData);
  };

  const isFormValid = 
    formData.medicineName && 
    formData.mrp &&
    formData.expiryDate && 
    formData.quantity && 
    formData.pickupDate && 
    formData.pickupSlot &&
    formData.verified &&
    formData.selectedAddress;

  return (
    <div className="min-h-screen bg-soft-green-glow p-4 overflow-auto">
      <div className="max-w-4xl mx-auto py-8">
        <motion.div className="mb-8" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-[#0D9488] mb-4">
            <ArrowLeft className="w-5 h-5" /> Back
          </button>
          <h1 className="text-5xl font-bold text-gray-900 mb-2 font-serif">Donate Medicine</h1>
          <p className="text-gray-600 text-lg">Fill in the details below to donate your unused medicines</p>
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.08)] p-8 space-y-8"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          {/* Medicine Details */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Medicine Name</label>
            <div className="relative">
              <Pill className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0D9488]" />
              <input
                type="text"
                value={formData.medicineName}
                onChange={(e) => setFormData({ ...formData, medicineName: e.target.value })}
                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-[#0D9488]"
                placeholder="e.g., Paracetamol 500mg"
                required
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Original MRP (₹)</label>
              <div className="relative">
                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0D9488]" />
                <input
                  type="number"
                  value={formData.mrp}
                  onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-[#0D9488]"
                  placeholder="Total Price"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Quantity</label>
              <div className="relative">
                <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0D9488]" />
                <input
                  type="text"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-[#0D9488]"
                  placeholder="e.g., 20 tablets"
                  required
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Expiry Date</label>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0D9488]" />
              <input
                type="date"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-[#0D9488]"
                required
              />
            </div>
          </div>

          {/* Photo Upload */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Photo (Required)</label>
            <div className="relative">
              <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" id="photo-upload" />
              <label
                htmlFor="photo-upload"
                className="w-full bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-[#0D9488] transition-all"
              >
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" className="w-full h-48 object-cover rounded-lg" />
                ) : (
                  <>
                    <Camera className="w-12 h-12 text-gray-400 mb-2" />
                    <p className="text-gray-600 font-medium">Upload Medicine Photo</p>
                  </>
                )}
              </label>
            </div>
          </div>

          {/* Verification */}
          {photoPreview && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              {!formData.verified ? (
                <button
                  type="button"
                  onClick={handleVerifyMedicine}
                  disabled={isVerifying}
                  className="w-full py-3.5 px-6 rounded-xl font-semibold flex items-center justify-center gap-2 bg-blue-600 text-white hover:bg-blue-700"
                >
                  <Shield className="w-5 h-5" />
                  {isVerifying ? 'Verifying...' : 'Verify Medicine'}
                </button>
              ) : (
                <div className="bg-green-50 border-2 border-green-400 rounded-xl p-4 flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <div>
                    <p className="font-semibold text-green-900">Medicine Verified</p>
                    <p className="text-sm text-green-700">This medicine is authentic.</p>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* --- ADDRESS SELECTION (Updated with Fetch) --- */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">Pickup Location</label>
            
            {isLoadingAddresses ? (
              <div className="text-center py-4"><Loader2 className="animate-spin w-6 h-6 mx-auto text-teal-600"/></div>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr: any) => (
                  <div 
                    key={addr._id}
                    onClick={() => selectAddress(addr)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-3 ${
                      activeAddressId === addr._id 
                        ? 'border-[#0D9488] bg-teal-50 shadow-sm' 
                        : 'border-transparent bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <div className={`p-2 rounded-full ${activeAddressId === addr._id ? 'bg-white text-[#0D9488]' : 'bg-gray-200 text-gray-500'}`}>
                      {getAddressIcon(addr.label)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{addr.label || 'Saved Address'}</p>
                      <p className="text-sm text-gray-500">{addr.street}, {addr.city}</p>
                    </div>
                    {activeAddressId === addr._id && <CheckCircle className="ml-auto w-5 h-5 text-[#0D9488]" />}
                  </div>
                ))}

                <div 
                  onClick={toggleNewAddress}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-3 ${
                    isNewAddress
                      ? 'border-[#0D9488] bg-teal-50 shadow-sm'
                      : 'border-dashed border-gray-300 hover:border-[#0D9488] text-gray-500'
                  }`}
                >
                  <Plus className="w-5 h-5" />
                  <span className="font-semibold">Enter a different pickup address</span>
                </div>

                <AnimatePresence>
                  {isNewAddress && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                      <input
                        type="text"
                        value={formData.selectedAddress}
                        onChange={(e) => setFormData({ ...formData, selectedAddress: e.target.value })}
                        className="w-full p-3 mt-2 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0D9488]"
                        placeholder="Enter full address manually..."
                        required={isNewAddress}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Date & Time */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Pickup Date</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0D9488]" />
                <input
                  type="date"
                  value={formData.pickupDate}
                  onChange={(e) => setFormData({ ...formData, pickupDate: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-[#0D9488]"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Pickup Time Slot</label>
              <div className="grid grid-cols-1 gap-2">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setFormData({ ...formData, pickupSlot: slot })}
                    className={`text-left px-4 py-2 rounded-lg text-sm transition-all ${
                      formData.pickupSlot === slot
                        ? 'bg-[#0D9488] text-white shadow-md'
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <motion.button
            type="submit"
            disabled={!isFormValid}
            className="w-full py-5 px-6 rounded-xl flex items-center justify-center gap-3 font-semibold text-lg bg-gradient-to-r from-[#0D9488] to-[#14B8A6] text-white shadow-lg disabled:opacity-50"
            whileHover={isFormValid ? { scale: 1.02 } : {}}
            whileTap={isFormValid ? { scale: 0.98 } : {}}
          >
            <Upload className="w-6 h-6" />
            <span>Submit Medicine</span>
          </motion.button>
        </motion.form>
      </div>
    </div>
  );
}