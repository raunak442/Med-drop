import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import {
  ShoppingCart,
  Plus,
  Minus,
  Coins,
  X,
  ArrowLeft,
  Recycle,
  Sparkles,
  CheckCircle,
  Search,
  Filter,
  Upload,
  FileText,
  Shield,
  Loader2
} from "lucide-react";
import { type UserData } from "./AuthScreen";
import { CheckoutPage } from "./CheckoutPage";
import API_BASE_URL from "../../config";

interface PurchaseScreenProps {
  user: UserData;
  onBack: () => void;
  onUpdateCredits: (credits: number) => void;
  onUpdateUser: (user: any) => void;
}

// Updated interface to match MongoDB structure
interface Medicine {
  _id: string; // MongoDB uses _id
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  quantity: number | string; // Can be number or string like "2 strips"
  expiryDate?: string;
  category: "repurposed" | "new";
  shopName?: string;
  shopDistance?: string;
  shopLocation?: string;
  requiresPrescription?: boolean;
  status?: string;
}

// Extend Medicine for Cart Item (handling the id mapping)
export interface CartItem extends Medicine {
  id: string; // Frontend uses 'id' for lists
  cartQuantity: number;
}

// Keep "New" medicines mocked for now until we build the Pharmacist Inventory Upload feature
const mockNewMedicines: Medicine[] = [
  {
    _id: "n1",
    name: "Dolo 650mg",
    description: "Fast-acting fever and pain relief",
    price: 55,
    quantity: 50,
    category: "new",
    shopName: "Apollo Pharmacy",
    shopDistance: "1.2 km",
    shopLocation: "Salt Lake Sector V, Kolkata",
  },
  {
    _id: "n2",
    name: "Azithromycin 500mg",
    description: "Broad-spectrum antibiotic",
    price: 145,
    quantity: 30,
    category: "new",
    shopName: "MedPlus",
    shopDistance: "0.8 km",
    shopLocation: "Park Street, Kolkata",
  },
];

