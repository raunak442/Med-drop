import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import {
  ArrowLeft, MapPin, CreditCard, Wallet, CheckCircle, 
  Plus, Home, Briefcase, Loader2, X,
  Coins,
} from 'lucide-react';
import { type CartItem } from './PurchaseScreen';
import API_BASE_URL from '../../config';

interface CheckoutPageProps {
  cart: CartItem[];
  user: any; 
  onBack: () => void;
  onOrderSuccess: () => void;
  onUpdateUser: (user: any) => void;
}

export function CheckoutPage({ 
  cart, 
  user, 
  onBack, 
  onOrderSuccess, 
  onUpdateUser 
}: CheckoutPageProps) {
  const [step, setStep] = useState<'address' | 'payment' | 'review'>('address');
  
  // 1. Local State for Addresses (fetched fresh)
  const [addresses, setAddresses] = useState<any[]>(user?.addresses || []);
  const [loadingAddresses, setLoadingAddresses] = useState(false);

  // 2. Selection State
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  
  const [selectedPayment, setSelectedPayment] = useState('cod');
  const [isProcessing, setIsProcessing] = useState(false);

  // 3. Add Address Form State
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    street: '',
    city: '',
    state: '',
    zip: ''
  });

  // --- EFFICIENCY FIX: Fetch fresh addresses on mount ---
  useEffect(() => {
    const fetchFreshAddresses = async () => {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;
      const { token } = JSON.parse(userInfo);

      setLoadingAddresses(true);
      try {
        const res = await fetch(`${API_BASE_URL}/api/users/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        
        if (res.ok && data.addresses) {
          setAddresses(data.addresses);
          // Auto-select first address if none selected yet
          if (data.addresses.length > 0 && !selectedAddressId) {
            setSelectedAddressId(data.addresses[0]._id);
          }
        }
      } catch (error) {
        console.error("Failed to load addresses", error);
      } finally {
        setLoadingAddresses(false);
      }
    };

    fetchFreshAddresses();
  }, []);
  const [useCredits, setUseCredits] = useState(false);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.cartQuantity, 0);
  const deliveryFee = subtotal > 500 ? 0 : 40;
  const orderTotal = subtotal + deliveryFee;

  // Rule: Min order ₹149, Max 30% of total
const canUseCredits = orderTotal >= 149;
const maxCreditsAllowed = canUseCredits ? Math.floor(orderTotal * 0.3) : 0;
const actualCreditsToUse = Math.min(user.credits || 0, maxCreditsAllowed);

// Final amount the user has to pay
const finalAmount = useCredits ? (orderTotal - actualCreditsToUse) : orderTotal;
  // --- API: Save New Address ---
  const handleSaveAddress = async () => {
    if (!newAddress.street || !newAddress.city || !newAddress.zip) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsProcessing(true);
    const userInfo = localStorage.getItem('userInfo');
    const { token } = JSON.parse(userInfo || '{}');

    // Create the updated list (Existing + New)
    const updatedAddresses = [
      ...addresses,
      { ...newAddress } // Backend schema: label, street, city, state, zip
    ];

    try {
      const res = await fetch(`${API_BASE_URL}/api/users/profile`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ addresses: updatedAddresses }),
      });

      const data = await res.json();

      if (res.ok) {
        onUpdateUser(data); // Sync global state
        setAddresses(data.addresses); // Update local list
        
        // Auto-select the new address
        const newAddrId = data.addresses[data.addresses.length - 1]._id;
        setSelectedAddressId(newAddrId);
        
        setShowAddAddress(false);
        setNewAddress({ label: 'Home', street: '', city: '', state: '', zip: '' });
        toast.success("Address saved!");
      } else {
        toast.error("Failed to save address");
      }
    } catch (error) {
      toast.error("Server error");
    } finally {
      setIsProcessing(false);
    }
  };
  
  const handlePlaceOrder = async () => {
    if (!selectedAddressId || !selectedAddressObj) {
      toast.error("Please select a delivery address");
      return;
    }

    setIsProcessing(true);
    const userInfo = localStorage.getItem('userInfo');
    const { token } = JSON.parse(userInfo || '{}');

    // 1. Prepare the order data for the backend
    const orderData = {
      orderItems: cart.map(item => ({
        name: item.name,
        cartQuantity: item.cartQuantity,
        price: item.price,
        product: item.id, // Ensure this is the MongoDB _id of the medicine
        // image: item.image
        creditsUsed: useCredits ? actualCreditsToUse : 0, // <--- Send this
    finalPrice: finalAmount // <--- Send the discounted price
      })),
      shippingAddress: {
        label: selectedAddressObj.label,
        street: selectedAddressObj.street,
        city: selectedAddressObj.city,
        state: selectedAddressObj.state,
        zip: selectedAddressObj.zip
      },
      paymentMethod: selectedPayment === 'cod' ? 'Cash on Delivery' : 'Online',
      totalPrice: orderTotal
    };

    try {
      // 2. Send the POST request to /api/orders
      const res = await fetch(`${API_BASE_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(orderData)
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Order placed successfully!");
        onOrderSuccess(); // This usually clears the cart and shows success screen
      } else {
        toast.error(data.message || "Failed to place order");
      }
    } catch (error) {
      toast.error("Connection error. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const getAddressIcon = (label: string) => {
    const l = (label || '').toLowerCase();
    if (l.includes('home')) return <Home className="w-5 h-5" />;
    if (l.includes('work')) return <Briefcase className="w-5 h-5" />;
    return <MapPin className="w-5 h-5" />;
  };

  // Find the full selected address object for display in Review step
  const selectedAddressObj = addresses.find((a: any) => a._id === selectedAddressId);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white sticky top-0 z-20 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-600">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-bold text-gray-900">Checkout</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Steps Indicator */}
        <div className="flex justify-between mb-8 px-8 relative">
           {/* Connecting Line */}
           <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 -z-10 mx-12" />
           
           {['Address', 'Payment', 'Review'].map((s, i) => {
            const stepName = s.toLowerCase();
            const isActive = step === stepName;
            const isCompleted = 
              (step === 'payment' && i === 0) || 
              (step === 'review' && i <= 1);

            return (
              <div key={s} className="flex flex-col items-center gap-2 bg-gray-50 px-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all border-2 ${
                  isActive || isCompleted 
                    ? 'bg-teal-600 text-white border-teal-600' 
                    : 'bg-white text-gray-400 border-gray-300'
                }`}>
                  {isCompleted ? <CheckCircle className="w-5 h-5" /> : i + 1}
                </div>
                <span className={`text-xs font-medium ${isActive ? 'text-teal-600' : 'text-gray-400'}`}>{s}</span>
              </div>
            );
          })}
        </div>

        {/* STEP 1: ADDRESS */}
        {step === 'address' && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-800">Select Delivery Address</h2>
              <button 
                onClick={() => setShowAddAddress(true)}
                className="text-teal-600 text-sm font-semibold flex items-center gap-1 hover:bg-teal-50 px-3 py-1.5 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" /> Add New
              </button>
            </div>

            {loadingAddresses ? (
               <div className="flex justify-center py-12"><Loader2 className="animate-spin text-teal-600 w-8 h-8"/></div>
            ) : (
              <div className="space-y-3 mb-6">
                {addresses.length === 0 && !showAddAddress && (
                  <div className="text-center py-12 bg-white rounded-2xl border-2 border-dashed border-gray-300">
                    <MapPin className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500 font-medium">No addresses saved yet.</p>
                    <p className="text-sm text-gray-400">Add an address to continue.</p>
                  </div>
                )}

                {addresses.map((addr: any) => (
                  <div 
                    key={addr._id}
                    onClick={() => setSelectedAddressId(addr._id)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-4 ${
                      selectedAddressId === addr._id 
                        ? 'border-teal-600 bg-teal-50 shadow-sm' 
                        : 'border-transparent bg-white hover:border-gray-200 shadow-sm'
                    }`}
                  >
                    <div className={`mt-1 flex-shrink-0 ${selectedAddressId === addr._id ? 'text-teal-600' : 'text-gray-300'}`}>
                      {selectedAddressId === addr._id 
                        ? <CheckCircle className="w-6 h-6 fill-teal-100" /> 
                        : <div className="w-6 h-6 rounded-full border-2 border-gray-300" />
                      }
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        {getAddressIcon(addr.label)}
                        <span className="font-bold text-gray-900">{addr.label || 'Home'}</span>
                      </div>
                      <p className="text-gray-700 text-sm">{addr.street}, {addr.city}</p>
                      <p className="text-gray-500 text-sm">{addr.state} - {addr.zip}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add Address Form */}
            <AnimatePresence>
              {showAddAddress && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-white p-6 rounded-2xl shadow-lg border border-teal-100 mb-6 overflow-hidden"
                >
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-gray-900">Add New Address</h3>
                    <button onClick={() => setShowAddAddress(false)}><X className="w-5 h-5 text-gray-400"/></button>
                  </div>
                  
                  <div className="space-y-3">
                    <input 
                      placeholder="Label (e.g. Home, Work)" 
                      className="w-full p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-teal-500"
                      value={newAddress.label}
                      onChange={e => setNewAddress({...newAddress, label: e.target.value})}
                    />
                    <input 
                      placeholder="Street Address" 
                      className="w-full p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-teal-500"
                      value={newAddress.street}
                      onChange={e => setNewAddress({...newAddress, street: e.target.value})}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input 
                        placeholder="City" 
                        className="w-full p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-teal-500"
                        value={newAddress.city}
                        onChange={e => setNewAddress({...newAddress, city: e.target.value})}
                      />
                      <input 
                        placeholder="Zip / Pincode" 
                        className="w-full p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-teal-500"
                        value={newAddress.zip}
                        onChange={e => setNewAddress({...newAddress, zip: e.target.value})}
                      />
                    </div>
                    <input 
                      placeholder="State" 
                      className="w-full p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-teal-500"
                      value={newAddress.state}
                      onChange={e => setNewAddress({...newAddress, state: e.target.value})}
                    />
                    
                    <button 
                      onClick={handleSaveAddress}
                      disabled={isProcessing}
                      className="w-full py-3 mt-2 text-white bg-teal-600 rounded-xl font-bold hover:bg-teal-700 flex justify-center items-center gap-2"
                    >
                      {isProcessing ? <Loader2 className="animate-spin w-5 h-5"/> : 'Save & Continue'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button 
              onClick={() => {
                if (!selectedAddressId) return toast.error("Please select an address");
                setStep('payment');
              }}
              className="w-full bg-teal-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-teal-200 hover:bg-teal-700 transition-colors mt-4"
            >
              Continue to Payment
            </button>
          </motion.div>
        )}

        {/* STEP 2: PAYMENT */}
        {step === 'payment' && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
             <h2 className="text-lg font-bold mb-4 text-gray-800">Select Payment Method</h2>
             
             <div className="space-y-3 mb-8">
               <div 
                 onClick={() => setSelectedPayment('cod')}
                 className={`p-5 rounded-xl border-2 cursor-pointer flex items-center justify-between transition-all ${
                   selectedPayment === 'cod' 
                     ? 'border-teal-600 bg-teal-50 shadow-md' 
                     : 'border-transparent bg-white hover:border-gray-200 shadow-sm'
                 }`}
               >
                 <div className="flex items-center gap-4">
                   <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center text-teal-600">
                     <Wallet className="w-6 h-6" />
                   </div>
                   <div>
                     <span className="font-bold text-gray-900 block">Cash on Delivery</span>
                     <span className="text-sm text-gray-500">Pay when you receive the order</span>
                   </div>
                 </div>
                 {selectedPayment === 'cod' && <CheckCircle className="w-6 h-6 text-teal-600" />}
               </div>
               
               <div className="p-5 rounded-xl border-2 border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed flex items-center gap-4">
                 <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500">
                   <CreditCard className="w-6 h-6" />
                 </div>
                 <div>
                   <span className="font-bold text-gray-500 block">Online Payment</span>
                   <span className="text-xs text-red-500 font-medium bg-red-50 px-2 py-0.5 rounded-full">Coming Soon</span>
                 </div>
               </div>
             </div>

             <div className="flex gap-3">
               <button onClick={() => setStep('address')} className="flex-1 py-4 text-gray-600 bg-white border border-gray-200 rounded-xl font-bold hover:bg-gray-50">Back</button>
               <button onClick={() => setStep('review')} className="flex-[2] bg-teal-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-teal-200 hover:bg-teal-700">Review Order</button>
             </div>
          </motion.div>
        )}

        {/* STEP 3: REVIEW */}
        {step === 'review' && selectedAddressObj && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            
            {/* Delivery Details Card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm mb-6 border border-gray-100">
              <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-4">Delivering To</h3>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-teal-50 rounded-full flex items-center justify-center text-teal-600">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                   <p className="font-bold text-gray-900 text-lg">{selectedAddressObj.label}</p>
                   <p className="text-gray-600">{selectedAddressObj.street}, {selectedAddressObj.city}</p>
                   <p className="text-gray-500 text-sm">{selectedAddressObj.state} - {selectedAddressObj.zip}</p>
                </div>
              </div>
            </div>
            {/* Credit Usage Toggle */}
<div className={`p-4 rounded-xl border-2 mb-4 transition-all ${!canUseCredits ? 'opacity-50 bg-gray-50' : 'bg-white border-teal-100'}`}>
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div className="p-2 bg-teal-100 rounded-lg text-teal-600">
        <Coins className="w-5 h-5" />
      </div>
      <div>
        <p className="font-bold text-gray-900">Redeem Credits</p>
        <p className="text-xs text-gray-500">
          {canUseCredits 
            ? `You can use up to ${actualCreditsToUse} credits (30%)` 
            : "Min. order ₹149 required to use credits"}
        </p>
      </div>
    </div>
    <input 
      type="checkbox" 
      disabled={!canUseCredits || actualCreditsToUse === 0}
      checked={useCredits}
      onChange={(e) => setUseCredits(e.target.checked)}
      className="w-5 h-5 accent-teal-600 cursor-pointer"
    />
  </div>
  {useCredits && (
    <div className="mt-2 text-sm text-teal-600 font-medium flex justify-between">
      <span>Discount applied:</span>
      <span>- ₹{actualCreditsToUse}</span>
    </div>
  )}
</div>
            {/* Order Summary Card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm mb-8 border border-gray-100">
              <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-4">Order Summary</h3>
              <div className="space-y-3 mb-4">
                {cart.map(item => (
                  <div key={item.id} className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500 text-xs font-bold">
                        {item.cartQuantity}x
                      </div>
                      <span className="text-gray-700 font-medium">{item.name}</span>
                    </div>
                    <span className="font-bold text-gray-900">₹{item.price * item.cartQuantity}</span>
                  </div>
                ))}
              </div>
              
              <div className="border-t border-dashed border-gray-200 pt-4 space-y-2">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Delivery Fee</span>
                  <span className={deliveryFee === 0 ? 'text-teal-600 font-bold' : ''}>
                    {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-xl text-gray-900 pt-2">
                  <span>Total Pay</span>
                  <span>₹{orderTotal}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
               <button onClick={() => setStep('payment')} className="flex-1 py-4 text-gray-600 bg-white border border-gray-200 rounded-xl font-bold hover:bg-gray-50">Back</button>
               <button 
                 onClick={handlePlaceOrder} 
                 disabled={isProcessing}
                 className="flex-[2] bg-teal-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-teal-200 flex justify-center items-center gap-2 hover:bg-teal-700 transition-all"
               >
                 {isProcessing ? <Loader2 className="animate-spin w-5 h-5" /> : (
                   <>
                     <span>Confirm Order</span>
                     <span className="bg-white/20 px-2 py-0.5 rounded text-sm">₹{orderTotal}</span>
                   </>
                 )}
               </button>
             </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}