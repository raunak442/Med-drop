import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import {
  User, Mail, Phone, MapPin, Coins, Heart, Package, Calendar, ArrowLeft, TrendingUp, Edit2, Plus, Trash2, Home, Briefcase, LogOut,
  AlertTriangle, ShoppingBag
} from 'lucide-react';
// import { type UserData } from './AuthScreen';
import API_BASE_URL from '../../config';

// 1. Define Props Interface
interface ProfilePageProps {
  user: any; // Using 'any' for flexibility with backend response, or use UserData
  onBack: () => void;
  onLogout: () => void;
  onUpdateUser: (user: any) => void;
}

interface Address {
  _id?: string;
  label: string;  // Replaces 'name' and 'type'
  street: string;
  city: string;
  state: string;
  zip: string;    // Replaces 'pincode'
}
// 2. Update Function Signature to accept props
export function ProfilePage({ user: initialUser, onBack, onLogout, onUpdateUser }: ProfilePageProps) {
  const [loading, setLoading] = useState(true);
  
  // Initialize user state with the prop passed from AppFlow
  const [user, setUser] = useState<any>(initialUser);
  
  // UI States
  const [activeTab, setActiveTab] = useState<'overview' | 'addresses' | 'donations' | 'purchases'>('overview');
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  
  // Form States
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', phone: '' });
  const [addressForm, setAddressForm] = useState({
  label: 'Home',  // Matches backend 'label'
  street: '',
  city: '',
  state: '',
  zip: ''         // Matches backend 'zip'
});

  // Fetch Full Profile on Mount (to get addresses & history which aren't in initialUser)
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const userInfo = localStorage.getItem('userInfo');
    if (!userInfo) return;
    const { token } = JSON.parse(userInfo);

    try {
      // Fetch the User Profile, Donations, and Orders in parallel
      const [profileRes, donationsRes, ordersRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/users/profile`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/api/medicines/my-donations`, { // Your donation route
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/api/orders/my-orders`, { // Your purchase route
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      const profileData = await profileRes.json();
      const donationsData = await donationsRes.json();
      const ordersData = await ordersRes.json();

      if (profileRes.ok) {
        // Merge the separate data into your local user state
        setUser({
          ...profileData,
          donationHistory: donationsData, // Map the fetched list here
          purchaseHistory: ordersData    // Map the fetched list here
        });
        setEditForm({ name: profileData.name, email: profileData.email, phone: profileData.phone });
      }
    } catch (error) {
      console.error("Profile fetch error:", error);
      toast.error('Failed to load activity history');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    const userInfo = localStorage.getItem('userInfo');
    const { token } = JSON.parse(userInfo || '{}');

    try {
      const res = await fetch(`${API_BASE_URL}/api/users/profile`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      
      if (res.ok) {
        setUser(data);
        onUpdateUser(data); // Notify AppFlow to update global state
        setShowEditProfile(false);
        toast.success('Profile updated successfully!');
      } else {
        toast.error(data.message || 'Update failed');
      }
    } catch (error) {
      toast.error('Connection error');
    }
  };

  const handleAddressSubmit = async () => {
    // 1. Validate fields
    if (!addressForm.street || !addressForm.city || !addressForm.zip) {
      toast.error("Please fill in all required fields");
      return;
    }

    const userInfo = localStorage.getItem('userInfo');
    const { token } = JSON.parse(userInfo || '{}');

    // 2. Create the exact object the backend wants
    const newAddressObj = {
      label: addressForm.label || 'Home',
      street: addressForm.street,
      city: addressForm.city,
      state: addressForm.state,
      zip: addressForm.zip
    };

    // 3. Update the local list
    let updatedAddresses = [...(user.addresses || [])];

    if (editingAddress) {
      updatedAddresses = updatedAddresses.map((addr: any) => 
        addr._id === editingAddress._id ? { ...newAddressObj, _id: editingAddress._id } : addr
      );
    } else {
      updatedAddresses.push(newAddressObj);
    }

    // REMOVED: The "isDefault" logic block was here. It is gone now.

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
        setUser(data);
        setShowAddAddress(false);
        setEditingAddress(null);
        // Reset form to blank
        setAddressForm({ label: 'Home', street: '', city: '', state: '', zip: '' });
        toast.success(editingAddress ? 'Address updated' : 'Address added');
      } else {
        toast.error(data.message || 'Failed to save address');
      }
    } catch (error) {
      toast.error('Failed to save address');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if(!window.confirm("Delete this address?")) return;
    
    const userInfo = localStorage.getItem('userInfo');
    const { token } = JSON.parse(userInfo || '{}');

    const updatedAddresses = user.addresses.filter((addr: any) => addr._id !== id);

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
      if(res.ok) {
        setUser(data);
        toast.success('Address deleted');
      }
    } catch (error) {
      toast.error('Failed to delete address');
    }
  };

  const handleDeleteAccount = async () => {
    const userInfo = localStorage.getItem('userInfo');
    const { token } = JSON.parse(userInfo || '{}');

    try {
      await fetch(`${API_BASE_URL}/api/users/profile`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      onLogout(); // Call the prop function
      toast.success('Account deleted');
    } catch (err) {
      toast.error('Failed to delete account');
    }
  };

  const getAddressIcon = (type: string) => {
    switch (type) {
      case 'home': return <Home className="w-5 h-5" />;
      case 'work': return <Briefcase className="w-5 h-5" />;
      default: return <MapPin className="w-5 h-5" />;
    }
  };

  if (loading && !user) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  const totalDonations = user?.donationHistory?.length || 0;
  const totalCreditsEarned = user?.donationHistory?.reduce((sum: number, d: any) => sum + (d.creditsEarned || 0), 0) || 0;

  return (
    <div className="min-h-screen bg-diagonal-grid">
      {/* Header */}
      <div className="bg-white shadow-[0_4px_20px_rgba(0,0,0,0.04)] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Use onBack prop */}
              <button onClick={onBack} className="text-gray-600 hover:text-[#0D9488] transition-colors">
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: 'var(--font-serif)' }}>My Profile</h1>
                <p className="text-sm text-gray-600 mt-1" style={{ fontFamily: 'var(--font-sans)' }}>Manage your account and view activity</p>
              </div>
            </div>
            {/* Use onLogout prop */}
            <button onClick={onLogout} className="flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-gray-300 text-gray-700 hover:border-red-500 hover:text-red-500 transition-all">
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>

          {/* Tabs */}
          <div className="mt-6 flex gap-2 overflow-x-auto">
            {[
              { id: 'overview', label: 'Overview', icon: User },
              { id: 'addresses', label: 'Addresses', icon: MapPin },
              { id: 'donations', label: 'Donations', icon: Heart },
              { id: 'purchases', label: 'Purchases', icon: ShoppingBag },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all whitespace-nowrap ${
                  activeTab === tab.id ? 'text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
                style={{
                  background: activeTab === tab.id ? 'linear-gradient(135deg, #0D9488 0%, #14B8A6 100%)' : undefined,
                  fontFamily: 'var(--font-sans)',
                }}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && user && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 font-serif">Personal Information</h2>
                <button onClick={() => setShowEditProfile(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-[#0D9488] hover:bg-teal-50 transition-all">
                  <Edit2 className="w-4 h-4" /> Edit
                </button>
              </div>
              <div className="flex items-start gap-6">
                <div className="w-24 h-24 bg-gradient-to-br from-[#0D9488] to-[#14B8A6] rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-4xl text-white font-bold">{user.name?.charAt(0)}</span>
                </div>
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex gap-3"><Mail className="w-5 h-5 text-[#0D9488]" /> <div><p className="text-xs text-gray-500">Email</p><p className="font-semibold">{user.email}</p></div></div>
                  <div className="flex gap-3"><Phone className="w-5 h-5 text-[#0D9488]" /> <div><p className="text-xs text-gray-500">Phone</p><p className="font-semibold">{user.phone}</p></div></div>
                  <div className="flex gap-3"><MapPin className="w-5 h-5 text-[#0D9488]" /> <div><p className="text-xs text-gray-500">Location</p><p className="font-semibold">{user.location}</p></div></div>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col justify-center">
                <p className="text-gray-600 font-medium flex gap-2"><Coins className="text-yellow-500"/> Credits</p>
                <p className="text-4xl font-bold text-gray-900 font-serif">{user.credits}</p>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col justify-center">
                 <p className="text-gray-600 font-medium flex gap-2"><Heart className="text-teal-500"/> Donations</p>
                 <p className="text-4xl font-bold text-gray-900 font-serif">{totalDonations}</p>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col justify-center">
                 <p className="text-gray-600 font-medium flex gap-2"><TrendingUp className="text-purple-500"/> Earned</p>
                 <p className="text-4xl font-bold text-gray-900 font-serif">{totalCreditsEarned}</p>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-white rounded-2xl p-6 border-2 border-red-200 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-gray-900 flex gap-2"><AlertTriangle className="text-red-500"/> Danger Zone</h3>
                <p className="text-sm text-gray-600">Permanently delete your account and data</p>
              </div>
              <button onClick={() => setShowDeleteAccount(true)} className="px-4 py-2 rounded-xl border-2 border-red-300 text-red-600 hover:bg-red-50 font-medium">Delete Account</button>
            </div>
          </motion.div>
        )}

        {/* ADDRESSES TAB */}
        {activeTab === 'addresses' && user && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
             <div className="flex justify-between">
              <h2 className="text-2xl font-bold font-serif">Saved Addresses</h2>
              <button onClick={() => { setEditingAddress(null); setAddressForm({ label: 'Home', street: '', city: '', state: '', zip: '' }); setShowAddAddress(true); }} className="bg-[#0D9488] text-white px-4 py-2 rounded-xl flex gap-2 items-center">
                <Plus className="w-5 h-5"/> Add Address
              </button>
            </div>
            
            {(!user.addresses || user.addresses.length === 0) ? (
              <p className="text-center py-8 text-gray-500">No addresses saved yet.</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {user.addresses.map((addr: any) => (
                  <div key={addr._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex justify-between mb-2">
                      <div className="flex gap-2 items-center">
                        {getAddressIcon(addr.type)}
                        <span className="font-bold">{addr.label || addr.name}</span>
                        {addr.isDefault && <span className="bg-teal-100 text-teal-800 text-xs px-2 py-1 rounded">Default</span>}
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => { setEditingAddress(addr); setAddressForm(addr); setShowAddAddress(true); }}><Edit2 className="w-4 h-4 text-gray-500"/></button>
                        <button onClick={() => handleDeleteAddress(addr._id)}><Trash2 className="w-4 h-4 text-red-500"/></button>
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm">{addr.street}</p>
                    <p className="text-gray-600 text-sm">{addr.city}, {addr.state} - {addr.pincode}</p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* DONATIONS TAB */}
        {activeTab === 'donations' && user && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
             <h2 className="text-2xl font-bold font-serif mb-4">Donation History</h2>
             {totalDonations === 0 ? (
               <div className="text-center py-12 bg-white rounded-2xl"><Heart className="w-12 h-12 text-gray-300 mx-auto"/><p className="text-gray-500 mt-2">No donations yet.</p></div>
             ) : (
               user.donationHistory.map((d: any) => (
                 <div key={d._id} className="bg-white p-6 rounded-2xl shadow-sm flex justify-between items-center">
                   <div>
                     <h3 className="font-bold text-lg">{d.name}</h3>
                     <p className="text-gray-500 text-sm flex gap-4 mt-1">
                       <span className="flex gap-1 items-center"><Package className="w-4 h-4"/> {d.quantity}</span>
                       <span className="flex gap-1 items-center"><Calendar className="w-4 h-4"/> {d.createdAt ? new Date(d.createdAt).toLocaleDateString() : 'N/A'}</span>
                     </p>
                   </div>
                   <div className="bg-yellow-50 text-yellow-700 px-4 py-2 rounded-full font-bold flex gap-1 items-center">
                     <Coins className="w-4 h-4"/> +{d.price || 0}
                   </div>
                 </div>
               ))
             )}
          </motion.div>
        )}

        {/* PURCHASES TAB */}
        {activeTab === 'purchases' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
             <h2 className="text-xl font-bold font-serif mb-4">Purchase History</h2>
             {(!user.purchaseHistory || user.purchaseHistory.length === 0) ? (
               <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-300">
                 <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                 <p className="text-gray-500">No purchases found.</p>
               </div>
             ) : (
               user.purchaseHistory.map((order: any) => (
                 <div key={order._id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
                   <div>
                     <p className="font-bold text-gray-900">Order #{order._id.slice(-6).toUpperCase()}</p>
                     <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                     <p className="text-xs text-teal-600 font-medium mt-1">Status: {order.status}</p>
                   </div>
                   <div className="text-right">
                     <p className="text-lg font-bold text-gray-900">₹{order.totalPrice}</p>
                     <p className="text-xs text-gray-400">{order.orderItems.length} Items</p>
                   </div>
                 </div>
               ))
             )}
          </motion.div>
        )}

      </div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {showEditProfile && (
          <motion.div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="bg-white p-8 rounded-3xl w-full max-w-md space-y-4">
              <h2 className="text-2xl font-bold">Edit Profile</h2>
              <input value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} placeholder="Name" className="w-full p-3 border rounded-xl" />
              <input value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} placeholder="Email" className="w-full p-3 border rounded-xl" />
              <input value={editForm.phone} onChange={e => setEditForm({...editForm, phone: e.target.value})} placeholder="Phone" className="w-full p-3 border rounded-xl" />
              <div className="flex gap-2 pt-2">
                <button onClick={() => setShowEditProfile(false)} className="flex-1 p-3 border rounded-xl">Cancel</button>
                <button onClick={handleSaveProfile} className="flex-1 p-3 bg-teal-600 text-white rounded-xl">Save</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Address Modal */}
      <AnimatePresence>
  {showAddAddress && (
    <motion.div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="bg-white p-8 rounded-3xl w-full max-w-md space-y-4 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold">{editingAddress ? 'Edit' : 'Add'} Address</h2>
        
        {/* Helper Select to quick-fill label (Optional) */}
        <select 
          value={addressForm.label} 
          onChange={e => setAddressForm({...addressForm, label: e.target.value})} 
          className="w-full p-3 border rounded-xl"
        >
          <option value="Home">Home</option>
          <option value="Work">Work</option>
          <option value="Other">Other</option>
        </select>

        {/* 1. CHANGE 'name' TO 'label' */}
        <input 
          value={addressForm.label || ''} 
          onChange={e => setAddressForm({...addressForm, label: e.target.value})} 
          placeholder="Label (e.g. Home)" 
          className="w-full p-3 border rounded-xl" 
        />

        <input value={addressForm.street || ''} onChange={e => setAddressForm({...addressForm, street: e.target.value})} placeholder="Street Address" className="w-full p-3 border rounded-xl" />
        
        <div className="grid grid-cols-2 gap-2">
           <input value={addressForm.city || ''} onChange={e => setAddressForm({...addressForm, city: e.target.value})} placeholder="City" className="w-full p-3 border rounded-xl" />
           <input value={addressForm.state || ''} onChange={e => setAddressForm({...addressForm, state: e.target.value})} placeholder="State" className="w-full p-3 border rounded-xl" />
        </div>

        {/* 2. CHANGE 'pincode' TO 'zip' */}
        <input 
          value={addressForm.zip || ''} 
          onChange={e => setAddressForm({...addressForm, zip: e.target.value})} 
          placeholder="Zip / Pincode" 
          className="w-full p-3 border rounded-xl" 
        />
        
        <div className="flex gap-2 pt-2">
          <button onClick={() => setShowAddAddress(false)} className="flex-1 p-3 border rounded-xl">Cancel</button>
          <button onClick={handleAddressSubmit} className="flex-1 p-3 bg-teal-600 text-white rounded-xl">Save Address</button>
        </div>
      </div>
    </motion.div>
  )}
</AnimatePresence>

      {/* Delete Account Modal */}
      <AnimatePresence>
        {showDeleteAccount && (
          <motion.div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
             <div className="bg-white p-8 rounded-3xl w-full max-w-md text-center space-y-4">
               <AlertTriangle className="w-12 h-12 text-red-500 mx-auto"/>
               <h2 className="text-2xl font-bold">Delete Account?</h2>
               <p className="text-gray-600">This cannot be undone.</p>
               <div className="flex gap-2 pt-2">
                <button onClick={() => setShowDeleteAccount(false)} className="flex-1 p-3 border rounded-xl">Cancel</button>
                <button onClick={handleDeleteAccount} className="flex-1 p-3 bg-red-600 text-white rounded-xl">Delete</button>
              </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}