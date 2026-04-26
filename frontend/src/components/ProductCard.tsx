import React, { lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HeartIcon, LeafIcon } from 'lucide-react';
import { CartItem } from '../contexts/CartContext';

interface ProductCardProps {
  product: Omit<CartItem, 'quantity'> & {
    rating: number;
    reviews: number;
    description: string;
  };
  onAddToCart: (product: Omit<CartItem, 'quantity'>) => void;
  onToggleWishlist: (id: string, name: string) => void;
  isInWishlist: boolean;
}

export function ProductCard({
  product,
  onAddToCart,
  onToggleWishlist,
  isInWishlist
}: ProductCardProps) {
  const isSoldOut = product.maxStock === 0;
  const [imageError, setImageError] = useState(false);
  const [cartState, setCartState] = useState<'idle' | 'adding' | 'added'>('idle');
  const [particles, setParticles] = useState(false);

  const handleAddToCart = async () => {
    if (isSoldOut || cartState !== 'idle') return;
    setCartState('adding');
    setParticles(true);
    setTimeout(() => setParticles(false), 700);
    await onAddToCart(product);
    setCartState('added');
    setTimeout(() => setCartState('idle'), 2000);
  };

  const renderStars = (rating: number) => {
    return Array(5)
      .fill(0)
      .map((_, i) => (
        <span key={i} className={i < Math.round(rating) ? 'text-brand-gold' : 'text-brand-beige'}>
          ★
        </span>
      ));
  };

  return (
    <motion.div
      className="group relative bg-white rounded-2xl overflow-hidden shadow-[0_2px_20px_rgba(61,79,58,0.06)] hover:shadow-[0_8px_40px_rgba(61,79,58,0.12)] hover:ring-1 hover:ring-brand-sage/40 transition-all duration-400 ease-out flex flex-col h-full"
      whileHover={{
        y: -4
      }}>

      {/* Image Container */}
      <div className="relative aspect-[4/5] overflow-hidden bg-brand-blush">
        <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 pointer-events-none" />
        <Link to={`/shop/${product.slug}`} className="block w-full h-full relative z-0">
          {product.image && !imageError ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              loading="lazy"
              onError={() => {
                setImageError(true);
              }} />
          ) : (
            <div className="w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #EDF0E8 0%, #D4DDD1 100%)' }}>
              <LeafIcon className="w-16 h-16 text-brand-rose opacity-30" />
            </div>
          )}
        </Link>

        {/* Skin Type Tag */}
        {product.skinType && (
          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-brand-rose text-[9px] font-bold tracking-[0.25em] uppercase px-3 py-1.5 border-l-2 border-brand-rose z-20">
            {product.skinType}
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            onToggleWishlist(product.slug, product.name);
          }}
          className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white transition-colors z-20 group/heart"
          title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          {/* Ripple ring — plays when adding to wishlist */}
          {isInWishlist && (
            <motion.div
              key={`ring-${isInWishlist}`}
              className="absolute inset-0 rounded-full border-2 border-brand-rose pointer-events-none"
              initial={{ scale: 1, opacity: 0.8 }}
              animate={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          )}

          {/* Burst particles — 8 dots fly outward when heart is filled */}
          {isInWishlist && (
            <div
              key={`burst-${isInWishlist}`}
              className="absolute inset-0 pointer-events-none"
            >
              {[...Array(8)].map((_, i) => {
                const angle = (i / 8) * 360;
                const rad = (angle * Math.PI) / 180;
                const distance = 18;
                return (
                  <motion.div
                    key={i}
                    className="absolute w-1 h-1 rounded-full"
                    style={{
                      background: i % 2 === 0 ? '#5C8A5A' : '#C8A96E',
                      left: '50%',
                      top: '50%',
                    }}
                    initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                    animate={{
                      x: Math.cos(rad) * distance,
                      y: Math.sin(rad) * distance,
                      scale: 0,
                      opacity: 0,
                    }}
                    transition={{
                      duration: 0.5,
                      ease: 'easeOut',
                      delay: i * 0.02,
                    }}
                  />
                );
              })}
            </div>
          )}

          {/* Heart icon with spring scale */}
          <motion.div
            animate={
              isInWishlist
                ? { scale: [1, 1.4, 0.9, 1.1, 1] }
                : { scale: [1, 0.85, 1] }
            }
            transition={{
              duration: isInWishlist ? 0.5 : 0.25,
              ease: 'easeOut',
            }}
          >
            <HeartIcon
              className="w-4 h-4 stroke-[1.5] transition-colors duration-200"
              fill={isInWishlist ? '#5C8A5A' : 'transparent'}
              color={isInWishlist ? '#5C8A5A' : 'currentColor'}
            />
          </motion.div>
        </button>

        {/* Sold Out Overlay */}
        {isSoldOut && (
          <div className="absolute inset-0 bg-brand-espresso/40 flex items-center justify-center backdrop-blur-[2px] z-30 pointer-events-none">
            <span className="bg-brand-ivory text-brand-brown px-4 py-2 text-sm font-semibold tracking-wider uppercase rounded-sm">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <Link to={`/shop/${product.slug}`} className="block mb-2">
          <h3 className="font-serif text-[19px] font-medium leading-snug text-brand-brown group-hover:text-brand-rose transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-2 text-[11px] mb-3">
          <span className="flex gap-0.5">{renderStars(product.rating)}</span>
          <span className="text-brand-taupe/60">({product.reviews})</span>
        </div>

        <p className="text-sm text-brand-taupe line-clamp-2 mb-3 flex-1">
          {product.description}
        </p>

        {/* Price + Add Button Row */}
        <div className="flex items-center justify-between pt-3 border-t border-brand-beige/60 mt-auto">
          <div className="font-sans font-semibold text-[17px] text-brand-brown">
            ${product.price.toFixed(2)}
          </div>

          {/* Circular + button — triggers existing handleAddToCart, preserves cartState animation */}
          <button
            onClick={handleAddToCart}
            disabled={isSoldOut || cartState === 'adding'}
            className="relative w-9 h-9 rounded-full border border-brand-beige flex items-center justify-center hover:border-brand-rose hover:text-brand-rose transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 overflow-hidden"
            title={isSoldOut ? 'Out of Stock' : 'Add to Cart'}
          >
            <AnimatePresence mode="wait">
              {cartState === 'idle' && (
                <motion.span key="idle" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }} transition={{ duration: 0.15 }}
                  className="text-[18px] leading-none text-brand-taupe hover:text-brand-rose">
                  {isSoldOut ? '—' : '+'}
                </motion.span>
              )}
              {cartState === 'adding' && (
                <motion.span key="adding" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                  <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} className="inline-block text-[13px] text-brand-taupe">✦</motion.span>
                </motion.span>
              )}
              {cartState === 'added' && (
                <motion.span key="added" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                  className="text-brand-rose text-[14px]">✓</motion.span>
              )}
            </AnimatePresence>

            {/* Green fill sweep on added */}
            {cartState === 'added' && (
              <motion.div initial={{ scaleX: 0, originX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 bg-brand-rose/10 pointer-events-none rounded-full" />
            )}

            {/* Floating particles */}
            {particles && (
              <div className="absolute inset-0 pointer-events-none overflow-visible">
                {[...Array(6)].map((_, i) => (
                  <motion.div key={i} className="absolute w-1 h-1 rounded-full bg-brand-rose"
                    style={{ left: '50%', top: '50%' }}
                    initial={{ x: 0, y: 0, scale: 1, opacity: 0.8 }}
                    animate={{ x: (i % 2 === 0 ? 1 : -1) * (12 + i * 5), y: -(10 + i * 5), scale: 0, opacity: 0 }}
                    transition={{ duration: 0.6, ease: 'easeOut', delay: i * 0.03 }} />
                ))}
              </div>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
