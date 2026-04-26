import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/client';
import type { AxiosError } from 'axios';
import { MetaTags } from '../components/MetaTags';
const staggerContainer = {
  hidden: {
    opacity: 0
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08
    }
  }
};
const staggerItem = {
  hidden: {
    opacity: 0,
    x: 30
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1]
    }
  }
};
export function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setFieldError(null);
    try {
      await login(email, password);
      addToast({ type: 'success', title: 'Welcome back', message: 'Signed in.' });
      const params = new URLSearchParams(window.location.search);
      navigate(params.get('next') ?? '/account');
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string }>;
      const msg = axiosErr.response?.data?.detail ?? 'Invalid credentials.';
      setFieldError(msg);
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="min-h-screen flex bg-brand-ivory pt-20 md:pt-0">
      <MetaTags title="Sign In" description="Sign in to your Naturals by Earth account." />
      {/* Left Panel - Hidden on mobile */}
      <div className="hidden md:flex md:w-1/2 relative bg-brand-espresso overflow-hidden min-h-screen">
        <img
          src="https://images.pexels.com/photos/6621462/pexels-photo-6621462.jpeg?auto=compress&w=1200"
          alt="Natural skincare"
          className="absolute inset-0 w-full h-full object-cover object-center"
          onError={(e) => { (e.target as HTMLImageElement).style.opacity = '0'; }} />

        <div className="absolute inset-0 bg-gradient-to-t from-brand-espresso/90 via-brand-espresso/40 to-transparent" />

        <div className="absolute bottom-12 left-10 right-10 z-10">
          <p className="font-serif italic text-brand-ivory text-2xl leading-relaxed max-w-md">
            "Your skin is a reflection of your rituals. Make them beautiful."
          </p>
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 md:p-12">
        <motion.div
          className="w-full max-w-[440px]"
          variants={staggerContainer}
          initial="hidden"
          animate="visible">
          
          <motion.div variants={staggerItem} className="mb-8">
            <h1 className="font-serif text-4xl text-brand-brown mb-2">
              Welcome Back
            </h1>
            <p className="text-brand-taupe">Sign in to your ritual account.</p>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <motion.div variants={staggerItem}>
              <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-2">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none transition-all text-brand-brown placeholder:text-brand-taupe/50"
                placeholder="hello@example.com" />

            </motion.div>

            <motion.div variants={staggerItem}>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe">
                  Password
                </label>
                <button
                  type="button"
                  className="text-sm text-brand-rose hover:text-brand-brown transition-colors">

                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none transition-all text-brand-brown placeholder:text-brand-taupe/50"
                  placeholder="••••••••" />
                
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-taupe hover:text-brand-brown transition-colors">
                  
                  {showPassword ?
                  <EyeOffIcon className="w-4 h-4" /> :

                  <EyeIcon className="w-4 h-4" />
                  }
                </button>
              </div>
              {fieldError && (
                <p className="mt-1 text-xs text-red-500">{fieldError}</p>
              )}
            </motion.div>

            <motion.div variants={staggerItem} className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 bg-brand-rose text-brand-ivory rounded font-medium hover:bg-brand-brown transition-colors disabled:opacity-70 flex items-center justify-center">
                
                {isLoading ?
                <div className="w-5 h-5 border-2 border-brand-ivory/30 border-t-brand-ivory rounded-full animate-spin" /> :

                'Sign In'
                }
              </button>
            </motion.div>
          </form>

          <motion.div variants={staggerItem} className="mt-8 text-center">
            <Link
              to="/register"
              className="text-sm text-brand-taupe hover:text-brand-brown transition-colors">
              
              New here?{' '}
              <span className="text-brand-rose">Create an account →</span>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>);

}