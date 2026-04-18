import { motion } from 'motion/react';
import { Heart, ShoppingBag, User } from 'lucide-react';

interface SplashScreenProps {
  onSelectRole: (role: 'donor' | 'buyer') => void;
  onViewProfile?: () => void;
  isAuthenticated?: boolean;
}

export function SplashScreen({ onSelectRole, onViewProfile, isAuthenticated }: SplashScreenProps) {
  return (
    <div className="min-h-screen bg-teal-corners flex items-center justify-center p-4 relative overflow-hidden">
      {/* Organic Background Shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full opacity-30"
          style={{
            background: 'radial-gradient(circle, rgba(20,184,166,0.15) 0%, transparent 70%)',
          }}
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.2, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(255,107,107,0.15) 0%, transparent 70%)',
          }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.15, 0.2],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* Profile Button - Fixed Position */}
      {isAuthenticated && onViewProfile && (
        <motion.div
          className="absolute top-6 right-6 z-50"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
        >
          <motion.button
            onClick={onViewProfile}
            className="flex items-center gap-2 bg-white px-5 py-2.5 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.12)] transition-all duration-300"
            style={{ fontFamily: 'var(--font-sans)' }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <User className="w-5 h-5 text-[#0D9488]" />
            <span className="font-medium text-gray-700">Profile</span>
          </motion.button>
        </motion.div>
      )}

      <div className="w-full max-w-6xl relative z-10">
        {/* Split Screen Layout */}
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Branding */}
          <motion.div
            className="text-left space-y-6"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            {/* Logo with Organic Badge */}
            <div className="relative inline-block">
              <motion.div
                className="absolute -left-4 -top-4 w-24 h-24 bg-gradient-to-br from-[#0D9488] to-[#14B8A6] rounded-full opacity-20 blur-2xl"
                animate={{
                  scale: [1, 1.2, 1],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              <motion.h1
                className="text-7xl font-bold text-gray-900 relative"
                style={{ fontFamily: 'var(--font-serif)' }}
                initial={{ y: -30 }}
                animate={{ y: 0 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
              >
                MedDrop
              </motion.h1>
            </div>

            <motion.p
              className="text-xl text-gray-600 leading-relaxed max-w-md"
              style={{ fontFamily: 'var(--font-sans)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
            >
              Giving Unused Medicines a Second Life
            </motion.p>

            {/* Decorative Element with Heart */}
            <motion.div
              className="flex items-center gap-4 pt-4"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <div className="w-16 h-16 bg-gradient-to-br from-[#0D9488] to-[#14B8A6] rounded-2xl flex items-center justify-center shadow-[0_12px_40px_rgba(13,148,136,0.25)] rotate-6 hover:rotate-0 transition-transform duration-300">
                <Heart className="w-8 h-8 text-white fill-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900" style={{ fontFamily: 'var(--font-sans)' }}>
                  Trusted Platform
                </p>
                <p className="text-xs text-gray-500" style={{ fontFamily: 'var(--font-sans)' }}>
                  Making healthcare accessible
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Side - Action Buttons */}
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
          >
            <div className="bg-white rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.08)] p-8 backdrop-blur-sm">
              <p className="text-center text-gray-700 font-medium mb-6" style={{ fontFamily: 'var(--font-sans)' }}>
                Choose your role
              </p>

              <div className="space-y-4">
                <motion.button
                  onClick={() => onSelectRole('donor')}
                  className="w-full py-5 px-6 rounded-2xl font-semibold flex items-center justify-center gap-3 relative overflow-hidden group"
                  style={{
                    background: 'linear-gradient(135deg, #0D9488 0%, #14B8A6 100%)',
                    boxShadow: '0 12px 40px rgba(13, 148, 136, 0.25)',
                    fontFamily: 'var(--font-sans)',
                  }}
                  whileHover={{ 
                    scale: 1.02,
                    boxShadow: '0 16px 50px rgba(13, 148, 136, 0.35)',
                  }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  <Heart className="w-6 h-6 text-white relative z-10" />
                  <span className="text-white relative z-10">Give Medicine</span>
                </motion.button>

                <motion.button
                  onClick={() => onSelectRole('buyer')}
                  className="w-full py-5 px-6 rounded-2xl font-semibold flex items-center justify-center gap-3 bg-white border-2 relative overflow-hidden group"
                  style={{
                    borderColor: '#FF6B6B',
                    color: '#FF6B6B',
                    boxShadow: '0 8px 30px rgba(255, 107, 107, 0.15)',
                    fontFamily: 'var(--font-sans)',
                  }}
                  whileHover={{ 
                    scale: 1.02,
                    boxShadow: '0 12px 40px rgba(255, 107, 107, 0.25)',
                  }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-[#FF6B6B]/0 via-[#FF6B6B]/10 to-[#FF6B6B]/0 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  <ShoppingBag className="w-6 h-6 relative z-10" />
                  <span className="relative z-10">Purchase Medicine</span>
                </motion.button>
              </div>

              {/* Footer Text Inside Card */}
              <motion.p
                className="text-center text-sm text-gray-500 mt-6"
                style={{ fontFamily: 'var(--font-sans)' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.8 }}
              >
                Making healthcare accessible for everyone
              </motion.p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}