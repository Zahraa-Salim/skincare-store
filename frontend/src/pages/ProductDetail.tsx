import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRightIcon,
  StarIcon,
  HeartIcon,
  MinusIcon,
  PlusIcon,
  ChevronDownIcon,
  TruckIcon,
  RotateCcwIcon,
  ShieldCheckIcon } from
'lucide-react';
import api from '../api/client';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { ProductCard } from '../components/ProductCard';

export function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();

  const [product, setProduct] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [cartState, setCartState] = useState<'idle' | 'adding' | 'added'>('idle');
  const [activeTab, setActiveTab] = useState<'description' | 'ingredients' | 'reviews'>('description');
  const [isIngredientsOpen, setIsIngredientsOpen] = useState(true);
  const [isHowToUseOpen, setIsHowToUseOpen] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', body: '' });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);

  // Zoom state
  const [zoomStyle, setZoomStyle] = useState({ display: 'none', backgroundPosition: '0% 0%' });
  const imageRef = useRef<HTMLImageElement>(null);

  // 3D viewer
  const viewerContainerRef = useRef<HTMLDivElement>(null);
  const [showViewer, setShowViewer] = useState(false);
  const handleViewerFallback = () => setShowViewer(false);

  useEffect(() => {
    if (!showViewer || !viewerContainerRef.current || !product?.model_url) return;
    const container = viewerContainerRef.current;
    let destroy: (() => void) | undefined;
    import('../three/productViewer').then((mod) => {
      destroy = mod.init(container, product.model_url, handleViewerFallback);
    });
    return () => destroy?.();
  }, [showViewer, product?.model_url]);

  useEffect(() => {
    if (!slug) return;
    setIsLoading(true);
    setNotFound(false);
    setActiveImageIndex(0);

    api.get(`/api/products/${slug}/`)
      .then(({ data }) => setProduct(data))
      .catch((err) => {
        if (err.response?.status === 404) setNotFound(true);
      })
      .finally(() => setIsLoading(false));

    api.get(`/api/products/${slug}/related/`)
      .then(({ data }) => {
        const results = data.results ?? data;
        setRelated(results.map((p: any) => ({
          id: p.id,
          productId: p.id,
          slug: p.slug,
          name: p.name,
          price: parseFloat(p.price),
          image: p.primary_image ?? null,
          maxStock: p.stock ?? p.max_stock ?? 0,
          category: p.category,
          skinType: p.skin_type,
          subtotal: 0,
          rating: parseFloat(p.average_rating ?? p.rating ?? 0),
          reviews: p.review_count ?? p.reviews ?? 0,
          description: p.short_description ?? p.description ?? '',
        })));
      })
      .catch(() => {});
  }, [slug]);

  const fetchReviews = useCallback(() => {
    if (!slug) return;
    setReviewsLoading(true);
    api.get(`/api/products/${slug}/reviews/`)
      .then(({ data }) => setReviews(data.results ?? data))
      .catch(() => {})
      .finally(() => setReviewsLoading(false));
  }, [slug]);

  useEffect(() => {
    if (activeTab === 'reviews') fetchReviews();
  }, [activeTab, fetchReviews]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      addToast({ type: 'error', title: 'Login required', message: 'Please log in to write a review.' });
      return;
    }
    setIsSubmittingReview(true);
    try {
      await api.post(`/api/products/${slug}/reviews/`, reviewForm);
      setReviewForm({ rating: 5, title: '', body: '' });
      setShowReviewForm(false);
      fetchReviews();
      addToast({ type: 'success', title: 'Review submitted', message: 'Thank you for your feedback!' });
    } catch (err: any) {
      const msg = err.response?.data?.detail ?? err.response?.data?.non_field_errors?.[0] ?? 'Could not submit review.';
      addToast({ type: 'error', title: 'Review error', message: msg });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-ivory pt-20 pb-24">
        <div className="max-w-[1320px] mx-auto px-6 md:px-10 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
            <div className="aspect-square bg-brand-beige/40 rounded-2xl animate-pulse" />
            <div className="space-y-4">
              <div className="h-8 bg-brand-beige/40 rounded animate-pulse w-2/3" />
              <div className="h-6 bg-brand-beige/40 rounded animate-pulse w-1/3" />
              <div className="h-24 bg-brand-beige/40 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="min-h-screen pt-32 pb-20 flex flex-col items-center justify-center bg-brand-ivory">
        <h1 className="font-serif text-4xl text-brand-brown mb-4">
          Product Not Found
        </h1>
        <Link to="/shop" className="text-brand-rose hover:underline">
          Return to Shop
        </Link>
      </div>
    );
  }

  // Normalise API fields
  const images: string[] = Array.isArray(product.images)
    ? product.images.map((img: any) => (typeof img === 'string' ? img : img.image)).filter(Boolean)
    : product.primary_image
      ? [product.primary_image]
      : [];
  const price = parseFloat(product.price ?? 0);
  const maxStock = product.stock ?? product.max_stock ?? 0;
  const rating = parseFloat(product.average_rating ?? product.rating ?? 0);
  const reviewCount = product.review_count ?? product.reviews ?? 0;
  const ingredients: { name: string; benefit: string }[] = product.ingredients ?? [];
  const howToUse: string[] = product.how_to_use ?? product.howToUse ?? [];
  const longDescription = product.long_description ?? product.longDescription ?? product.description ?? '';
  const isSoldOut = maxStock === 0;

  const handleAddToCart = async () => {
    if (isSoldOut || cartState !== 'idle') return;
    setIsAdding(true);
    setCartState('adding');
    await addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price,
      image: images[0] ?? null,
      maxStock,
      category: product.category,
    }, quantity);
    setCartState('added');
    setTimeout(() => {
      setCartState('idle');
      setIsAdding(false);
      setQuantity(1);
    }, 2000);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageRef.current) return;
    const { left, top, width, height } = imageRef.current.getBoundingClientRect();
    const x = (e.clientX - left) / width * 100;
    const y = (e.clientY - top) / height * 100;
    setZoomStyle({ display: 'block', backgroundPosition: `${x}% ${y}%` });
  };

  return (
    <div className="min-h-screen bg-brand-ivory pt-20 pb-24">
      {/* Breadcrumb */}
      <div className="max-w-[1320px] mx-auto px-6 md:px-10 py-6">
        <div className="flex items-center gap-2 text-xs text-brand-taupe">
          <Link to="/" className="hover:text-brand-brown transition-colors">
            Home
          </Link>
          <ChevronRightIcon className="w-3 h-3" />
          <Link to="/shop" className="hover:text-brand-brown transition-colors">
            Shop
          </Link>
          <ChevronRightIcon className="w-3 h-3" />
          <span className="text-brand-brown">{product.category}</span>
          <ChevronRightIcon className="w-3 h-3" />
          <span className="text-brand-brown font-medium">{product.name}</span>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-6 md:px-10">
        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 mb-24">
          {/* Left Column - Images */}
          <div className="space-y-4">
            {product.model_url && (
              <button
                onClick={() => setShowViewer((v) => !v)}
                className="text-xs font-medium text-brand-rose hover:text-brand-brown transition-colors underline underline-offset-2">
                {showViewer ? 'View Photos' : 'View in 3D'}
              </button>
            )}

            {showViewer && product.model_url ? (
              <div
                ref={viewerContainerRef}
                className="relative aspect-square rounded-2xl overflow-hidden bg-brand-blush shadow-sm border border-brand-beige"
              />
            ) : (
              <>
                <div
                  className="relative aspect-square rounded-2xl overflow-hidden bg-brand-blush cursor-crosshair group shadow-sm border border-brand-beige"
                  onMouseMove={handleMouseMove}
                  onMouseEnter={() => setZoomStyle((prev) => ({ ...prev, display: 'block' }))}
                  onMouseLeave={() => setZoomStyle((prev) => ({ ...prev, display: 'none' }))}>

                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeImageIndex}
                      ref={imageRef}
                      src={images[activeImageIndex]}
                      alt={product.name}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="w-full h-full object-cover" />
                  </AnimatePresence>

                  {/* Zoom Overlay */}
                  <div
                    className="absolute inset-0 pointer-events-none z-10 hidden md:block"
                    style={{
                      ...zoomStyle,
                      backgroundImage: `url(${images[activeImageIndex]})`,
                      backgroundSize: '180%',
                      backgroundRepeat: 'no-repeat'
                    }} />
                </div>

                {/* Thumbnails */}
                {images.length > 1 &&
                <div className="grid grid-cols-4 gap-4">
                  {images.map((img, i) =>
                  <button
                    key={i}
                    onClick={() => setActiveImageIndex(i)}
                    className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-colors ${activeImageIndex === i ? 'border-brand-rose' : 'border-transparent hover:border-brand-beige'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                  )}
                </div>
                }
              </>
            )}
          </div>

          {/* Right Column - Product Info */}
          <div className="flex flex-col">
            <div className="mb-6">
              {product.skin_type &&
              <div className="inline-block bg-brand-sage/20 text-brand-sage text-[10px] font-bold tracking-wider uppercase px-3 py-1 rounded-full mb-4">
                  Ideal for {product.skin_type} Skin
                </div>
              }
              <motion.h1
                className="font-serif text-4xl md:text-5xl font-light text-brand-brown mb-4 leading-tight"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}>
                {product.name}
              </motion.h1>

              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) =>
                  <StarIcon
                    key={i}
                    className={`w-4 h-4 ${i < Math.floor(rating) ? 'fill-brand-gold text-brand-gold' : 'text-brand-beige'}`} />
                  )}
                </div>
                <span className="text-sm text-brand-taupe">{rating}</span>
                <span className="text-brand-beige">|</span>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className="text-sm text-brand-taupe hover:text-brand-rose underline underline-offset-4">
                  {reviewCount} reviews
                </button>
              </div>

              <div className="flex items-end gap-4 mb-4">
                <motion.div
                  className="font-serif text-3xl text-brand-rose"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: 0.3 }}>
                  ${price.toFixed(2)}
                </motion.div>
                <div
                  className={`text-sm font-medium mb-1 ${isSoldOut ? 'text-red-500' : maxStock < 5 ? 'text-amber-600' : 'text-brand-sage'}`}>
                  {isSoldOut ? '✕ Out of Stock' : maxStock < 5 ? `⚠ Only ${maxStock} left` : '✓ In Stock'}
                </div>
              </div>

              <p className="text-brand-taupe text-base leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="h-px w-full bg-brand-beige my-6" />

            {/* Actions */}
            <div className="mb-8 space-y-4">
              <div className="flex gap-4">
                <div className="flex items-center border border-brand-beige rounded-full px-2 bg-brand-ivory h-[52px]">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1 || isSoldOut}
                    className="p-2 text-brand-taupe hover:text-brand-brown disabled:opacity-50 transition-colors">
                    <MinusIcon className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-medium text-brand-brown">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(maxStock, quantity + 1))}
                    disabled={quantity >= maxStock || isSoldOut}
                    className="p-2 text-brand-taupe hover:text-brand-brown disabled:opacity-50 transition-colors">
                    <PlusIcon className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={isSoldOut || cartState === 'adding'}
                  className="flex-1 h-[52px] bg-brand-rose text-brand-ivory border-0 hover:bg-brand-sage transition-all duration-300 rounded text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.97] flex items-center justify-center relative overflow-hidden">
                  <AnimatePresence mode="wait">
                    {cartState === 'idle' && (
                      <motion.span
                        key="idle"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                        className="flex items-center gap-2"
                      >
                        {isSoldOut ? 'Out of Stock' : 'Add to Cart'}
                      </motion.span>
                    )}

                    {cartState === 'adding' && (
                      <motion.span
                        key="adding"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                        className="flex items-center gap-2"
                      >
                        <motion.span
                          animate={{ rotate: 360 }}
                          transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                          className="inline-block text-[13px]"
                        >
                          ✦
                        </motion.span>
                        Adding...
                      </motion.span>
                    )}

                    {cartState === 'added' && (
                      <motion.span
                        key="added"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="flex items-center gap-2 font-semibold"
                      >
                        <motion.span
                          initial={{ scale: 0, rotate: -20 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                        >
                          ✓
                        </motion.span>
                        Added to Cart!
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {cartState === 'added' && (
                    <motion.div
                      initial={{ scaleX: 0, originX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 bg-white/20 pointer-events-none"
                    />
                  )}
                </button>
              </div>

              <button
                onClick={() => toggleWishlist(product.slug, product.name)}
                className="flex items-center gap-2 text-sm text-brand-taupe hover:text-brand-rose transition-colors relative group"
              >
                {/* Ripple ring */}
                {isInWishlist(product.slug) && (
                  <motion.div
                    key={`ring-${isInWishlist(product.slug)}`}
                    className="absolute -inset-2 rounded-full border-2 border-brand-rose pointer-events-none"
                    initial={{ scale: 1, opacity: 0.8 }}
                    animate={{ scale: 2, opacity: 0 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                )}

                {/* Burst particles */}
                {isInWishlist(product.slug) && (
                  <div
                    key={`burst-${isInWishlist(product.slug)}`}
                    className="absolute -inset-2 pointer-events-none"
                  >
                    {[...Array(6)].map((_, i) => {
                      const angle = (i / 6) * 360;
                      const rad = (angle * Math.PI) / 180;
                      const distance = 16;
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

                <motion.div
                  animate={
                    isInWishlist(product.slug)
                      ? { scale: [1, 1.4, 0.9, 1.1, 1] }
                      : { scale: [1, 0.85, 1] }
                  }
                  transition={{
                    duration: isInWishlist(product.slug) ? 0.5 : 0.25,
                    ease: 'easeOut',
                  }}
                >
                  <HeartIcon
                    className="w-4 h-4 transition-colors duration-200"
                    fill={isInWishlist(product.slug) ? '#5C8A5A' : 'transparent'}
                    color={isInWishlist(product.slug) ? '#5C8A5A' : 'currentColor'}
                  />
                </motion.div>
                {isInWishlist(product.slug) ? 'Saved to Wishlist' : 'Add to Wishlist'}
              </button>
            </div>

            <div className="h-px w-full bg-brand-beige my-6" />

            {/* Accordions */}
            <div className="space-y-4">
              {/* Ingredients Accordion */}
              {ingredients.length > 0 &&
              <div className="border border-brand-beige rounded-xl overflow-hidden bg-brand-ivory">
                <button
                  onClick={() => setIsIngredientsOpen(!isIngredientsOpen)}
                  className="w-full flex items-center justify-between p-5 text-left">
                  <span className="font-serif text-lg text-brand-brown">Key Ingredients</span>
                  <ChevronDownIcon className={`w-5 h-5 text-brand-taupe transition-transform duration-300 ${isIngredientsOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {isIngredientsOpen &&
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden">
                    <motion.div className="p-5 pt-0 flex flex-wrap gap-3" variants={{ visible: { transition: { staggerChildren: 0.05 } } }} initial="hidden" animate="visible">
                      {ingredients.map((ing, i) =>
                      <motion.div
                        key={i}
                        variants={{ hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } }}
                        className="bg-brand-peach/40 px-4 py-2 rounded-full flex items-center gap-2 text-sm">
                        <span className="font-medium text-brand-brown">{ing.name}</span>
                        <span className="text-brand-rose">·</span>
                        <span className="text-brand-taupe">{ing.benefit}</span>
                      </motion.div>
                      )}
                      <button className="text-sm text-brand-rose hover:text-brand-brown underline underline-offset-4 mt-2 w-full text-left">
                        View Full Ingredients List
                      </button>
                    </motion.div>
                  </motion.div>
                  }
                </AnimatePresence>
              </div>
              }

              {/* How to Use Accordion */}
              {howToUse.length > 0 &&
              <div className="border border-brand-beige rounded-xl overflow-hidden bg-brand-ivory">
                <button
                  onClick={() => setIsHowToUseOpen(!isHowToUseOpen)}
                  className="w-full flex items-center justify-between p-5 text-left">
                  <span className="font-serif text-lg text-brand-brown">How to Use</span>
                  <ChevronDownIcon className={`w-5 h-5 text-brand-taupe transition-transform duration-300 ${isHowToUseOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {isHowToUseOpen &&
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden">
                    <div className="p-5 pt-0 space-y-3">
                      {howToUse.map((step, i) =>
                      <div key={i} className="flex gap-3 text-sm text-brand-taupe">
                        <span className="font-medium text-brand-rose">{i + 1}.</span>
                        <span>{step}</span>
                      </div>
                      )}
                    </div>
                  </motion.div>
                  }
                </AnimatePresence>
              </div>
              }
            </div>

            {/* Delivery Info */}
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-brand-beige pt-8">
              <div className="flex flex-col items-center text-center gap-2">
                <TruckIcon className="w-6 h-6 text-brand-taupe" strokeWidth={1.5} />
                <span className="text-xs text-brand-taupe">Free shipping over $50</span>
              </div>
              <div className="flex flex-col items-center text-center gap-2">
                <RotateCcwIcon className="w-6 h-6 text-brand-taupe" strokeWidth={1.5} />
                <span className="text-xs text-brand-taupe">30-day returns</span>
              </div>
              <div className="flex flex-col items-center text-center gap-2">
                <ShieldCheckIcon className="w-6 h-6 text-brand-taupe" strokeWidth={1.5} />
                <span className="text-xs text-brand-taupe">Authentic guarantee</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="mb-24">
          <div className="flex border-b border-brand-beige relative mb-8">
            {['description', 'ingredients', 'reviews'].map((tab) =>
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`pb-4 px-8 text-sm font-medium tracking-wider uppercase transition-colors relative ${activeTab === tab ? 'text-brand-brown' : 'text-brand-taupe hover:text-brand-brown'}`}>
              {tab}
              {activeTab === tab &&
              <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-rose" />
              }
            </button>
            )}
          </div>

          <div className="min-h-[200px]">
            <AnimatePresence mode="wait">
              {activeTab === 'description' &&
              <motion.div
                key="desc"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-3xl text-brand-taupe leading-relaxed space-y-4">
                <p>{longDescription}</p>
              </motion.div>
              }

              {activeTab === 'ingredients' &&
              <motion.div
                key="ing"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-3xl">
                <p className="text-brand-taupe mb-6 leading-relaxed">
                  We believe in full transparency. Our formulas are crafted with clinically proven actives and nourishing botanicals, without any unnecessary fillers.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {ingredients.map((ing, i) =>
                  <div key={i} className="p-4 border border-brand-beige rounded-xl bg-brand-ivory">
                    <div className="font-serif text-lg text-brand-brown mb-1">{ing.name}</div>
                    <div className="text-sm text-brand-rose">{ing.benefit}</div>
                  </div>
                  )}
                </div>
              </motion.div>
              }

              {activeTab === 'reviews' &&
              <motion.div
                key="rev"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-12">

                {/* Summary */}
                <div className="lg:col-span-4">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="font-serif text-6xl text-brand-brown">{rating}</div>
                    <div>
                      <div className="flex text-brand-gold mb-1">
                        {[...Array(5)].map((_, i) =>
                        <StarIcon key={i} className={`w-4 h-4 ${i < Math.floor(rating) ? 'fill-current' : ''}`} />
                        )}
                      </div>
                      <div className="text-sm text-brand-taupe">Based on {reviewCount} reviews</div>
                    </div>
                  </div>

                  <div className="space-y-3 mb-8">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const percent = star === 5 ? 85 : star === 4 ? 10 : star === 3 ? 3 : star === 2 ? 1 : 1;
                      return (
                        <div key={star} className="flex items-center gap-3 text-sm">
                          <div className="w-12 text-brand-taupe">{star} stars</div>
                          <div className="flex-1 h-2 bg-brand-beige rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${percent}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 1, ease: 'easeOut' }}
                              className="h-full bg-brand-rose" />
                          </div>
                          <div className="w-8 text-right text-brand-taupe">{percent}%</div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setShowReviewForm((v) => !v)}
                    className="w-full py-3 border border-brand-brown text-brand-brown rounded hover:bg-brand-brown hover:text-brand-ivory transition-colors text-sm font-medium">
                    {showReviewForm ? 'Cancel' : 'Write a Review'}
                  </button>

                  {showReviewForm && (
                    <form onSubmit={handleSubmitReview} className="mt-4 p-5 border border-brand-beige rounded-xl bg-brand-ivory space-y-4">
                      <div>
                        <label className="text-xs font-semibold uppercase tracking-wider text-brand-taupe block mb-2">Your Rating</label>
                        <div className="flex gap-1">
                          {[1,2,3,4,5].map((star) => (
                            <button key={star} type="button" onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}>
                              <StarIcon className={`w-6 h-6 ${star <= reviewForm.rating ? 'fill-brand-gold text-brand-gold' : 'text-brand-beige'}`} />
                            </button>
                          ))}
                        </div>
                      </div>
                      <input
                        type="text"
                        placeholder="Review title"
                        value={reviewForm.title}
                        onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                        required
                        className="w-full border border-brand-beige rounded px-4 py-2 text-sm focus:outline-none focus:border-brand-rose transition-colors bg-white" />
                      <textarea
                        placeholder="Share your experience..."
                        value={reviewForm.body}
                        onChange={(e) => setReviewForm((f) => ({ ...f, body: e.target.value }))}
                        required
                        rows={4}
                        className="w-full border border-brand-beige rounded px-4 py-2 text-sm focus:outline-none focus:border-brand-rose transition-colors bg-white resize-none" />
                      <button
                        type="submit"
                        disabled={isSubmittingReview}
                        className="w-full py-2.5 bg-brand-rose text-white rounded text-sm font-medium hover:bg-brand-brown transition-colors disabled:opacity-50">
                        {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                      </button>
                    </form>
                  )}
                </div>

                {/* Review List */}
                <div className="lg:col-span-8 space-y-6">
                  {reviewsLoading && (
                    <div className="space-y-4">
                      {[1,2,3].map((i) => <div key={i} className="h-24 bg-brand-beige/40 rounded-xl animate-pulse" />)}
                    </div>
                  )}
                  {!reviewsLoading && reviews.length === 0 && (
                    <p className="text-brand-taupe text-sm py-8 text-center">No reviews yet. Be the first to share your experience!</p>
                  )}
                  {reviews.map((review: any) =>
                  <div key={review.id} className="p-6 border border-brand-beige rounded-xl bg-brand-ivory">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-medium text-brand-brown">{review.user_name ?? review.user}</span>
                        </div>
                        <div className="flex text-brand-gold">
                          {[...Array(5)].map((_, j) =>
                          <StarIcon key={j} className={`w-3 h-3 ${j < review.rating ? 'fill-current' : ''}`} />
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-brand-taupe">{new Date(review.created_at).toLocaleDateString()}</span>
                    </div>
                    {review.title && <p className="font-medium text-brand-brown text-sm mb-1">{review.title}</p>}
                    <p className="text-brand-taupe text-sm">{review.body}</p>
                  </div>
                  )}
                </div>
              </motion.div>
              }
            </AnimatePresence>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 &&
        <div>
          <h2 className="font-serif text-3xl text-brand-brown italic mb-8">You might also love</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) =>
            <ProductCard
              key={p.id}
              product={p as any}
              onAddToCart={addToCart as any}
              onToggleWishlist={(_, name) => toggleWishlist(p.slug, name)}
              isInWishlist={isInWishlist(p.slug)} />
            )}
          </div>
        </div>
        }
      </div>

      {/* Mobile Sticky Add to Cart */}
      {product &&
      <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-brand-ivory border-t border-brand-beige shadow-[0_-4px_24px_rgba(44,24,16,0.06)] z-40 flex items-center gap-4">
        <div className="font-serif text-xl text-brand-rose">${price.toFixed(2)}</div>
        <button
          onClick={handleAddToCart}
          disabled={isSoldOut || cartState === 'adding'}
          className="flex-1 h-12 bg-brand-rose text-brand-ivory rounded text-sm font-medium disabled:opacity-50 flex items-center justify-center relative overflow-hidden">
          <AnimatePresence mode="wait">
            {cartState === 'idle' && (
              <motion.span
                key="idle"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {isSoldOut ? 'Out of Stock' : 'Add to Cart'}
              </motion.span>
            )}

            {cartState === 'adding' && (
              <motion.span
                key="adding"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2"
              >
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                  className="inline-block text-[13px]"
                >
                  ✦
                </motion.span>
                Adding...
              </motion.span>
            )}

            {cartState === 'added' && (
              <motion.span
                key="added"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-2 font-semibold"
              >
                <motion.span
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                >
                  ✓
                </motion.span>
                Added!
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
      }
    </div>
  );
}
