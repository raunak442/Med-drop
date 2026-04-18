import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle, XCircle, Package, Plus, 
  LayoutDashboard, ClipboardList, TrendingUp, AlertCircle,
  LogOut, Calendar, Search, FileText,
  Loader2, Eye, X
} from 'lucide-react';
import { toast } from 'sonner';
import API_BASE_URL from '../../config';

interface PendingMedicine {
  _id: string;
  name: string;
  quantity: string;
  expiryDate: string;
  donor?: { name: string; email: string; phone: string };
  createdAt: string;
  status: string;
  image?: string; // <--- Added image field
}

export function PharmacistDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'verify' | 'add'>('verify');
  const [pendingMeds, setPendingMeds] = useState<PendingMedicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  
  // Image Modal State
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Inventory Form State
  const [inventoryForm, setInventoryForm] = useState({
    name: '',
    description: '',
    price: '',
    quantity: '',
    expiryDate: '',
    location: ''
  });
  const [isAdding, setIsAdding] = useState(false);

  // Stats
  const stats = [
    { label: 'Pending Review', value: pendingMeds.length, icon: ClipboardList, color: 'text-orange-600', bg: 'bg-orange-100' },
    { label: 'Verified Today', value: '12', icon: CheckCircle, color: 'text-teal-600', bg: 'bg-teal-100' },
    { label: 'Value Added', value: '₹4.2k', icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-100' },
  ];

  useEffect(() => {
    fetchPendingMedicines();
  }, []);

  const fetchPendingMedicines = async () => {
    const userInfo = localStorage.getItem('userInfo');
    if (!userInfo) { navigate('/'); return; }
    const { token } = JSON.parse(userInfo);

    try {
      const res = await fetch(`${API_BASE_URL}/api/medicines/pending`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setPendingMeds(data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id: string) => {
    const userInfo = localStorage.getItem('userInfo');
    const { token } = JSON.parse(userInfo || '{}');
    setProcessingId(id);

    try {
      const res = await fetch(`${API_BASE_URL}/api/medicines/verify/${id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        toast.success('Medicine Verified & Listed!');
        setPendingMeds(prev => prev.filter(med => med._id !== id));
      } else {
        toast.error('Verification failed');
      }
    } catch (error) {
      toast.error('Server error');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: string) => {
    if(!window.confirm("Reject this donation?")) return;
    setPendingMeds(prev => prev.filter(med => med._id !== id));
    toast.info("Donation rejected");
  };

  const handleAddInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdding(true);
    const userInfo = localStorage.getItem('userInfo');
    const { token } = JSON.parse(userInfo || '{}');

    try {
      const res = await fetch(`${API_BASE_URL}/api/medicines/inventory`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(inventoryForm)
      });

      if (res.ok) {
        toast.success('Inventory Added Successfully!');
        setInventoryForm({
          name: '', description: '', price: '', quantity: '', expiryDate: '', location: ''
        });
      } else {
        toast.error('Failed to add inventory');
      }
    } catch (error) {
      toast.error('Server error');
    } finally {
      setIsAdding(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    navigate('/');
    toast.success('Logged out');
  };

  // Helper to format image URL correctly
  const getImageUrl = (path: string) => {
    // Replace backslashes (Windows) with forward slashes
    const cleanPath = path.replace(/\\/g, '/');
    return `${API_BASE_URL}/${cleanPath}`;
  };

  return (
    <div className="min-h-screen bg-teal-corners flex flex-col md:flex-row font-sans">
      
      {/* Sidebar Navigation */}
      <div className="w-full md:w-72 bg-white border-r border-gray-200 flex flex-col sticky top-0 h-auto md:h-screen z-20">
        <div className="p-8 border-b border-gray-100">
          <h1 className="text-2xl font-bold text-teal-700 font-serif flex items-center gap-2">
            MedDrop <span className="text-xs bg-teal-100 text-teal-800 px-2 py-1 rounded-full font-sans">PHARMA</span>
          </h1>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveTab('verify')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
              activeTab === 'verify' 
                ? 'bg-teal-50 text-teal-700 shadow-sm ring-1 ring-teal-200' 
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <LayoutDashboard size={20} />
            Verification Console
          </button>
          
          <button
            onClick={() => setActiveTab('add')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
              activeTab === 'add' 
                ? 'bg-teal-50 text-teal-700 shadow-sm ring-1 ring-teal-200' 
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Plus size={20} />
            Add Inventory
          </button>
        </nav>

        <div className="p-4 border-t border-gray-100">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors">
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 md:p-10 max-w-7xl mx-auto">
          
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 font-serif">
                {activeTab === 'verify' ? 'Verification Console' : 'Inventory Manager'}
              </h2>
              <p className="text-gray-500 mt-1">
                {activeTab === 'verify' ? 'Review and approve pending medicine donations.' : 'Add new commercial stock to the marketplace.'}
              </p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            
            {/* VIEW 1: VERIFICATION CONSOLE */}
            {activeTab === 'verify' && (
              <motion.div
                key="verify"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  {stats.map((stat, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100 flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg}`}>
                        <stat.icon className={`w-6 h-6 ${stat.color}`} />
                      </div>
                      <div>
                        <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
                        <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Queue */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                      <ClipboardList className="w-5 h-5 text-teal-600"/> 
                      Pending Queue
                    </h3>
                    <span className="bg-teal-100 text-teal-800 text-xs px-2 py-1 rounded-full font-bold">
                      {pendingMeds.length} Items
                    </span>
                  </div>
                  
                  {loading ? (
                    <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-teal-600 w-8 h-8"/></div>
                  ) : pendingMeds.length === 0 ? (
                    <div className="py-20 text-center text-gray-400">
                      <CheckCircle className="w-16 h-16 mx-auto mb-4 opacity-20"/>
                      <p>All clear! No pending donations.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {pendingMeds.map((med) => {
                        const isExpiringSoon = new Date(med.expiryDate) < new Date(new Date().setMonth(new Date().getMonth() + 3));
                        
                        return (
                          <div key={med._id} className="p-6 hover:bg-gray-50 transition-colors group">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                              
                              <div className="flex items-start gap-4">
                                {/* Image or Placeholder */}
                                <div 
                                  className="w-20 h-20 rounded-xl overflow-hidden border border-gray-200 flex-shrink-0 cursor-pointer relative group/img"
                                  onClick={() => med.image && setSelectedImage(getImageUrl(med.image))}
                                >
                                  {med.image ? (
                                    <>
                                      <img src={getImageUrl(med.image)} alt={med.name} className="w-full h-full object-cover" />
                                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity">
                                        <Eye className="w-6 h-6 text-white"/>
                                      </div>
                                    </>
                                  ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-teal-50 to-blue-50 flex items-center justify-center">
                                      <Package className="text-teal-600 w-8 h-8" />
                                    </div>
                                  )}
                                </div>
                                
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <h4 className="text-lg font-bold text-gray-900">{med.name}</h4>
                                    {isExpiringSoon && (
                                      <span className="flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full">
                                        <AlertCircle className="w-3 h-3"/> Short Expiry
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                                    <span className="flex items-center gap-1"><Package className="w-4 h-4 text-gray-400"/> {med.quantity}</span>
                                    <span className="flex items-center gap-1"><Calendar className="w-4 h-4 text-gray-400"/> Exp: {new Date(med.expiryDate).toLocaleDateString()}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="bg-gray-50 rounded-xl p-3 min-w-[200px]">
                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-2">Donated By</p>
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-xs font-bold text-gray-600">
                                    {med.donor?.name?.charAt(0) || 'U'}
                                  </div>
                                  <div className="text-sm">
                                    <p className="font-semibold text-gray-900">{med.donor?.name || 'Anonymous'}</p>
                                    <p className="text-xs text-gray-500">{new Date(med.createdAt).toLocaleDateString()}</p>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-3">
                                <button 
                                  onClick={() => handleReject(med._id)}
                                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                  title="Reject"
                                >
                                  <XCircle className="w-6 h-6" />
                                </button>
                                <button 
                                  onClick={() => handleVerify(med._id)}
                                  disabled={processingId === med._id}
                                  className="bg-teal-600 text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg shadow-teal-200 hover:bg-teal-700 hover:shadow-teal-300 transition-all flex items-center gap-2 disabled:opacity-70"
                                >
                                  {processingId === med._id ? <Loader2 className="animate-spin w-4 h-4"/> : <CheckCircle className="w-4 h-4"/>}
                                  Verify & List
                                </button>
                              </div>

                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* VIEW 2: ADD INVENTORY */}
            {activeTab === 'add' && (
              <motion.div
                key="add"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col lg:flex-row gap-8"
              >
                {/* Form Logic Same as Before - Abbreviated for brevity, paste your form code here */}
                 <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="p-6 border-b border-gray-100 bg-gray-50">
                    <h3 className="font-bold text-gray-800">Product Details</h3>
                  </div>
                  <form onSubmit={handleAddInventory} className="p-8 space-y-5">
                     {/* Name */}
                     <div>
                       <label className="text-sm font-bold text-gray-700 block mb-2">Medicine Name</label>
                       <div className="relative">
                         <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400"/>
                         <input 
                           required 
                           value={inventoryForm.name}
                           onChange={e => setInventoryForm({...inventoryForm, name: e.target.value})}
                           className="w-full pl-12 pr-4 py-3 bg-gray-50 border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 transition-all"
                           placeholder="e.g. Dolo 650mg"
                         />
                       </div>
                     </div>
                     {/* Desc */}
                     <div>
                       <label className="text-sm font-bold text-gray-700 block mb-2">Description</label>
                       <textarea 
                         required 
                         rows={3}
                         value={inventoryForm.description}
                         onChange={e => setInventoryForm({...inventoryForm, description: e.target.value})}
                         className="w-full px-4 py-3 bg-gray-50 border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 transition-all"
                         placeholder="Composition, dosage form, manufacturer..."
                       />
                     </div>
                     {/* Grid: Price & Qty */}
                     <div className="grid grid-cols-2 gap-5">
                        <div>
                          <label className="text-sm font-bold text-gray-700 block mb-2">Price (₹)</label>
                          <input 
                            required type="number"
                            value={inventoryForm.price}
                            onChange={e => setInventoryForm({...inventoryForm, price: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500"
                            placeholder="0.00"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-bold text-gray-700 block mb-2">Quantity</label>
                          <input 
                            required 
                            value={inventoryForm.quantity}
                            onChange={e => setInventoryForm({...inventoryForm, quantity: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500"
                            placeholder="e.g. 50 strips"
                          />
                        </div>
                     </div>
                     {/* Grid: Expiry & Location */}
                     <div className="grid grid-cols-2 gap-5">
                        <div>
                          <label className="text-sm font-bold text-gray-700 block mb-2">Expiry Date</label>
                          <input 
                            required type="date"
                            value={inventoryForm.expiryDate}
                            onChange={e => setInventoryForm({...inventoryForm, expiryDate: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-bold text-gray-700 block mb-2">Shop Location</label>
                          <input 
                            required 
                            value={inventoryForm.location}
                            onChange={e => setInventoryForm({...inventoryForm, location: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500"
                            placeholder="City/Area"
                          />
                        </div>
                     </div>
                     <div className="pt-4">
                        <button 
                          type="submit" 
                          disabled={isAdding}
                          className="w-full bg-teal-600 text-white py-4 rounded-xl font-bold hover:bg-teal-700 shadow-lg shadow-teal-200 disabled:opacity-70 flex justify-center items-center gap-2"
                        >
                          {isAdding ? <Loader2 className="animate-spin"/> : <><Plus className="w-5 h-5"/> Add to Live Inventory</>}
                        </button>
                     </div>
                  </form>
                </div>
                 {/* Live Preview Column */}
                 <div className="w-full lg:w-96 flex flex-col gap-4">
                  <div className="bg-teal-900 text-white p-4 rounded-xl shadow-lg flex items-center gap-3">
                    <div className="p-2 bg-white/10 rounded-lg"><CheckCircle className="w-5 h-5"/></div>
                    <div>
                      <p className="text-sm font-bold opacity-80">Live Preview</p>
                      <p className="text-xs opacity-60">This is how customers will see it</p>
                    </div>
                  </div>
                  {/* Card Preview */}
                  <div className="bg-white rounded-2xl p-6 shadow-xl border border-gray-100 relative overflow-hidden group">
                     <div className="flex items-start justify-between mb-4">
                       <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium bg-blue-50 text-blue-600">
                         <FileText className="w-3 h-3" /> New Stock
                       </div>
                     </div>
                     <h3 className="text-2xl font-bold text-gray-900 mb-2 font-serif">
                       {inventoryForm.name || "Medicine Name"}
                     </h3>
                     <p className="text-gray-600 text-sm mb-4 line-clamp-2 min-h-[40px]">
                       {inventoryForm.description || "Product description will appear here..."}
                     </p>
                     <p className="text-xs text-gray-500 mb-3 flex items-center gap-1">
                        <Calendar className="w-3 h-3"/> Expires: {inventoryForm.expiryDate || "YYYY-MM-DD"}
                     </p>
                     <div className="flex items-center justify-between mb-5">
                       <span className="text-3xl font-bold text-gray-900 font-serif">₹{inventoryForm.price || "0"}</span>
                       <span className="text-sm text-gray-500">{inventoryForm.quantity || "0"} left</span>
                     </div>
                     <button disabled className="w-full py-3.5 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 text-white bg-gray-300 cursor-not-allowed">
                       <Plus className="w-5 h-5" /> Add to Cart
                     </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Image Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={() => setSelectedImage(null)}
          >
            <div className="relative max-w-4xl w-full max-h-[90vh]">
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute -top-12 right-0 text-white hover:text-gray-300"
              >
                <X size={32} />
              </button>
              <img 
                src={selectedImage} 
                alt="Medicine Preview" 
                className="w-full h-full object-contain rounded-lg" 
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}