import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { SplashScreen } from './SplashScreen';
import { DonationForm, type DonationData } from './DonationForm';
import { SuccessScreen } from './SuccessScreen';
import { PurchaseScreen } from './PurchaseScreen';
import { ProfilePage } from './ProfilePage'; 
import { toast } from 'sonner';
import API_BASE_URL from '../../config';

type Screen = 'splash' | 'donation' | 'success' | 'purchase' | 'profile';

export function AppFlow() {
  const navigate = useNavigate();
  const [currentScreen, setCurrentScreen] = useState<Screen>('splash');
  
  // 1. Initialize user as null (waiting for load)
  const [user, setUser] = useState<any>(null);
  
  const [earnedCredits, setEarnedCredits] = useState(0);
  const [pickupDetails, setPickupDetails] = useState<{
    date: string;
    slot: string;
    address: string;
  } | null>(null);

  // 2. Load User from LocalStorage on Mount
  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      setUser(JSON.parse(userInfo));
    } else {
      // If no user found, kick them back to login
      navigate('/'); 
    }
  }, [navigate]);

  const handleRoleSelection = (role: 'donor' | 'buyer') => {
    if (role === 'donor') {
      setCurrentScreen('donation');
    } else {
      setCurrentScreen('purchase');
    }
  };

 const handleDonationSubmit = async (data: DonationData) => {
    if (!user) return;

    try {
      const formData = new FormData();
      formData.append('name', data.medicineName);
      formData.append('mrp', data.mrp); // <--- 1. Send MRP for calculation
      formData.append('quantity', data.quantity);
      formData.append('expiryDate', data.expiryDate);
      formData.append('location', data.selectedAddress); // <--- 2. Use Selected Address
      
      if (data.photo) {
        formData.append('image', data.photo);
      }

      const token = user.token;
      
      const res = await fetch(`${API_BASE_URL}/api/medicines/donate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.message || 'Donation failed');

      // 3. GET POTENTIAL CREDITS from Backend Response
      // (The backend calculated it but didn't add it to the user yet)
      const potentialCredits = responseData.medicine?.price || 0;
      setEarnedCredits(potentialCredits); 

      // 4. STOP! Do NOT update user.credits here. 
      // Credits are only added after the Pharmacist verifies.
      // We removed the setUser({...}) and localStorage code here.

      // 5. Set Pickup Details
      const pickupDate = new Date(data.pickupDate);
      setPickupDetails({
        date: pickupDate.toLocaleDateString('en-IN', { 
          day: 'numeric', month: 'long', year: 'numeric' 
        }),
        slot: data.pickupSlot,
        address: data.selectedAddress,
      });

      setCurrentScreen('success');
      toast.success('Donation submitted for verification!');

    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to submit donation');
    }
  };
  const handleReturnHome = () => {
    setCurrentScreen('splash');
  };

  const handleUpdateCredits = (newCredits: number) => {
    if (user) {
      const updatedUser = { ...user, credits: newCredits };
      setUser(updatedUser);
      localStorage.setItem('userInfo', JSON.stringify(updatedUser));
    }
  };

  const handleViewProfile = () => {
    setCurrentScreen('profile');
  };

  const handleLogout = () => {
    // 5. Secure Logout
    localStorage.removeItem('userInfo');
    navigate('/'); // Redirect to MultiRoleLogin
    toast.success('Logged out successfully');
  };

  const handleUpdateUser = (updatedUser: any) => {
    setUser(updatedUser);
    localStorage.setItem('userInfo', JSON.stringify(updatedUser));
  };

  // Prevent rendering until user is loaded
  if (!user) return <div className="min-h-screen bg-soft-green-glow flex items-center justify-center">Loading...</div>;

  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash':
        return (
          <SplashScreen
            onSelectRole={handleRoleSelection}
            onViewProfile={handleViewProfile}
            isAuthenticated={!!user}
          />
        );
      case 'donation':
        return (
          <DonationForm
            onSubmit={handleDonationSubmit}
            onBack={handleReturnHome}
            user={user}
          />
        );
      case 'success':
        return (
          <SuccessScreen
            credits={earnedCredits}
            onReturnHome={handleReturnHome}
            pickupDetails={pickupDetails || undefined}
          />
        );
      case 'purchase':
        return (
          <PurchaseScreen
            user={user}
            onBack={handleReturnHome}
            onUpdateCredits={handleUpdateCredits}
            onUpdateUser={handleUpdateUser}
          />
        );
      case 'profile':
        return (
          <ProfilePage
            user={user}
            onBack={handleReturnHome}
            onLogout={handleLogout}
            onUpdateUser={handleUpdateUser}
          />
        );
      default:
        return (
          <SplashScreen
            onSelectRole={handleRoleSelection}
            onViewProfile={handleViewProfile}
            isAuthenticated={!!user}
          />
        );
    }
  };

  return (
    <div className="size-full">
      {renderScreen()}
    </div>
  );
}