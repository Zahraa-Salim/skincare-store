import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRightIcon, SparklesIcon } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';
import { MetaTags } from '../components/MetaTags';
import { useToast } from '../contexts/ToastContext';
import api from '../api/client';
import { calcSkinType, QUIZ_QUESTIONS, SKIN_TYPE_LABELS, SKIN_TYPE_COPY, type SkinType } from '../utils/skinTypeCalc';

// ---------------------------------------------------------------------------
// Slide animation variants
// ---------------------------------------------------------------------------
const slideVariants = {
  enter: { x: 60, opacity: 0 },
  center: { x: 0, opacity: 1 },
  exit: { x: -60, opacity: 0 },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export function RoutineFinder() {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();

  const [step, setStep] = useState<'intro' | number | 'results'>('intro');
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [skinType, setSkinType] = useState<SkinType | ''>('');
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Mount ambient orbs
  useEffect(() => {
    let destroy: (() => void) | undefined;
    import('../three/floatingOrbs').then((mod) => { destroy = mod.init(); });
    return () => destroy?.();
  }, []);

  const handleAnswer = (questionId: number, optionIndex: number) => {
    const newAnswers = { ...answers, [questionId]: optionIndex };
    setAnswers(newAnswers);

    const currentQ = step as number;
    if (currentQ < QUIZ_QUESTIONS.length) {
      setStep(currentQ + 1);
    } else {
      const result = calcSkinType(newAnswers);
      setSkinType(result);
      fetchResults(result);
    }
  };

  const fetchResults = async (result: SkinType) => {
    setStep('results');
    setIsLoading(true);

    // Optionally save skin type to profile
    if (isAuthenticated) {
      api.patch('/api/auth/users/me/', { skin_type: result }).then(() => {
        addToast({ type: 'success', title: 'Skin profile saved', message: `We've updated your profile to ${SKIN_TYPE_LABELS[result]} skin.` });
      }).catch(() => {});
    }

    try {
      const { data } = await api.get('/api/products/', {
        params: { skin_type: result, page_size: 8 },
      });
      const results = data.results ?? data;
      setProducts(results.map((p: any) => ({
        id: p.id,
        productId: p.id,
        slug: p.slug,
        name: p.name,
        price: parseFloat(p.price),
        image: p.primary_image ?? null,
        maxStock: p.stock ?? 0,
        category: p.category_name,
        skinType: p.skin_type,
        subtotal: 0,
        rating: 0,
        reviews: 0,
        description: p.description ?? '',
      })));
    } catch {
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const restart = () => {
    setStep('intro');
    setAnswers({});
    setSkinType('');
    setProducts([]);
  };

  const currentIndex = typeof step === 'number' ? step - 1 : -1;
  const progress = typeof step === 'number' ? ((step - 1) / QUIZ_QUESTIONS.length) * 100 : step === 'results' ? 100 : 0;

  return (
    <div className="min-h-screen bg-brand-ivory pt-24 pb-20">
      <MetaTags title="Skin Quiz" description="Answer a few questions and discover the perfect botanical skincare routine for your skin type." />
      <div className="max-w-2xl mx-auto px-6">

        {/* Progress bar (visible during quiz) */}
        {(typeof step === 'number' || step === 'results') && (
          <div className="mb-10">
            <div className="h-[2px] bg-brand-beige rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-brand-rose rounded-full"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4 }} />
            </div>
            {typeof step === 'number' && (
              <p className="text-xs text-brand-taupe mt-2 tracking-wider">
                Step {step} of {QUIZ_QUESTIONS.length}
              </p>
            )}
          </div>
        )}

        <AnimatePresence mode="wait">

          {/* --- Intro --- */}
          {step === 'intro' && (
            <motion.div
              key="intro"
              variants={slideVariants}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.4 }}
              className="text-center py-12">
              <div className="w-16 h-16 bg-brand-peach rounded-full flex items-center justify-center mx-auto mb-8">
                <SparklesIcon className="w-7 h-7 text-brand-rose stroke-[1.5]" />
              </div>
              <h1 className="font-serif text-4xl md:text-5xl text-brand-brown mb-4">
                Find your perfect ritual
              </h1>
              <p className="text-brand-taupe text-lg mb-10 max-w-md mx-auto">
                Answer 3 quick questions and we'll recommend products tailored to your unique skin profile.
              </p>
              <button
                onClick={() => setStep(1)}
                className="px-10 py-4 bg-brand-rose text-brand-ivory rounded text-sm font-medium hover:bg-brand-brown transition-colors inline-flex items-center gap-2">
                Start Quiz <ArrowRightIcon className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {/* --- Questions --- */}
          {typeof step === 'number' && (
            <motion.div
              key={`q-${step}`}
              variants={slideVariants}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.35 }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-[1px] bg-brand-rose" />
                <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-rose">
                  Question {step}
                </span>
              </div>
              <h2 className="font-serif text-3xl md:text-4xl text-brand-brown mb-10">
                {QUIZ_QUESTIONS[currentIndex].q}
              </h2>
              <div className="space-y-4">
                {QUIZ_QUESTIONS[currentIndex].options.map((label, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAnswer(QUIZ_QUESTIONS[currentIndex].id, idx)}
                    className="w-full text-left px-6 py-4 border border-brand-beige rounded-xl text-brand-brown hover:border-brand-rose hover:bg-brand-peach/20 transition-all duration-200 font-medium">
                    {label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* --- Results --- */}
          {step === 'results' && (
            <motion.div
              key="results"
              variants={slideVariants}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.4 }}>
              <div className="text-center mb-12">
                <div className="inline-block bg-brand-peach text-brand-rose text-[11px] font-bold tracking-[0.2em] uppercase px-4 py-2 rounded-full mb-4">
                  Your Skin Type
                </div>
                <h2 className="font-serif text-4xl md:text-5xl text-brand-brown mb-3">
                  {skinType ? SKIN_TYPE_COPY[skinType as SkinType].headline : ''}
                </h2>
                <p className="text-brand-taupe mb-2">
                  {skinType ? SKIN_TYPE_COPY[skinType as SkinType].subtext : ''}
                </p>
                <button onClick={restart} className="text-sm text-brand-taupe hover:text-brand-rose transition-colors underline underline-offset-2">
                  Retake quiz
                </button>
              </div>

              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="bg-brand-beige/40 rounded-xl aspect-[4/5] animate-pulse" />
                  ))}
                </div>
              ) : products.length > 0 ? (
                <>
                  <h3 className="font-serif text-2xl text-brand-brown mb-6">
                    Shop for {skinType ? SKIN_TYPE_LABELS[skinType as SkinType] : ''} Skin
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {products.map((p) => (
                      <ProductCard
                        key={p.slug}
                        product={p as any}
                        onAddToCart={addToCart as any}
                        onToggleWishlist={toggleWishlist}
                        isInWishlist={isInWishlist(p.slug)} />
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <p className="text-brand-taupe mb-6">No products found for your skin type yet.</p>
                  <Link
                    to="/shop"
                    className="inline-flex items-center gap-2 px-8 py-4 border border-brand-brown text-brand-brown rounded text-sm font-medium hover:bg-brand-brown hover:text-brand-ivory transition-colors">
                    Browse All Products <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
