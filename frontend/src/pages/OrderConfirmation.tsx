import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarIcon, ArrowRightIcon } from 'lucide-react';
import api from '../api/client';

export function OrderConfirmation() {
  const [params] = useSearchParams();
  const orderId = params.get('id');
  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(!!orderId);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    let destroy: (() => void) | undefined;
    import('../three/successBurst').then((mod) => {
      destroy = mod.init();
    });
    return () => destroy?.();
  }, []);

  useEffect(() => {
    if (!orderId) return;
    api.get(`/api/orders/${orderId}/`)
      .then(({ data }) => setOrder(data))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [orderId]);

  const orderDisplay = order
    ? `LM-${new Date(order.created_at).getFullYear()}-${String(order.id).padStart(4, '0')}`
    : orderId
      ? `LM-${new Date().getFullYear()}-${String(orderId).padStart(4, '0')}`
      : '...';

  return (
    <div className="min-h-screen bg-brand-ivory pt-32 pb-24 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Confetti Dots */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, duration: 1 }}
        className="absolute top-1/4 left-1/4 w-2 h-2 rounded-full bg-brand-rose" />
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.7, duration: 1 }}
        className="absolute top-1/3 right-1/4 w-3 h-3 rounded-full bg-brand-gold" />
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.6, duration: 1 }}
        className="absolute bottom-1/3 left-1/3 w-2 h-2 rounded-full bg-brand-peach" />

      <div className="max-w-xl w-full px-6 text-center z-10">
        {/* Animated Checkmark */}
        <div className="flex justify-center mb-10">
          <svg className="w-24 h-24" viewBox="0 0 100 100">
            <motion.circle
              cx="50" cy="50" r="45"
              fill="none" stroke="#40A798" strokeWidth="2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }} />
            <motion.path
              d="M30 50 L45 65 L70 35"
              fill="none" stroke="#40A798" strokeWidth="3"
              strokeLinecap="round" strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4, delay: 0.6, ease: 'easeOut' }} />
          </svg>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}>

          <h1 className="font-serif text-5xl text-brand-brown mb-4">Order Confirmed!</h1>
          <p className="text-brand-taupe text-lg mb-8">
            Thank you for your order. Your ritual is on its way.
          </p>

          <div className="inline-block bg-brand-peach text-brand-rose text-sm font-bold tracking-wider uppercase px-4 py-2 rounded-full mb-8">
            ORDER #{orderDisplay}
          </div>

          {/* Order summary — shown once API data loads */}
          {order && (
            <div className="bg-white border border-brand-beige rounded-2xl p-6 mb-6 text-left">
              <h2 className="font-serif text-xl text-brand-brown mb-4">Order Summary</h2>
              <div className="space-y-3">
                {order.items?.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b border-brand-beige/50 last:border-0">
                    <div className="flex items-center gap-3">
                      {item.product_image && (
                        <img src={item.product_image} alt={item.product_name} className="w-10 h-10 rounded-lg object-cover bg-brand-blush" />
                      )}
                      <div>
                        <div className="text-sm font-medium text-brand-brown">{item.product_name}</div>
                        <div className="text-xs text-brand-taupe">Qty {item.quantity}</div>
                      </div>
                    </div>
                    <span className="text-sm text-brand-taupe">
                      ${(parseFloat(item.unit_price) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between pt-4 font-medium text-brand-brown">
                <span>Total</span>
                <span>${parseFloat(order.total_price).toFixed(2)}</span>
              </div>
              {order.shipping_address && (
                <div className="mt-4 pt-4 border-t border-brand-beige/50 text-sm text-brand-taupe">
                  <div className="font-medium text-brand-brown mb-1">Shipping to</div>
                  {order.shipping_address.street}, {order.shipping_address.city}, {order.shipping_address.country}
                </div>
              )}
            </div>
          )}

          {!order && !isLoading && (
            <div className="bg-white border border-brand-beige rounded-2xl p-8 mb-10 shadow-sm">
              <div className="flex items-center justify-center gap-3 text-brand-brown font-medium mb-4">
                <CalendarIcon className="w-5 h-5 text-brand-rose" />
                <span>Estimated arrival: 3–5 business days</span>
              </div>
              <p className="text-sm text-brand-taupe">
                We've sent a confirmation email with your order details and tracking information.
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/account"
              className="w-full sm:w-auto px-8 py-4 bg-brand-rose text-brand-ivory rounded text-sm font-medium hover:bg-brand-brown transition-colors">
              View My Orders
            </Link>
            <Link
              to="/shop"
              className="w-full sm:w-auto px-8 py-4 border border-brand-brown text-brand-brown rounded text-sm font-medium hover:bg-brand-brown hover:text-brand-ivory transition-colors">
              Continue Shopping
            </Link>
          </div>

          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 text-brand-taupe hover:text-brand-rose transition-colors text-sm font-medium">
            Back to Home <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
