import { motion } from 'motion/react';
import { CheckCircle, Coins, Home, Heart, Calendar, Clock, MapPin, Truck } from 'lucide-react';

interface SuccessScreenProps {
  credits: number;
  onReturnHome: () => void;
  pickupDetails?: {
    date: string;
    slot: string;
    address: string;
  };
}

export function SuccessScreen({ credits, onReturnHome, pickupDetails }: SuccessScreenProps) {
  return (
    <div className="min-h-screen bg-teal-corners flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Success Animation */}
        <motion.div
          className="flex justify-center mb-8"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{
            type: "spring",
            stiffness: 200,
            damping: 15,
            duration: 0.8
          }}
        >
          <div className="relative">
            <motion.div
              className="w-32 h-32 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center shadow-2xl"
              animate={{
                boxShadow: [
                  "0 25px 50px -12px rgba(16, 185, 129, 0.25)",
                  "0 25px 50px -12px rgba(16, 185, 129, 0.5)",
                  "0 25px 50px -12px rgba(16, 185, 129, 0.25)",
                ],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <CheckCircle className="w-20 h-20 text-white" strokeWidth={2.5} />
            </motion.div>
            
            {/* Confetti particles */}
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-3 h-3 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full"
                initial={{
                  x: 0,
                  y: 0,
                  scale: 0,
                  opacity: 1,
                }}
                animate={{
                  x: Math.cos((i * Math.PI * 2) / 8) * 100,
                  y: Math.sin((i * Math.PI * 2) / 8) * 100,
                  scale: [0, 1, 0],
                  opacity: [1, 1, 0],
                }}
                transition={{
                  duration: 1.5,
                  delay: 0.3,
                  ease: "easeOut",
                }}
                style={{
                  left: '50%',
                  top: '50%',
                }}
              />
            ))}
          </div>
        </motion.div>

        {/* Success Message */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Donation Successful!
          </h1>
          <p className="text-gray-600 text-lg">
            Thank you for making a difference
          </p>
        </motion.div>

        {/* Credits Card */}
        <motion.div
          className="bg-white rounded-3xl shadow-xl p-8 mb-6"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, type: "spring", stiffness: 150 }}
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <motion.div
              animate={{
                rotate: [0, 10, -10, 10, 0],
              }}
              transition={{
                duration: 0.5,
                delay: 1,
              }}
            >
              <Coins className="w-12 h-12 text-yellow-500" />
            </motion.div>
          </div>
          
         <div className="text-center">
            {/* Changed text to "You will earn" */}
            <p className="text-gray-600 mb-2">You will earn</p>
            
            <motion.div
              className="text-6xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.8, type: "spring", stiffness: 200 }}
            >
              {credits}
            </motion.div>
            
            <p className="text-gray-700 font-semibold text-xl mt-2">Credits</p>
            
            {/* Added clarification note */}
            <p className="text-sm text-teal-600 mt-1 font-medium bg-teal-50 inline-block px-3 py-1 rounded-full">
              Pending Verification
            </p>
          </div>

          <motion.div
            className="mt-6 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.6 }}
          >
            <p className="text-sm text-gray-600 text-center">
              Use these credits to purchase medicines from our platform
            </p>
          </motion.div>
        </motion.div>

        {/* Pickup Details Card */}
        {pickupDetails && (
          <motion.div
            className="bg-white rounded-3xl shadow-xl p-6 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.6 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Truck className="w-6 h-6 text-emerald-600" />
              <h3 className="font-bold text-gray-900 text-lg">Pickup Scheduled</h3>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3 bg-emerald-50 rounded-xl p-4">
                <Calendar className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-600">Pickup Date</p>
                  <p className="font-semibold text-gray-900">{pickupDetails.date}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-teal-50 rounded-xl p-4">
                <Clock className="w-5 h-5 text-teal-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-600">Time Slot</p>
                  <p className="font-semibold text-gray-900">{pickupDetails.slot}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-blue-50 rounded-xl p-4">
                <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-600">Pickup Address</p>
                  <p className="font-semibold text-gray-900">{pickupDetails.address}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-xl p-3">
              <p className="text-sm text-yellow-800">
                📦 Please keep the medicines ready in their original packaging
              </p>
            </div>
          </motion.div>
        )}

        {/* Impact Message */}
        <motion.div
          className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-6 mb-6 text-white"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.6 }}
        >
          <div className="flex items-start gap-3">
            <Heart className="w-6 h-6 mt-1 flex-shrink-0 fill-white" />
            <div>
              <h3 className="font-semibold mb-1">Your Impact</h3>
              <p className="text-sm text-emerald-50">
                Your donation will help someone in need access essential medicines at an affordable cost. Together, we're building a healthier community.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          className="space-y-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.6 }}
        >
          <motion.button
            onClick={onReturnHome}
            className="w-full bg-white text-gray-700 py-4 px-6 rounded-xl shadow-md border-2 border-gray-200 flex items-center justify-center gap-3 font-semibold"
            whileHover={{ scale: 1.02, borderColor: "rgb(110 231 183)" }}
            whileTap={{ scale: 0.98 }}
          >
            <Home className="w-5 h-5" />
            Return to Home
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}