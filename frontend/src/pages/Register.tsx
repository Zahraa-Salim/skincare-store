import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckIcon } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { useAuth, type RegisterPayload } from '../contexts/AuthContext';
import type { AxiosError } from 'axios';
import { calcSkinType, QUIZ_QUESTIONS, SKIN_TYPE_LABELS, type SkinType } from '../utils/skinTypeCalc';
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
type LocalSkinType = SkinType | null;
export function Register() {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { register } = useAuth();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [calculatedSkinType, setCalculatedSkinType] = useState<LocalSkinType>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [newsletter, setNewsletter] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const quizQuestions = QUIZ_QUESTIONS.map((q) => ({
    id: q.id,
    question: q.q,
    options: q.options,
  }));

  const handleAnswer = (questionId: number, optionIndex: number) => {
    const newAnswers = { ...answers, [questionId]: optionIndex };
    setAnswers(newAnswers);
    if (Object.keys(newAnswers).length === QUIZ_QUESTIONS.length) {
      const result = calcSkinType(newAnswers);
      setCalculatedSkinType(result);
    }
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setFieldErrors({});

    const payload: RegisterPayload = {
      first_name: firstName,
      last_name: lastName,
      email,
      password,
      confirm_password: confirmPwd,
      skin_type: calculatedSkinType ?? undefined,
      newsletter_opt_in: newsletter,
    };

    try {
      await register(payload);
      addToast({ type: 'success', title: 'Account created', message: 'Welcome to Lumière.' });
      navigate('/account');
    } catch (err) {
      const axiosErr = err as AxiosError<Record<string, string[]>>;
      const data = axiosErr.response?.data ?? {};
      const mapped: Record<string, string> = {};
      for (const [key, msgs] of Object.entries(data)) {
        mapped[key] = Array.isArray(msgs) ? msgs[0] : String(msgs);
      }
      setFieldErrors(mapped);
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="min-h-screen flex bg-brand-ivory pt-20 md:pt-0">
      <MetaTags title="Create Account" description="Join Naturals by Earth and discover your perfect botanical skincare ritual." />
      {/* Left Panel - Hidden on mobile */}
      <div className="hidden md:flex md:w-1/2 relative bg-brand-espresso overflow-hidden min-h-screen sticky top-0 self-start h-screen">
        <img
          src="https://images.pexels.com/photos/4041388/pexels-photo-4041388.jpeg?auto=compress&w=1200"
          alt="Botanical ingredients"
          className="absolute inset-0 w-full h-full object-cover object-center"
          onError={(e) => { (e.target as HTMLImageElement).style.opacity = '0'; }} />

        <div className="absolute inset-0 bg-gradient-to-t from-brand-espresso/90 via-brand-espresso/40 to-transparent" />

        <div className="absolute bottom-12 left-10 right-10 z-10">
          <p className="font-serif italic text-brand-ivory text-2xl leading-relaxed max-w-md">
            "Begin the ritual. Your skin will thank you."
          </p>
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-full md:w-1/2 md:ml-auto flex items-center justify-center p-6 md:p-12 min-h-screen">
        <motion.div
          className="w-full max-w-[480px] py-12"
          variants={staggerContainer}
          initial="hidden"
          animate="visible">
          
          <motion.div variants={staggerItem} className="mb-8">
            <h1 className="font-serif text-4xl text-brand-brown mb-2">
              Create Your Account
            </h1>
            <p className="text-brand-taupe">
              Begin your personalized skincare ritual.
            </p>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <motion.div variants={staggerItem}>
                <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-2">
                  First Name
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none transition-all text-brand-brown" />
                {fieldErrors.first_name && (
                  <p className="mt-1 text-xs text-red-500">{fieldErrors.first_name}</p>
                )}
              </motion.div>
              <motion.div variants={staggerItem}>
                <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-2">
                  Last Name
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none transition-all text-brand-brown" />
                {fieldErrors.last_name && (
                  <p className="mt-1 text-xs text-red-500">{fieldErrors.last_name}</p>
                )}
              </motion.div>
            </div>

            <motion.div variants={staggerItem}>
              <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-2">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none transition-all text-brand-brown" />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-red-500">{fieldErrors.email}</p>
              )}
            </motion.div>

            <div className="grid grid-cols-2 gap-4">
              <motion.div variants={staggerItem}>
                <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-2">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none transition-all text-brand-brown" />
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-red-500">{fieldErrors.password}</p>
                )}
              </motion.div>
              <motion.div variants={staggerItem}>
                <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPwd}
                  onChange={e => setConfirmPwd(e.target.value)}
                  className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none transition-all text-brand-brown" />
                {fieldErrors.confirm_password && (
                  <p className="mt-1 text-xs text-red-500">{fieldErrors.confirm_password}</p>
                )}
              </motion.div>
            </div>

            {/* SKIN TYPE QUIZ */}
            <motion.div variants={staggerItem} className="pt-6 pb-2">
              <div className="h-[1px] w-full bg-brand-beige mb-6" />
              <h2 className="font-serif text-2xl text-brand-brown mb-6">
                Help us personalize your experience
              </h2>

              <div className="space-y-6">
                {quizQuestions.map((q) =>
                <div key={q.id}>
                    <p className="text-sm font-medium text-brand-brown mb-3">
                      {q.question}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {q.options.map((opt, idx) => {
                      const isSelected = answers[q.id] === idx;
                      return (
                        <motion.button
                          key={idx}
                          type="button"
                          onClick={() => handleAnswer(q.id, idx)}
                          whileTap={{
                            scale: 0.98
                          }}
                          className={`relative p-3 text-left border rounded text-sm transition-all duration-300 ${isSelected ? 'border-brand-rose bg-brand-rose/5 text-brand-brown shadow-sm' : 'border-brand-beige hover:border-brand-rose/50 text-brand-taupe'}`}>
                          
                            {opt}
                            {isSelected &&
                          <motion.div
                            initial={{
                              scale: 0
                            }}
                            animate={{
                              scale: 1
                            }}
                            className="absolute top-3 right-3 text-brand-rose">
                            
                                <CheckIcon className="w-4 h-4" />
                              </motion.div>
                          }
                          </motion.button>);

                    })}
                    </div>
                  </div>
                )}
              </div>

              {calculatedSkinType &&
              <motion.div
                initial={{
                  opacity: 0,
                  y: 10
                }}
                animate={{
                  opacity: 1,
                  y: 0
                }}
                className="mt-6 inline-flex items-center gap-2 bg-brand-peach px-4 py-2 rounded-full">
                
                  <span className="text-xs font-bold tracking-wider uppercase text-brand-rose">
                    Based on your answers: {SKIN_TYPE_LABELS[calculatedSkinType!]} Skin ✓
                  </span>
                </motion.div>
              }
            </motion.div>

            <motion.div
              variants={staggerItem}
              className="flex items-start gap-3 pt-2">
              
              <div className="relative flex items-center justify-center mt-1">
                <input
                  type="checkbox"
                  id="newsletter"
                  checked={newsletter}
                  onChange={e => setNewsletter(e.target.checked)}
                  className="peer appearance-none w-4 h-4 border border-brand-beige rounded checked:bg-brand-rose checked:border-brand-rose transition-colors cursor-pointer" />
                
                <CheckIcon className="w-3 h-3 text-white absolute pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" />
              </div>
              <label
                htmlFor="newsletter"
                className="text-sm text-brand-taupe cursor-pointer leading-relaxed">
                
                Join our ritual newsletter for skin tips and early access
              </label>
            </motion.div>

            <motion.div variants={staggerItem} className="pt-4">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 bg-brand-rose text-brand-ivory rounded font-medium hover:bg-brand-brown transition-colors disabled:opacity-70 flex items-center justify-center">
                
                {isLoading ?
                <div className="w-5 h-5 border-2 border-brand-ivory/30 border-t-brand-ivory rounded-full animate-spin" /> :

                'Create Account'
                }
              </button>
            </motion.div>
          </form>

          <motion.div variants={staggerItem} className="mt-8 text-center">
            <Link
              to="/login"
              className="text-sm text-brand-taupe hover:text-brand-brown transition-colors">
              
              Already have an account?{' '}
              <span className="text-brand-rose">Sign in →</span>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>);

}