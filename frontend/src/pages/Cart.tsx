import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MinusIcon, PlusIcon, XIcon, ArrowRightIcon } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import api from '../api/client';
const sectionVariants = {
  hidden: {
    opacity: 0,
    y: 20
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.08
    }
  }
};
const itemVariants = {
  hidden: {
    opacity: 0,
    y: 20
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1]
    }
  }
};
export function Cart() {
  const { items, removeFromCart, updateQuantity, cartCount, cartTotal } =
  useCart();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [isValidatingPromo, setIsValidatingPromo] = useState(false);
  const [isPromoExpanded, setIsPromoExpanded] = useState(false);
  const FREE_SHIPPING_THRESHOLD = 75;
  const shipping = cartTotal >= FREE_SHIPPING_THRESHOLD ? 0 : 5.95;
  const tax = cartTotal * 0.08;
  const discountAmount = appliedPromo?.discountAmount ?? 0;
  const finalTotal = cartTotal + shipping + tax - discountAmount;
  const progressToFreeShipping = Math.min(
    cartTotal / FREE_SHIPPING_THRESHOLD * 100,
    100
  );
  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    setIsValidatingPromo(true);
    try {
      const { data } = await api.post('/api/orders/validate-coupon/', {
        code: promoCode.trim(),
        cart_total: cartTotal,
      });
      setAppliedPromo({ code: promoCode.trim().toUpperCase(), discountAmount: data.discount_amount });
      setPromoCode('');
      addToast({ type: 'success', title: 'Promo Applied', message: `$${data.discount_amount.toFixed(2)} discount applied.` });
    } catch (err: any) {
      const msg = err.response?.data?.error ?? 'Invalid promo code.';
      addToast({ type: 'error', title: 'Invalid Code', message: msg });
    } finally {
      setIsValidatingPromo(false);
    }
  };
  const handleRemovePromo = () => {
    setAppliedPromo(null);
  };
  const handleQuantityChange = (
  id: string,
  currentQty: number,
  maxStock: number,
  change: number) =>
  {
    const newQty = currentQty + change;
    if (newQty > maxStock) {
      addToast({
        type: 'info',
        title: 'Maximum stock reached',
        message: 'You have reached the maximum available stock for this item.'
      });
      return;
    }
    if (newQty < 1) return;
    updateQuantity(id, newQty);
  };
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-brand-ivory pt-32 pb-24 flex flex-col items-center justify-center px-6">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={sectionVariants}
          className="text-center max-w-md w-full flex flex-col items-center">
          
          <motion.div variants={itemVariants} className="mb-8 text-brand-beige">
            <svg
              width="120"
              height="120"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round">
              
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
          </motion.div>
          <motion.h1
            variants={itemVariants}
            className="font-serif text-4xl text-brand-brown mb-4">
            
            Your ritual bag is empty
          </motion.h1>
          <motion.p variants={itemVariants} className="text-brand-taupe mb-8">
            Discover our collection of botanical skincare and begin your new
            ritual.
          </motion.p>
          <motion.div
            variants={itemVariants}
            className="flex flex-col gap-4 w-full">
            
            <Link
              to="/shop"
              className="w-full border border-brand-brown text-brand-brown py-4 rounded text-sm font-medium hover:bg-brand-brown hover:text-brand-ivory transition-colors text-center">
              
              Explore Products
            </Link>
            <Link
              to="/shop"
              className="text-brand-taupe hover:text-brand-rose transition-colors text-sm font-medium flex items-center justify-center gap-2">
              
              Continue Shopping <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </motion.div>
        </motion.div>
      </div>);

  }
  return (
    <div className="min-h-screen bg-brand-ivory pt-32 pb-24">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={sectionVariants}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Cart Items Column */}
          <div className="lg:col-span-8">
            <motion.div
              variants={itemVariants}
              className="flex items-center gap-4 mb-8">
              
              <h1 className="font-serif text-4xl text-brand-brown">
                Your Ritual Bag
              </h1>
              <span className="bg-brand-peach text-brand-rose text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            </motion.div>

            <motion.div className="space-y-6">
              <AnimatePresence initial={false}>
                {items.map((item) =>
                <motion.div
                  key={item.id}
                  layout
                  initial={{
                    opacity: 0,
                    y: 20
                  }}
                  animate={{
                    opacity: 1,
                    y: 0
                  }}
                  exit={{
                    opacity: 0,
                    x: -40,
                    height: 0,
                    marginBottom: 0
                  }}
                  transition={{
                    duration: 0.3,
                    ease: 'easeOut'
                  }}
                  className="flex gap-6 pb-6 border-b border-brand-beige last:border-0">
                  
                    <Link to={`/shop/${item.id}`} className="shrink-0">
                      <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-xl border border-brand-beige" />
                    
                    </Link>
                    <div className="flex-grow flex flex-col justify-between">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            {item.skinType &&
                          <span className="bg-brand-peach text-brand-rose text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full">
                                {item.skinType}
                              </span>
                          }
                            {item.category &&
                          <span className="text-[10px] uppercase tracking-wider text-brand-taupe">
                                {item.category}
                              </span>
                          }
                          </div>
                          <Link to={`/shop/${item.id}`}>
                            <h3 className="font-serif text-lg text-brand-brown hover:text-brand-rose transition-colors">
                              {item.name}
                            </h3>
                          </Link>
                        </div>
                        <div className="font-serif text-lg text-brand-rose whitespace-nowrap">
                          ${(item.price * item.quantity).toFixed(2)}
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center border border-brand-beige rounded-full px-2 py-1">
                          <button
                          onClick={() =>
                          handleQuantityChange(
                            item.id,
                            item.quantity,
                            item.maxStock,
                            -1
                          )
                          }
                          disabled={item.quantity <= 1}
                          className="p-1 text-brand-taupe hover:text-brand-brown disabled:opacity-30 transition-colors">
                          
                            <MinusIcon className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-sm font-medium text-brand-brown">
                            {item.quantity}
                          </span>
                          <button
                          onClick={() =>
                          handleQuantityChange(
                            item.id,
                            item.quantity,
                            item.maxStock,
                            1
                          )
                          }
                          disabled={item.quantity >= item.maxStock}
                          className="p-1 text-brand-taupe hover:text-brand-brown disabled:opacity-30 transition-colors">
                          
                            <PlusIcon className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-xs text-brand-taupe hover:text-brand-rose transition-colors underline underline-offset-4">
                        
                          Remove
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="mt-10 bg-brand-blush/50 rounded-xl p-6 border border-brand-beige">
              
              <div className="flex justify-between text-sm mb-3">
                <span className="text-brand-brown font-medium">
                  {cartTotal >= FREE_SHIPPING_THRESHOLD ?
                  '🎉 Free shipping unlocked!' :
                  `You're $${(FREE_SHIPPING_THRESHOLD - cartTotal).toFixed(2)} away from free shipping!`}
                </span>
              </div>
              <div className="h-1.5 w-full bg-brand-beige/50 rounded-full overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${cartTotal >= FREE_SHIPPING_THRESHOLD ? 'bg-brand-gold' : 'bg-brand-rose'}`}
                  initial={{
                    width: 0
                  }}
                  animate={{
                    width: `${progressToFreeShipping}%`
                  }}
                  transition={{
                    duration: 0.8,
                    ease: 'easeOut'
                  }} />
                
              </div>
            </motion.div>
          </div>

          {/* Order Summary Column */}
          <motion.div variants={itemVariants} className="lg:col-span-4">
            <div className="sticky top-28 bg-brand-ivory border border-brand-beige rounded-2xl p-8 shadow-[0_4px_24px_rgba(44,24,16,0.03)]">
              <h2 className="font-serif text-2xl text-brand-brown mb-6">
                Order Summary
              </h2>

              <div className="space-y-4 text-sm text-brand-taupe mb-6">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-brand-brown">
                    ${cartTotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="text-brand-brown">
                    {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Tax</span>
                  <span className="text-brand-brown">${tax.toFixed(2)}</span>
                </div>
                {appliedPromo &&
                <div className="flex justify-between text-brand-rose">
                    <span>Discount ({appliedPromo.code})</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                }
              </div>

              <div className="border-t-2 border-brand-beige pt-4 mb-6 flex justify-between items-end">
                <span className="text-brand-brown font-medium">Total</span>
                <span className="font-serif text-2xl text-brand-brown">
                  ${finalTotal.toFixed(2)}
                </span>
              </div>

              <div className="mb-8">
                <button
                  onClick={() => setIsPromoExpanded(!isPromoExpanded)}
                  className="text-sm text-brand-taupe hover:text-brand-brown transition-colors flex items-center gap-2 mb-3">
                  
                  {isPromoExpanded ?
                  <MinusIcon className="w-3 h-3" /> :

                  <PlusIcon className="w-3 h-3" />
                  }
                  Promo Code
                </button>
                <AnimatePresence>
                  {isPromoExpanded &&
                  <motion.div
                    initial={{
                      height: 0,
                      opacity: 0
                    }}
                    animate={{
                      height: 'auto',
                      opacity: 1
                    }}
                    exit={{
                      height: 0,
                      opacity: 0
                    }}
                    className="overflow-hidden">
                    
                      {appliedPromo ?
                    <div className="flex items-center justify-between bg-brand-peach/30 border border-brand-rose/20 rounded px-3 py-2">
                          <span className="text-sm text-brand-rose font-medium">
                            {appliedPromo.code}
                          </span>
                          <button
                        onClick={handleRemovePromo}
                        className="text-brand-rose hover:text-brand-brown">
                        
                            <XIcon className="w-4 h-4" />
                          </button>
                        </div> :

                    <div className="flex gap-2">
                          <input
                        type="text"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        placeholder="Enter code"
                        className="flex-grow bg-transparent border border-brand-beige rounded px-3 py-2 text-sm focus:outline-none focus:border-brand-rose transition-colors" />
                      
                          <button
                        onClick={handleApplyPromo}
                        disabled={isValidatingPromo}
                        className="px-4 py-2 border border-brand-brown text-brand-brown rounded text-sm font-medium hover:bg-brand-brown hover:text-brand-ivory transition-colors disabled:opacity-50">

                            {isValidatingPromo ? '...' : 'Apply'}
                          </button>
                        </div>
                    }
                    </motion.div>
                  }
                </AnimatePresence>
              </div>

              <button
                onClick={() => navigate('/checkout', { state: appliedPromo ? { coupon_code: appliedPromo.code, coupon_discount: appliedPromo.discountAmount } : undefined })}
                className="w-full bg-brand-rose text-brand-ivory py-4 rounded text-sm font-medium hover:bg-brand-brown transition-colors shadow-lg">
                
                Proceed to Checkout
              </button>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>);

}