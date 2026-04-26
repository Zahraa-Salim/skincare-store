import React, { useEffect, useState } from 'react';
import { Link, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckIcon, LockIcon, ArrowLeftIcon, MapPinIcon } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import api from '../api/client';

const sectionVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
  }
};

export function Checkout() {
  const { items, cartTotal, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const couponCode: string | null = (location.state as any)?.coupon_code ?? null;
  const couponDiscount: number = (location.state as any)?.coupon_discount ?? 0;

  const [step, setStep] = useState<1 | 2>(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  // Auth guard
  if (!isAuthenticated) {
    return <Navigate to="/login?next=/checkout" replace />;
  }

  useEffect(() => {
    if (items.length === 0 && !isProcessing) {
      navigate('/cart');
    }
  }, [items, navigate, isProcessing]);

  useEffect(() => {
    api.get('/api/auth/addresses/').then(({ data }) => {
      const list = data.results ?? data;
      setAddresses(list);
      const def = list.find((a: any) => a.is_default) ?? list[0];
      if (def) setSelectedAddressId(def.id);
    }).catch(() => {});
  }, []);

  const FREE_SHIPPING_THRESHOLD = 75;
  const shipping = cartTotal >= FREE_SHIPPING_THRESHOLD ? 0 : 5.95;
  const tax = cartTotal * 0.08;
  const finalTotal = cartTotal + shipping + tax - couponDiscount;

  const handleCheckout = async () => {
    if (!selectedAddressId) {
      setApiError('Please select a shipping address.');
      return;
    }
    setIsProcessing(true);
    setApiError(null);
    try {
      const { data } = await api.post('/api/orders/checkout/', {
        address_id: selectedAddressId,
        ...(couponCode ? { coupon_code: couponCode } : {}),
      });
      clearCart();
      navigate(`/order-confirmation?id=${data.id}`);
    } catch (err: any) {
      const msg = err.response?.data?.error ?? 'Checkout failed. Please try again.';
      setApiError(msg);
      addToast({ type: 'error', title: 'Checkout Error', message: msg });
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0 && !isProcessing) return null;

  return (
    <div className="min-h-screen bg-brand-ivory pt-28 pb-24">
      <div className="max-w-[1100px] mx-auto px-6 md:px-10">
        {/* Progress Indicator */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={sectionVariants}
          className="mb-12 flex items-center justify-center max-w-md mx-auto">
          <div className="flex items-center w-full">
            <div className="flex flex-col items-center relative z-10">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${step >= 1 ? 'bg-brand-rose text-white' : 'bg-brand-beige text-brand-taupe'}`}>
                {step > 1 ? <CheckIcon className="w-4 h-4" /> : '1'}
              </div>
              <span className="absolute top-10 text-xs font-medium text-brand-brown whitespace-nowrap">Shipping</span>
            </div>
            <div className={`flex-grow h-[2px] transition-colors ${step > 1 ? 'bg-brand-rose' : 'bg-brand-beige'}`} />
            <div className="flex flex-col items-center relative z-10">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${step >= 2 ? 'bg-brand-rose text-white' : 'bg-brand-ivory border-2 border-brand-beige text-brand-taupe'}`}>
                2
              </div>
              <span className={`absolute top-10 text-xs font-medium whitespace-nowrap ${step >= 2 ? 'text-brand-brown' : 'text-brand-taupe'}`}>
                Payment
              </span>
            </div>
            <div className="flex-grow h-[2px] bg-brand-beige" />
            <div className="flex flex-col items-center relative z-10">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium bg-brand-ivory border-2 border-brand-beige text-brand-taupe">
                3
              </div>
              <span className="absolute top-10 text-xs font-medium text-brand-taupe whitespace-nowrap">Confirmation</span>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mt-20">
          {/* Form Column */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {step === 1 &&
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}>

                <h2 className="font-serif text-3xl text-brand-brown mb-8">
                  Select a shipping address
                </h2>

                {addresses.length > 0 ?
                <div className="space-y-4">
                  {addresses.map((addr) =>
                  <button
                    key={addr.id}
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`w-full text-left p-5 border-2 rounded-xl transition-colors ${selectedAddressId === addr.id ? 'border-brand-rose bg-brand-blush/20' : 'border-brand-beige hover:border-brand-taupe bg-white'}`}>
                    <div className="flex items-start gap-3">
                      <div className={`mt-1 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${selectedAddressId === addr.id ? 'border-brand-rose' : 'border-brand-beige'}`}>
                        {selectedAddressId === addr.id &&
                        <div className="w-2 h-2 rounded-full bg-brand-rose" />
                        }
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <MapPinIcon className="w-4 h-4 text-brand-taupe" />
                          <span className="font-medium text-brand-brown text-sm capitalize">
                            {addr.label ?? 'Address'}
                          </span>
                          {addr.is_default &&
                          <span className="text-[10px] uppercase tracking-wider bg-brand-gold/10 text-brand-gold px-2 py-0.5 rounded font-bold">
                            Default
                          </span>
                          }
                        </div>
                        <p className="text-sm text-brand-taupe leading-relaxed">
                          {addr.street}<br />
                          {addr.city}, {addr.postal_code}<br />
                          {addr.country}
                        </p>
                      </div>
                    </div>
                  </button>
                  )}

                  <Link
                    to="/account"
                    className="block text-center text-sm text-brand-rose hover:text-brand-brown transition-colors mt-2">
                    + Add a new address in Account Settings
                  </Link>
                </div> :

                <div className="text-center py-12 border-2 border-dashed border-brand-beige rounded-xl">
                  <MapPinIcon className="w-10 h-10 text-brand-beige mx-auto mb-4" />
                  <p className="text-brand-taupe mb-4">No saved addresses yet.</p>
                  <Link
                    to="/account"
                    className="inline-block px-6 py-3 border border-brand-brown text-brand-brown rounded text-sm font-medium hover:bg-brand-brown hover:text-brand-ivory transition-colors">
                    Add Address in Account Settings
                  </Link>
                </div>
                }

                {apiError &&
                <p className="mt-4 text-sm text-red-500">{apiError}</p>
                }

                <div className="pt-8">
                  <button
                    onClick={() => {
                      if (!selectedAddressId) {
                        setApiError('Please select a shipping address.');
                        return;
                      }
                      setApiError(null);
                      setStep(2);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    disabled={addresses.length === 0}
                    className="w-full bg-brand-brown text-brand-ivory py-4 rounded text-sm font-medium hover:bg-brand-espresso transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    Continue to Payment →
                  </button>
                </div>
              </motion.div>
              }

              {step === 2 &&
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.4 }}>

                <div className="flex items-center gap-4 mb-8">
                  <button
                    onClick={() => setStep(1)}
                    className="text-brand-taupe hover:text-brand-brown transition-colors">
                    <ArrowLeftIcon className="w-5 h-5" />
                  </button>
                  <h2 className="font-serif text-3xl text-brand-brown">Payment Details</h2>
                </div>

                <div className="bg-white border border-brand-beige rounded-xl p-6 mb-8">
                  <div className="flex gap-2 mb-6">
                    <div className="px-3 py-1 border border-brand-beige rounded text-xs font-medium text-brand-taupe">VISA</div>
                    <div className="px-3 py-1 border border-brand-beige rounded text-xs font-medium text-brand-taupe">MC</div>
                    <div className="px-3 py-1 border border-brand-beige rounded text-xs font-medium text-brand-taupe">AMEX</div>
                  </div>
                  <div className="space-y-5">
                    <input type="text" placeholder="Card Number" className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:outline-none focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20" />
                    <div className="grid grid-cols-2 gap-5">
                      <input type="text" placeholder="MM / YY" className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:outline-none focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20" />
                      <input type="text" placeholder="CVV" className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:outline-none focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20" />
                    </div>
                    <input type="text" placeholder="Name on Card" className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:outline-none focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20" />
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 text-sm text-brand-taupe mb-8">
                  <LockIcon className="w-4 h-4" />
                  <span>Your payment is encrypted and secure</span>
                </div>

                {apiError &&
                <p className="mb-4 text-sm text-red-500 text-center">{apiError}</p>
                }

                <button
                  onClick={handleCheckout}
                  disabled={isProcessing}
                  className="w-full bg-brand-rose text-brand-ivory py-4 rounded text-sm font-medium hover:bg-brand-brown transition-colors shadow-lg flex items-center justify-center disabled:opacity-70">
                  {isProcessing ?
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> :
                  'Place Order'
                  }
                </button>
              </motion.div>
              }
            </AnimatePresence>
          </div>

          {/* Order Summary Column */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={sectionVariants}
            className="lg:col-span-5">
            <div className="sticky top-28 bg-brand-ivory border border-brand-beige rounded-2xl p-8 shadow-[0_4px_24px_rgba(44,24,16,0.03)]">
              <h3 className="font-serif text-2xl text-brand-brown mb-6">Order Summary</h3>

              <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
                {items.map((item) =>
                <div key={item.id} className="flex gap-4">
                  <div className="relative">
                    <img
                      src={item.image ?? ''}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-lg border border-brand-beige" />
                    <span className="absolute -top-2 -right-2 bg-brand-taupe text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-grow flex flex-col justify-center">
                    <h4 className="font-serif text-brand-brown leading-tight">{item.name}</h4>
                    <div className="text-brand-rose text-sm mt-1">${(item.price * item.quantity).toFixed(2)}</div>
                  </div>
                </div>
                )}
              </div>

              <div className="border-t border-brand-beige pt-4 space-y-3 text-sm text-brand-taupe mb-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-brand-brown">${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="text-brand-brown">{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Tax</span>
                  <span className="text-brand-brown">${tax.toFixed(2)}</span>
                </div>
                {couponCode && couponDiscount > 0 && (
                  <div className="flex justify-between text-brand-rose">
                    <span>Coupon ({couponCode})</span>
                    <span>-${couponDiscount.toFixed(2)}</span>
                  </div>
                )}
              </div>

              <div className="border-t-2 border-brand-beige pt-4 flex justify-between items-end">
                <span className="text-brand-brown font-medium">Total</span>
                <span className="font-serif text-2xl text-brand-brown">${finalTotal.toFixed(2)}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
