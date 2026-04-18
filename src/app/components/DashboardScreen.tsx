import { motion } from 'motion/react';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Coins, 
  Heart,
  Package,
  Calendar,
  ArrowLeft,
  Award,
  TrendingUp
} from 'lucide-react';
import {type UserData } from './AuthScreen';

interface DashboardScreenProps {
  user: UserData;
  onBack: () => void;
}

export function DashboardScreen({ user, onBack }: DashboardScreenProps) {
  const totalDonations = user.donationHistory.length;
  const totalCreditsEarned = user.donationHistory.reduce((sum, donation) => sum + donation.creditsEarned, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-4 overflow-auto">
      <div className="max-w-4xl mx-auto py-8">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-emerald-600 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          
          <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
            My Dashboard
          </h1>
          <p className="text-gray-600">
            Track your donations and manage your account
          </p>
        </motion.div>

        {/* Profile Card */}
        <motion.div
          className="bg-white rounded-3xl shadow-xl p-8 mb-6"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <div className="flex items-start gap-6">
            <motion.div
              className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center flex-shrink-0"
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
            >
              <User className="w-12 h-12 text-white" />
            </motion.div>
            
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{user.name}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
                    <Mail className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="font-medium text-gray-900">{user.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
                    <Phone className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    <p className="font-medium text-gray-900">{user.phone}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 md:col-span-2">
                  <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Location</p>
                    <p className="font-medium text-gray-900">{user.location}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <motion.div
            className="bg-gradient-to-br from-yellow-400 to-orange-400 rounded-2xl p-6 text-white shadow-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            whileHover={{ scale: 1.05 }}
          >
            <div className="flex items-center gap-3 mb-2">
              <Coins className="w-8 h-8" />
              <p className="text-yellow-100">Available Credits</p>
            </div>
            <p className="text-4xl font-bold">{user.credits}</p>
          </motion.div>

          <motion.div
            className="bg-gradient-to-br from-emerald-400 to-teal-400 rounded-2xl p-6 text-white shadow-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            whileHover={{ scale: 1.05 }}
          >
            <div className="flex items-center gap-3 mb-2">
              <Heart className="w-8 h-8 fill-white" />
              <p className="text-emerald-100">Total Donations</p>
            </div>
            <p className="text-4xl font-bold">{totalDonations}</p>
          </motion.div>

          <motion.div
            className="bg-gradient-to-br from-purple-400 to-pink-400 rounded-2xl p-6 text-white shadow-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            whileHover={{ scale: 1.05 }}
          >
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="w-8 h-8" />
              <p className="text-purple-100">Credits Earned</p>
            </div>
            <p className="text-4xl font-bold">{totalCreditsEarned}</p>
          </motion.div>
        </div>

        {/* Achievement Badge */}
        <motion.div
          className="bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-2xl p-6 mb-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <div className="flex items-center gap-4">
            <motion.div
              className="w-16 h-16 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-full flex items-center justify-center"
              animate={{
                rotate: [0, 10, -10, 10, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                repeatDelay: 3,
              }}
            >
              <Award className="w-8 h-8 text-white" />
            </motion.div>
            <div className="flex-1">
              <h3 className="font-bold text-amber-900 text-lg mb-1">Community Hero</h3>
              <p className="text-amber-700 text-sm">
                You've helped {totalDonations} {totalDonations === 1 ? 'person' : 'people'} access affordable medicines. Keep up the amazing work!
              </p>
            </div>
          </div>
        </motion.div>

        {/* Donation History */}
        <motion.div
          className="bg-white rounded-3xl shadow-xl p-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Package className="w-6 h-6 text-emerald-600" />
            Donation History
          </h2>

          {user.donationHistory.length === 0 ? (
            <div className="text-center py-12">
              <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No donations yet</p>
              <p className="text-gray-400 text-sm mt-2">Start donating to help others!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {user.donationHistory.map((donation, index) => (
                <motion.div
                  key={donation.id}
                  className="border-2 border-gray-100 rounded-xl p-5 hover:border-emerald-200 transition-colors"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 text-lg mb-1">{donation.medicineName}</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Package className="w-4 h-4" />
                          {donation.quantity}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(donation.date).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>
                    
                    <div className="bg-emerald-50 px-4 py-2 rounded-full">
                      <div className="flex items-center gap-1">
                        <Coins className="w-4 h-4 text-emerald-600" />
                        <span className="font-bold text-emerald-600">+{donation.creditsEarned}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg p-3">
                    <p className="text-xs text-emerald-700 flex items-center gap-2">
                      <Heart className="w-4 h-4 fill-emerald-600 text-emerald-600" />
                      Thank you for making a difference in someone's life
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Impact Summary */}
        <motion.div
          className="mt-6 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-8 text-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          <h3 className="text-2xl font-bold mb-4">Your Impact</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-emerald-100 text-sm mb-1">Medicines Donated</p>
              <p className="text-3xl font-bold">{totalDonations}</p>
            </div>
            <div>
              <p className="text-emerald-100 text-sm mb-1">Lives Touched</p>
              <p className="text-3xl font-bold">{totalDonations * 2}+</p>
            </div>
            <div>
              <p className="text-emerald-100 text-sm mb-1">Money Saved for Others</p>
              <p className="text-3xl font-bold">₹{totalDonations * 350}+</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
