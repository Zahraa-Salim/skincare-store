import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from './Logo';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SearchIcon,
  HeartIcon,
  ShoppingBagIcon,
  UserIcon,
  MenuIcon,
  XIcon,
  LogOutIcon,
} from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [prevCount, setPrevCount] = useState(0);
  const [badgeBounce, setBadgeBounce] = useState(false);

  const { cartCount } = useCart();
  const { items: wishlistItems } = useWishlist();
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isDark = false;

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Cart badge bounce animation
  useEffect(() => {
    if (cartCount > prevCount) {
      setBadgeBounce(true);
      setTimeout(() => setBadgeBounce(false), 600);
    }
    setPrevCount(cartCount);
  }, [cartCount]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 60);
      const progress = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(progress, 1));
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Focus search input when opened
  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: 'Routine Finder', path: '/routine' },
    { name: 'Ingredients', path: '/ingredients' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-400 ${isScrolled ? 'glass-nav border-b border-brand-beige h-[72px]' : 'bg-transparent h-[72px]'}`}>
        {/* Scroll Progress Indicator */}
        <div className="absolute top-0 left-0 h-[2px] bg-brand-rose" style={{
          width: `${scrollProgress * 100}%`,
          transition: 'width 0.1s',
          opacity: isScrolled ? 1 : 0
        }} />

        <div className="max-w-[1320px] mx-auto px-6 md:px-10 h-full flex items-center justify-between">
          {/* Mobile Menu Toggle */}
          <button
            className={`md:hidden p-2 -ml-2 transition-colors ${isDark ? 'text-white' : 'text-brand-brown'}`}
            onClick={() => setIsMobileMenuOpen(true)}>
            <MenuIcon className="w-6 h-6 stroke-[1.5]" />
          </button>

          {/* Logo */}
          <Link to="/" className="hover:opacity-80 transition-opacity">
            <Logo variant={isDark ? 'light' : 'dark'} />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`group relative text-[12px] font-sans tracking-[0.08em] py-2 transition-colors ${isDark ? 'text-white/85 hover:text-white' : 'text-brand-brown hover:text-brand-brown'}`}>
                {link.name}
                <span className={`absolute bottom-0 left-0 w-full h-[1px] origin-center scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out ${isDark ? 'bg-white/60' : 'bg-brand-brown'}`} />
              </Link>
            ))}
          </nav>

          {/* Icons */}
          <div className={`flex items-center gap-4 md:gap-6 transition-colors ${isDark ? 'text-white/85 hover:text-white' : 'text-brand-brown'}`}>
            {/* Search */}
            <div className="hidden md:flex items-center">
              <AnimatePresence>
                {searchOpen && (
                  <motion.form
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 200, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={handleSearch}
                    className="overflow-hidden mr-2">
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search products..."
                      className={`w-full h-8 px-3 text-sm bg-transparent outline-none ${isDark ? 'border-b border-white text-white placeholder-white/50' : 'border-b border-brand-brown text-brand-brown placeholder-brand-taupe'}`} />
                  </motion.form>
                )}
              </AnimatePresence>
              <button
                onClick={() => setSearchOpen((v) => !v)}
                className="hover:text-brand-rose transition-colors">
                {searchOpen
                  ? <XIcon className="w-[22px] h-[22px] stroke-[1.5]" />
                  : <SearchIcon className="w-[22px] h-[22px] stroke-[1.5]" />
                }
              </button>
            </div>

            {/* Wishlist */}
            <Link
              to="/account?tab=wishlist"
              className="hidden md:relative md:block hover:text-brand-rose transition-colors">
              <HeartIcon className="w-[22px] h-[22px] stroke-[1.5]" />
              {wishlistItems.length > 0 && (
                <span className={`absolute -top-1 -right-1.5 w-4 h-4 bg-brand-rose text-brand-ivory text-[10px] font-bold rounded-full flex items-center justify-center ${isDark ? 'ring-1 ring-white/20' : ''}`}>
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link to="/cart" className="relative hover:text-brand-rose transition-colors">
              <ShoppingBagIcon className="w-[22px] h-[22px] stroke-[1.5]" />
              {cartCount > 0 && (
                <motion.span
                  animate={badgeBounce ? { scale: [1, 1.5, 0.85, 1.2, 1] } : {}}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  className={`absolute -top-1 -right-1.5 w-4 h-4 bg-brand-rose text-brand-ivory text-[10px] font-bold rounded-full flex items-center justify-center ${isDark ? 'ring-1 ring-white/20' : ''}`}
                >
                  {cartCount}
                </motion.span>
              )}
            </Link>

            {/* Account / Auth */}
            {isAuthenticated ? (
              <div className="hidden md:flex items-center gap-4">
                <Link
                  to="/account"
                  className={`text-[13px] font-sans tracking-[0.06em] hover:text-brand-rose transition-colors ${isDark ? 'text-white' : 'text-brand-brown'}`}>
                  {user?.first_name || 'Account'}
                </Link>
                <button
                  onClick={logout}
                  title="Sign Out"
                  className="hover:text-brand-rose transition-colors">
                  <LogOutIcon className="w-[20px] h-[20px] stroke-[1.5]" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden md:block hover:text-brand-rose transition-colors">
                <UserIcon className="w-[22px] h-[22px] stroke-[1.5]" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-brand-espresso/20 backdrop-blur-sm z-[60] md:hidden" />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-[85vw] max-w-[400px] bg-brand-ivory border-t-2 border-brand-rose z-[70] shadow-2xl flex flex-col md:hidden">

              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="absolute top-6 right-6 p-2 text-brand-brown hover:text-brand-rose transition-colors z-20">
                <XIcon className="w-6 h-6 stroke-[1.5]" />
              </button>

              {/* Mobile search */}
              <div className="px-8 mb-4">
                <form onSubmit={handleSearch} className="flex items-center gap-2 border-b border-brand-beige pb-4">
                  <SearchIcon className="w-4 h-4 text-brand-taupe flex-shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="flex-1 text-sm bg-transparent text-brand-brown placeholder-brand-taupe outline-none" />
                </form>
              </div>

              <div className="flex-1 overflow-y-auto px-8 pt-20 pb-4 flex flex-col gap-8">
                <motion.nav className="flex flex-col gap-6" initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.05 } } }}>
                  {navLinks.map((link) => (
                    <motion.div
                      key={link.name}
                      variants={{ hidden: { x: -20, opacity: 0 }, visible: { x: 0, opacity: 1 } }}
                      transition={{ duration: 0.4 }}>
                      <Link
                        to={link.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="text-[28px] font-serif text-brand-brown hover:text-brand-rose transition-colors block">
                        {link.name}
                      </Link>
                    </motion.div>
                  ))}
                </motion.nav>

                <div className="mt-auto pt-8 border-t border-brand-beige flex flex-col gap-6">
                  {isAuthenticated ? (
                    <>
                      <Link
                        to="/account"
                        className="flex items-center gap-3 text-brand-brown">
                        <UserIcon className="w-5 h-5 stroke-[1.5]" />
                        <span className="font-sans text-sm tracking-wider uppercase">
                          {user?.first_name || 'Account'}
                        </span>
                      </Link>
                      <button
                        onClick={logout}
                        className="flex items-center gap-3 text-brand-taupe hover:text-brand-rose transition-colors">
                        <LogOutIcon className="w-5 h-5 stroke-[1.5]" />
                        <span className="font-sans text-sm tracking-wider uppercase">Sign Out</span>
                      </button>
                    </>
                  ) : (
                    <Link
                      to="/login"
                      className="flex items-center gap-3 text-brand-brown">
                      <UserIcon className="w-5 h-5 stroke-[1.5]" />
                      <span className="font-sans text-sm tracking-wider uppercase">Sign In</span>
                    </Link>
                  )}
                  <Link
                    to="/account?tab=wishlist"
                    className="flex items-center gap-3 text-brand-brown">
                    <HeartIcon className="w-5 h-5 stroke-[1.5]" />
                    <span className="font-sans text-sm tracking-wider uppercase">
                      Wishlist ({wishlistItems.length})
                    </span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
