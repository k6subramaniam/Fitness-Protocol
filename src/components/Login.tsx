import React from 'react';
import { motion } from 'motion/react';
import { LogIn, ShieldCheck, Zap, Target } from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase';

export default function Login() {
  const handleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-brand-orange/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-blue-500/20 rounded-full blur-[120px]" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm space-y-12 relative z-10"
      >
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-brand-orange rounded-3xl mx-auto flex items-center justify-center shadow-[0_0_40px_rgba(255,107,0,0.3)]">
            <Zap className="w-10 h-10 text-white fill-white" />
          </div>
          <h1 className="text-4xl font-display font-bold text-white tracking-tighter">
            FITNESS<br />PROTOCOL
          </h1>
          <p className="text-gray-500 font-medium">Elite Performance Tracking</p>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            <FeatureItem icon={<ShieldCheck className="w-5 h-5 text-brand-green" />} text="Secure Cloud Sync" />
            <FeatureItem icon={<Target className="w-5 h-5 text-brand-orange" />} text="Personalized Goals" />
            <FeatureItem icon={<Zap className="w-5 h-5 text-blue-500" />} text="Real-time Coaching" />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleLogin}
            className="w-full flex items-center justify-center gap-4 p-5 bg-white text-black font-bold rounded-2xl shadow-2xl transition-all"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
            Sign in with Google
          </motion.button>
        </div>

        <p className="text-center text-[10px] text-gray-600 uppercase tracking-[0.2em] font-bold">
          By continuing, you agree to the Protocol Terms
        </p>
      </motion.div>
    </div>
  );
}

function FeatureItem({ icon, text }: { icon: React.ReactNode, text: string }) {
  return (
    <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
      {icon}
      <span className="text-sm font-bold text-white">{text}</span>
    </div>
  );
}