export function PurchaseScreen({
  user,
  onBack,
  // onUpdateCredits,
  onUpdateUser,
}: PurchaseScreenProps) {
  const [activeTab, setActiveTab] = useState<"repurposed" | "new">("repurposed");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showCheckoutPage, setShowCheckoutPage] = useState(false);
  
  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [filterByPrescription, setFilterByPrescription] = useState<"all" | "prescription" | "no-prescription">("all");
  
  // Data States
  const [dbMedicines, setDbMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);

  // Prescription States
  const [showPrescriptionUpload, setShowPrescriptionUpload] = useState(false);
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);
  const [prescriptionVerified, setPrescriptionVerified] = useState(false);

  // 1. Fetch Approved Medicines from Backend
  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      // In a real app, this fetch works for any user, no token needed usually for public market
      const res = await fetch(`${API_BASE_URL}/api/medicines/market`);
      const data = await res.json();
      
      if (res.ok) {
        setDbMedicines(data);
      } else {
        toast.error("Failed to load medicines");
      }
    } catch (error) {
      console.error("Error fetching medicines:", error);
      // Don't show error toast on mount to avoid annoyance if server is off during dev
    } finally {
      setLoading(false);
    }
  };

  // Combine DB medicines with Mock "New" medicines
  // Filter DB medicines by category 'repurposed' for the first tab
  const repurposedList = dbMedicines.filter(m => m.category === 'repurposed');
  // For 'new' tab, we combine any DB 'new' items with our mock list
  const newList = [...dbMedicines.filter(m => m.category === 'new'), ...mockNewMedicines];

  const currentList = activeTab === "repurposed" ? repurposedList : newList;

  // Filter medicines based on search and filter
  const filteredMedicines = currentList.filter((medicine) => {
    const matchesSearch =
      medicine.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (medicine.description || "").toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter =
      filterByPrescription === "all" ||
      (filterByPrescription === "prescription" && medicine.requiresPrescription) ||
      (filterByPrescription === "no-prescription" && !medicine.requiresPrescription);

    return matchesSearch && matchesFilter;
  });

  const handlePrescriptionUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPrescriptionFile(file);
      // Simulate verification
      setTimeout(() => {
        setPrescriptionVerified(true);
      }, 1500);
    }
  };

  const addToCart = (medicine: Medicine) => {
    if (medicine.requiresPrescription && !prescriptionVerified) {
      setShowPrescriptionUpload(true);
      return;
    }

    setCart((prev) => {
      // Map _id to id for frontend consistency
      const itemId = medicine._id; 
      const existing = prev.find((item) => item.id === itemId);
      
      if (existing) {
        toast.success(`${medicine.name} quantity updated!`);
        return prev.map((item) =>
          item.id === itemId
            ? { ...item, cartQuantity: item.cartQuantity + 1 }
            : item
        );
      }
      
      toast.success(`${medicine.name} added to cart!`);
      // Add new item, ensuring 'id' is set from '_id'
      return [...prev, { ...medicine, id: itemId, cartQuantity: 1 }];
    });
  };

  const updateCartQuantity = (id: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.id === id) {
            const newQuantity = item.cartQuantity + delta;
            return { ...item, cartQuantity: newQuantity };
          }
          return item;
        })
        .filter((item) => item.cartQuantity > 0);
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.cartQuantity, 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.cartQuantity, 0);

  const handleCheckout = () => {
    setShowCart(false);
    setShowCheckoutPage(true);
  };

  const handleOrderSuccess = () => {
    setCart([]);
    setShowCheckoutPage(false);
    setShowCheckout(true);
  };

  if (showCheckoutPage) {
    return (
      <CheckoutPage
        cart={cart}
        user={user}
        onBack={() => setShowCheckoutPage(false)}
        onOrderSuccess={handleOrderSuccess}
        // onUpdateCredits={onUpdateCredits}
        onUpdateUser={onUpdateUser}
      />
    );
  }

  return (
    <div className="min-h-screen bg-soft-green-glow">
      {/* Header */}
      <div className="bg-white shadow-[0_4px_20px_rgba(0,0,0,0.04)] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <button onClick={onBack} className="text-gray-600 hover:text-[#0D9488] transition-colors">
                <ArrowLeft className="w-6 h-6" />
              </button>
              <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: "var(--font-serif)" }}>
                Purchase Medicine
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-5 py-2.5 rounded-full border-2" style={{ background: "linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)", borderColor: "#F59E0B", boxShadow: "0 8px 30px rgba(245, 158, 11, 0.15)" }}>
                <Coins className="w-5 h-5" style={{ color: "#F59E0B" }} />
                <span className="font-bold" style={{ color: "#92400E", fontFamily: "var(--font-sans)" }}>{user.credits}</span>
                <span className="text-sm font-medium" style={{ color: "#92400E", fontFamily: "var(--font-sans)" }}>Credits</span>
              </div>

              <button onClick={() => setShowCart(true)} className="relative text-white p-3 rounded-full transition-all" style={{ background: "linear-gradient(135deg, #0D9488 0%, #14B8A6 100%)", boxShadow: "0 8px 30px rgba(13, 148, 136, 0.25)" }}>
                <ShoppingCart className="w-6 h-6" />
                {cartItemCount > 0 && (
                  <motion.span className="absolute -top-1 -right-1 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center" style={{ background: "#FF6B6B", boxShadow: "0 4px 12px rgba(255, 107, 107, 0.4)" }} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500 }}>
                    {cartItemCount}
                  </motion.span>
                )}
              </button>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search medicines..." className="w-full pl-12 pr-4 py-3 bg-gray-50 border-0 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0D9488] focus:outline-none transition-all shadow-[0_2px_10px_rgba(0,0,0,0.03)]" style={{ fontFamily: "var(--font-sans)" }} />
            </div>
            <div className="relative">
              <select value={filterByPrescription} onChange={(e) => setFilterByPrescription(e.target.value as any)} className="appearance-none pl-10 pr-10 py-3 bg-gray-50 border-0 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0D9488] focus:outline-none transition-all font-medium cursor-pointer shadow-[0_2px_10px_rgba(0,0,0,0.03)]" style={{ fontFamily: "var(--font-sans)" }}>
                <option value="all">All Medicines</option>
                <option value="prescription">Prescription Only</option>
                <option value="no-prescription">No Prescription</option>
              </select>
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {prescriptionVerified && (
            <motion.div className="mt-3 bg-green-50 border border-green-300 rounded-xl p-3 flex items-center gap-2 shadow-[0_4px_20px_rgba(34,197,94,0.1)]" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
              <Shield className="w-5 h-5 text-green-600" />
              <span className="text-sm font-medium text-green-800" style={{ fontFamily: "var(--font-sans)" }}>Prescription verified - You can now purchase prescription medicines</span>
            </motion.div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-4 mb-6">
          <button onClick={() => setActiveTab("repurposed")} className={`flex-1 py-4 px-6 rounded-2xl font-semibold flex items-center justify-center gap-2 transition-all ${activeTab === "repurposed" ? "text-white shadow-[0_12px_40px_rgba(13,148,136,0.25)]" : "bg-white text-gray-600 hover:bg-gray-50 shadow-[0_4px_20px_rgba(0,0,0,0.04)]"}`} style={{ background: activeTab === "repurposed" ? "linear-gradient(135deg, #0D9488 0%, #14B8A6 100%)" : "white", fontFamily: "var(--font-sans)" }}>
            <Recycle className="w-5 h-5" />
            Repurposed Medicines
          </button>
          <button onClick={() => setActiveTab("new")} className={`flex-1 py-4 px-6 rounded-2xl font-semibold flex items-center justify-center gap-2 transition-all ${activeTab === "new" ? "text-white shadow-[0_12px_40px_rgba(13,148,136,0.25)]" : "bg-white text-gray-600 hover:bg-gray-50 shadow-[0_4px_20px_rgba(0,0,0,0.04)]"}`} style={{ background: activeTab === "new" ? "linear-gradient(135deg, #0D9488 0%, #14B8A6 100%)" : "white", fontFamily: "var(--font-sans)" }}>
            <Sparkles className="w-5 h-5" />
            New Medicines
          </button>
        </div>

        {/* Medicine Grid */}
        <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" layout>
          <AnimatePresence mode="wait">
            {loading ? (
               <div className="col-span-full flex justify-center py-20"><Loader2 className="animate-spin w-10 h-10 text-teal-600"/></div>
            ) : filteredMedicines.length === 0 ? (
              <motion.div className="col-span-full text-center py-12" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg" style={{ fontFamily: "var(--font-sans)" }}>No medicines found</p>
                <p className="text-gray-400 text-sm mt-2" style={{ fontFamily: "var(--font-sans)" }}>{activeTab === 'repurposed' ? "Waiting for verified donations..." : "Try adjusting your search"}</p>
              </motion.div>
            ) : (
              filteredMedicines.map((medicine, index) => (
                <motion.div key={medicine._id} className="bg-white rounded-2xl p-6 hover:shadow-[0_20px_60px_rgba(0,0,0,0.12)] transition-all duration-300" style={{ boxShadow: "0 8px 30px rgba(0,0,0,0.06)" }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ delay: index * 0.1 }}>
                  <div className="flex items-start justify-between mb-4">
                    {medicine.category === "repurposed" && (
                      <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium" style={{ background: "rgba(13, 148, 136, 0.1)", color: "#0D9488", fontFamily: "var(--font-sans)" }}>
                        <Recycle className="w-4 h-4" />
                        Donated
                      </div>
                    )}
                    {medicine.requiresPrescription && (
                      <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium ml-auto" style={{ background: "rgba(59, 130, 246, 0.1)", color: "#3B82F6", fontFamily: "var(--font-sans)" }}>
                        <FileText className="w-4 h-4" />
                        Rx
                      </div>
                    )}
                  </div>

                  <h3 className="text-2xl font-bold text-gray-900 mb-2 leading-tight" style={{ fontFamily: "var(--font-serif)" }}>
                    {medicine.name}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4 leading-relaxed line-clamp-2" style={{ fontFamily: "var(--font-sans)" }}>
                    {medicine.description || "Verified sustainable medicine"}
                  </p>

                  {medicine.expiryDate && (
                    <p className="text-xs text-gray-500 mb-3" style={{ fontFamily: "var(--font-sans)" }}>
                      Expires: {new Date(medicine.expiryDate).toLocaleDateString()}
                    </p>
                  )}

                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-3xl font-bold" style={{ color: medicine.category === "repurposed" ? "#0D9488" : "#1F2937", fontFamily: "var(--font-serif)" }}>
                          ₹{medicine.price}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500" style={{ fontFamily: "var(--font-sans)" }}>
                      {medicine.quantity} left
                    </p>
                  </div>

                  <motion.button onClick={() => addToCart(medicine)} className="w-full py-3.5 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 text-white relative overflow-hidden group" style={{ background: "linear-gradient(135deg, #0D9488 0%, #14B8A6 100%)", boxShadow: "0 8px 25px rgba(13, 148, 136, 0.25)", fontFamily: "var(--font-sans)" }} whileHover={{ scale: 1.02, boxShadow: "0 12px 35px rgba(13, 148, 136, 0.35)" }} whileTap={{ scale: 0.98 }}>
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                    <Plus className="w-5 h-5 relative z-10" />
                    <span className="relative z-10">Add to Cart</span>
                  </motion.button>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Cart Sidebar */}
      <AnimatePresence>
        {showCart && (
          <>
            <motion.div className="fixed inset-0 bg-black bg-opacity-50 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCart(false)} />
            <motion.div className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-50 overflow-y-auto" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }}>
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Your Cart</h2>
                  <button onClick={() => setShowCart(false)} className="text-gray-400 hover:text-gray-600"><X className="w-6 h-6" /></button>
                </div>
                {cart.length === 0 ? (
                  <div className="text-center py-12"><ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" /><p className="text-gray-500">Your cart is empty</p></div>
                ) : (
                  <>
                    <div className="space-y-4 mb-6">
                      {cart.map((item) => (
                        <div key={item.id} className="bg-gray-50 rounded-xl p-4">
                          <div className="flex justify-between mb-2">
                            <h3 className="font-semibold text-gray-900">{item.name}</h3>
                            <button onClick={() => removeFromCart(item.id)} className="text-red-500 hover:text-red-700"><X className="w-5 h-5" /></button>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <button onClick={() => updateCartQuantity(item.id, -1)} className="w-8 h-8 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center hover:border-emerald-500"><Minus className="w-4 h-4" /></button>
                              <span className="font-medium w-8 text-center">{item.cartQuantity}</span>
                              <button onClick={() => updateCartQuantity(item.id, 1)} className="w-8 h-8 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center hover:border-emerald-500"><Plus className="w-4 h-4" /></button>
                            </div>
                            <p className="font-bold text-emerald-600">₹{item.price * item.cartQuantity}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <motion.button onClick={handleCheckout} className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-4 px-6 rounded-xl font-semibold shadow-lg" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>Proceed to Checkout - ₹{cartTotal}</motion.button>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Checkout Success Modal */}
      <AnimatePresence>
        {showCheckout && (
          <motion.div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="bg-white rounded-3xl p-8 max-w-md w-full" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
              <div className="text-center">
                <motion.div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }}>
                  <CheckCircle className="w-12 h-12 text-white" />
                </motion.div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Placed!</h2>
                <p className="text-gray-600 mb-6">Your medicines will be delivered soon</p>
                <button onClick={() => { setShowCheckout(false); onBack(); }} className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-3 px-6 rounded-xl font-semibold">Continue Shopping</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Prescription Upload (Visual Only for now) */}
      <AnimatePresence>
        {showPrescriptionUpload && (
          <motion.div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="bg-white rounded-3xl p-8 max-w-md w-full" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Upload Prescription</h2>
                <button onClick={() => setShowPrescriptionUpload(false)} className="text-gray-400 hover:text-gray-600"><X className="w-6 h-6" /></button>
              </div>
              {!prescriptionVerified ? (
                <>
                  <p className="text-gray-600 mb-6">This medicine requires a valid prescription.</p>
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center mb-6">
                    <input type="file" accept="image/*,.pdf" onChange={handlePrescriptionUpload} className="hidden" id="prescription-upload" />
                    <label htmlFor="prescription-upload" className="cursor-pointer">
                      {prescriptionFile ? <div><FileText className="w-12 h-12 text-emerald-600 mx-auto mb-2" /><p className="font-medium text-gray-900">{prescriptionFile.name}</p><p className="text-sm text-gray-500 mt-1">Verifying...</p></div> : <><Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" /><p className="text-gray-600 font-medium">Upload Prescription</p></>}
                    </label>
                  </div>
                </>
              ) : (
                <div className="text-center py-6">
                   <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4"/>
                   <h3 className="text-xl font-bold">Verified!</h3>
                   <button onClick={() => setShowPrescriptionUpload(false)} className="mt-4 w-full bg-teal-600 text-white py-2 rounded-xl">Continue</button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}