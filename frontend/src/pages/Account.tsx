import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserIcon,
  PackageIcon,
  MapPinIcon,
  HeartIcon,
  SettingsIcon,
  LogOutIcon,
  PlusIcon } from
'lucide-react';
import { useWishlist } from '../contexts/WishlistContext';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { ProductCard } from '../components/ProductCard';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/client';

type TabType = 'profile' | 'orders' | 'addresses' | 'wishlist' | 'settings';

export function Account() {
  const [searchParams] = useSearchParams();
  const tabFromUrl = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<TabType>(
    (tabFromUrl && ['profile','orders','addresses','wishlist','settings'].includes(tabFromUrl))
      ? (tabFromUrl as TabType)
      : 'profile'
  );
  const { items: wishlistItems, toggleWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { user, logout } = useAuth();

  useEffect(() => {
    let destroy: (() => void) | undefined;
    import('../three/floatingOrbs').then((mod) => {
      destroy = mod.init();
    });
    return () => destroy?.();
  }, []);

  const tabs = [
  { id: 'profile', label: 'Profile', icon: UserIcon },
  { id: 'orders', label: 'Orders', icon: PackageIcon },
  { id: 'addresses', label: 'Addresses', icon: MapPinIcon },
  { id: 'wishlist', label: 'Wishlist', icon: HeartIcon },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ] as const;


  const initials = user
    ? `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'
    : 'U';

  return (
    <div className="min-h-screen bg-brand-ivory pt-24 pb-20">
      <div className="max-w-[1320px] mx-auto px-6 md:px-10">
        <div className="flex flex-col md:flex-row gap-10">
          {/* Sidebar */}
          <aside className="w-full md:w-[240px] shrink-0">
            <div className="flex items-center gap-4 mb-8 md:mb-10">
              <div className="w-12 h-12 rounded-full bg-brand-rose text-brand-ivory flex items-center justify-center font-serif text-xl">
                {initials}
              </div>
              <div>
                <div className="font-serif text-xl text-brand-brown">
                  {user ? `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() || 'Lumière User' : 'Lumière User'}
                </div>
                {user?.skin_type &&
                <div className="inline-block mt-1 bg-brand-peach px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase text-brand-rose">
                  {user.skin_type} Skin
                </div>
                }
              </div>
            </div>

            <nav className="flex md:flex-col overflow-x-auto md:overflow-visible gap-2 pb-4 md:pb-0 hide-scrollbar">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all whitespace-nowrap md:whitespace-normal ${isActive ? 'text-brand-rose border-b-2 md:border-b-0 md:border-l-2 border-brand-rose bg-brand-rose/5' : 'text-brand-taupe hover:text-brand-rose border-b-2 md:border-b-0 md:border-l-2 border-transparent hover:bg-brand-blush/50'}`}>
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
              <div className="hidden md:block h-[1px] bg-brand-beige my-4" />
              <button
                onClick={logout}
                className="hidden md:flex items-center gap-3 px-4 py-3 text-sm font-medium text-brand-taupe hover:text-brand-brown transition-colors">
                <LogOutIcon className="w-4 h-4" />
                Sign Out
              </button>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}>

                {activeTab === 'profile' && <ProfileTab />}
                {activeTab === 'orders' && <OrdersTab />}
                {activeTab === 'addresses' && <AddressesTab />}
                {activeTab === 'wishlist' &&
                <WishlistTab
                  slugs={wishlistItems}
                  onAddToCart={addToCart}
                  onToggleWishlist={toggleWishlist}
                  isInWishlist={isInWishlist} />
                }
                {activeTab === 'settings' && <SettingsTab />}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
}

function ProfileTab() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [profileData, setProfileData] = useState({
    first_name: user?.first_name ?? '',
    last_name: user?.last_name ?? '',
    skin_type: user?.skin_type ?? '',
    newsletter_opt_in: false,
  });

  useEffect(() => {
    api.get('/api/auth/users/me/').then(({ data }) => {
      setProfileData({
        first_name: data.first_name ?? '',
        last_name: data.last_name ?? '',
        skin_type: data.skin_type ?? '',
        newsletter_opt_in: data.newsletter_opt_in ?? false,
      });
    }).catch(() => {});
  }, []);

  const saveProfile = async () => {
    try {
      await api.patch('/api/auth/users/me/', profileData);
      addToast({ type: 'success', title: 'Profile saved', message: 'Your changes have been saved.' });
    } catch {
      addToast({ type: 'error', title: 'Error', message: 'Failed to save profile.' });
    }
  };

  return (
    <div className="max-w-2xl">
      <h2 className="font-serif text-3xl text-brand-brown mb-8">My Profile</h2>
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-2">
              First Name
            </label>
            <input
              type="text"
              value={profileData.first_name}
              onChange={(e) => setProfileData({ ...profileData, first_name: e.target.value })}
              className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none text-brand-brown" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-2">
              Last Name
            </label>
            <input
              type="text"
              value={profileData.last_name}
              onChange={(e) => setProfileData({ ...profileData, last_name: e.target.value })}
              className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none text-brand-brown" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-2">
              Email
            </label>
            <div className="relative">
              <input
                type="email"
                disabled
                value={user?.email ?? ''}
                className="w-full h-12 px-4 bg-brand-blush/50 border border-brand-beige rounded text-brand-taupe cursor-not-allowed" />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-taupe/50">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-2">
              Phone (Optional)
            </label>
            <input
              type="tel"
              className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none text-brand-brown" />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-2">
            Skin Type
          </label>
          <select
            value={profileData.skin_type}
            onChange={(e) => setProfileData({ ...profileData, skin_type: e.target.value })}
            className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none text-brand-brown appearance-none">
            <option value="">Select skin type...</option>
            <option value="combination">Combination</option>
            <option value="oily">Oily</option>
            <option value="dry">Dry</option>
            <option value="sensitive">Sensitive</option>
          </select>
        </div>

        <div className="pt-4 border-t border-brand-beige flex items-center justify-between">
          <div>
            <div className="font-medium text-brand-brown text-sm">Newsletter</div>
            <div className="text-sm text-brand-taupe">Receive skin tips and early access</div>
          </div>
          <button
            type="button"
            onClick={() => setProfileData({ ...profileData, newsletter_opt_in: !profileData.newsletter_opt_in })}
            className={`w-11 h-6 rounded-full transition-colors relative ${profileData.newsletter_opt_in ? 'bg-brand-rose' : 'bg-brand-beige'}`}>
            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${profileData.newsletter_opt_in ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        <div className="pt-6">
          <button
            type="button"
            onClick={saveProfile}
            className="px-8 py-3 border border-brand-brown text-brand-brown hover:bg-brand-brown hover:text-brand-ivory transition-colors rounded text-sm font-medium">
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

function OrdersTab() {
  const [orders, setOrders] = useState<any[]>([]);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    api.get('/api/orders/')
      .then(({ data }) => setOrders(data.results ?? data))
      .catch(() => {});
  }, []);

  const statusColors: Record<string, string> = {
    processing: 'bg-amber-100 text-amber-800',
    pending: 'bg-amber-100 text-amber-800',
    shipped: 'bg-blue-100 text-blue-800',
    delivered: 'bg-brand-sage/20 text-brand-sage',
    cancelled: 'bg-red-100 text-red-600',
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return iso;
    }
  };

  return (
    <div>
      <h2 className="font-serif text-3xl text-brand-brown mb-8">Order History</h2>
      {orders.length === 0 ?
      <div className="text-center py-20">
        <PackageIcon className="w-12 h-12 text-brand-beige mx-auto mb-4" />
        <p className="text-brand-taupe">No orders yet. Start shopping!</p>
      </div> :
      <div className="space-y-4">
        {orders.map((order) => {
          const statusKey = (order.status ?? '').toLowerCase();
          const statusColor = statusColors[statusKey] ?? 'bg-brand-beige text-brand-taupe';
          const orderId = order.order_number ?? order.id ?? '';
          const isExpanded = expandedOrder === String(orderId);

          return (
            <div key={orderId} className="bg-white border border-brand-beige rounded-xl overflow-hidden">
              <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8 flex-1">
                  <div>
                    <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-1">Order Number</div>
                    <div className="text-brand-rose font-medium text-sm">#{orderId}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-1">Date</div>
                    <div className="text-brand-brown text-sm">{formatDate(order.created_at)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-1">Total</div>
                    <div className="text-brand-brown text-sm">${parseFloat(order.total_price ?? 0).toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-1">Status</div>
                    <div className={`inline-block px-2 py-0.5 rounded text-xs font-medium capitalize ${statusColor}`}>
                      {order.status ?? 'Unknown'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setExpandedOrder(isExpanded ? null : String(orderId))}
                  className="text-sm text-brand-brown hover:text-brand-rose transition-colors font-medium whitespace-nowrap">
                  {isExpanded ? 'Hide Details' : 'View Details'}
                </button>
              </div>

              <AnimatePresence>
                {isExpanded &&
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-brand-beige bg-brand-blush/30">
                  <div className="p-6 space-y-4">
                    {(order.items ?? []).map((item: any, i: number) =>
                    <div key={i} className="flex items-center gap-4">
                      {item.product_image &&
                      <div className="w-16 h-16 bg-brand-beige rounded-lg overflow-hidden shrink-0">
                        <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover" />
                      </div>
                      }
                      <div className="flex-1">
                        <div className="font-serif text-brand-brown">{item.product_name ?? 'Product'}</div>
                        <div className="text-sm text-brand-taupe">Qty: {item.quantity}</div>
                      </div>
                      <div className="font-serif text-brand-rose">
                        ${parseFloat(item.subtotal ?? item.price ?? 0).toFixed(2)}
                      </div>
                    </div>
                    )}
                    {order.shipping_address &&
                    <div className="pt-4 border-t border-brand-beige text-sm text-brand-taupe">
                      <span className="font-medium text-brand-brown">Shipped to: </span>
                      {order.shipping_address.street}, {order.shipping_address.city}
                    </div>
                    }
                  </div>
                </motion.div>
                }
              </AnimatePresence>
            </div>
          );
        })}
      </div>
      }
    </div>
  );
}

function AddressesTab() {
  const { addToast } = useToast();
  const [addresses, setAddresses] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ label: 'home', street: '', city: '', country: '', postal_code: '' });

  const load = () => {
    api.get('/api/auth/addresses/').then(({ data }) => {
      setAddresses(data.results ?? data);
    }).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: number) => {
    await api.delete(`/api/auth/addresses/${id}/`).catch(() => {});
    load();
  };

  const handleSetDefault = async (id: number) => {
    await api.patch(`/api/auth/addresses/${id}/`, { is_default: true }).catch(() => {});
    load();
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/api/auth/addresses/', { ...form, is_default: addresses.length === 0 });
      setShowForm(false);
      setForm({ label: 'home', street: '', city: '', country: '', postal_code: '' });
      load();
      addToast({ type: 'success', title: 'Address saved', message: '' });
    } catch {
      addToast({ type: 'error', title: 'Error', message: 'Could not save address.' });
    }
  };

  return (
    <div>
      <h2 className="font-serif text-3xl text-brand-brown mb-8">Saved Addresses</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {addresses.map((addr) => (
          <div key={addr.id} className={`bg-white border rounded-xl p-6 relative ${addr.is_default ? 'border-brand-gold' : 'border-brand-beige'}`}>
            {addr.is_default && (
              <span className="absolute top-4 right-4 bg-brand-gold/10 text-brand-gold text-[10px] font-bold tracking-wider uppercase px-2 py-1 rounded">
                Default
              </span>
            )}
            <div className="inline-block bg-brand-peach text-brand-rose text-[10px] font-bold tracking-wider uppercase px-2 py-1 rounded mb-3 capitalize">
              {addr.label}
            </div>
            <div className="text-brand-taupe text-sm leading-relaxed mb-4">
              {addr.street}<br />{addr.city}, {addr.postal_code}<br />{addr.country}
            </div>
            <div className="flex items-center gap-4 text-sm">
              {!addr.is_default && (
                <button onClick={() => handleSetDefault(addr.id)} className="text-brand-rose hover:text-brand-brown transition-colors">
                  Set Default
                </button>
              )}
              <button onClick={() => handleDelete(addr.id)} className="text-brand-taupe hover:text-red-500 transition-colors">
                Delete
              </button>
            </div>
          </div>
        ))}
        <button
          onClick={() => setShowForm(!showForm)}
          className="border-2 border-dashed border-brand-beige hover:border-brand-rose rounded-xl p-6 flex flex-col items-center justify-center text-brand-taupe hover:text-brand-rose transition-colors min-h-[180px]">
          <PlusIcon className="w-8 h-8 mb-2" />
          <span className="font-medium">Add New Address</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="mt-8 bg-white border border-brand-beige rounded-xl p-6 max-w-lg space-y-4">
          <h3 className="font-serif text-xl text-brand-brown mb-2">New Address</h3>
          {[
            { key: 'street', label: 'Street Address' },
            { key: 'city', label: 'City' },
            { key: 'country', label: 'Country' },
            { key: 'postal_code', label: 'Postal Code' },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-1">{label}</label>
              <input
                type="text" required
                value={(form as any)[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full h-11 px-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose outline-none text-brand-brown" />
            </div>
          ))}
          <div className="flex gap-3 pt-2">
            <button type="submit" className="px-6 py-3 bg-brand-rose text-brand-ivory rounded text-sm font-medium hover:bg-brand-brown transition-colors">
              Save Address
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 border border-brand-beige text-brand-taupe rounded text-sm">
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function WishlistTab({ slugs, onAddToCart, onToggleWishlist, isInWishlist }: any) {
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    if (!slugs?.length) { setProducts([]); return; }
    Promise.all(
      slugs.map((slug: string) =>
        api.get(`/api/products/${slug}/`).then(({ data }) => ({
          id: data.id,
          productId: data.id,
          slug: data.slug,
          name: data.name,
          price: parseFloat(data.price),
          image: data.primary_image ?? null,
          maxStock: data.stock ?? 0,
          category: data.category_name,
          skinType: data.skin_type,
          subtotal: 0,
          rating: 0,
          reviews: 0,
          description: data.description ?? '',
        })).catch(() => null)
      )
    ).then((results) => setProducts(results.filter(Boolean)));
  }, [slugs?.join(',')]);

  if (!slugs?.length) {
    return (
      <div className="text-center py-20">
        <HeartIcon className="w-12 h-12 text-brand-beige mx-auto mb-4" />
        <h2 className="font-serif text-2xl text-brand-brown mb-2">Your wishlist is empty</h2>
        <p className="text-brand-taupe mb-6">Save your favorite rituals for later.</p>
        <Link
          to="/shop"
          className="inline-block px-8 py-3 border border-brand-brown text-brand-brown hover:bg-brand-brown hover:text-brand-ivory transition-colors rounded text-sm font-medium">
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-serif text-3xl text-brand-brown mb-8">My Wishlist</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product: any) => (
          <ProductCard
            key={product.slug}
            product={product as any}
            onAddToCart={onAddToCart as any}
            onToggleWishlist={onToggleWishlist}
            isInWishlist={isInWishlist(product.slug)} />
        ))}
      </div>
    </div>
  );
}

function SettingsTab() {
  const { addToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [pwForm, setPwForm] = useState({ old_password: '', new_password: '', confirm_new: '' });

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm_new) {
      addToast({ type: 'error', title: 'Mismatch', message: 'New passwords do not match.' });
      return;
    }
    setIsSaving(true);
    try {
      await api.post('/api/auth/change-password/', {
        old_password: pwForm.old_password,
        new_password: pwForm.new_password,
      });
      addToast({ type: 'success', title: 'Password updated', message: 'Your password has been changed.' });
      setPwForm({ old_password: '', new_password: '', confirm_new: '' });
    } catch (err: any) {
      const msg =
        err.response?.data?.old_password?.[0] ??
        err.response?.data?.new_password?.[0] ??
        'Failed to update password.';
      addToast({ type: 'error', title: 'Error', message: msg });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-md">
      <h2 className="font-serif text-3xl text-brand-brown mb-8">Settings</h2>
      <div className="mb-12">
        <h3 className="text-lg font-medium text-brand-brown mb-6">Change Password</h3>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          {[
            { key: 'old_password', label: 'Current Password' },
            { key: 'new_password', label: 'New Password' },
            { key: 'confirm_new', label: 'Confirm New Password' },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-2">{label}</label>
              <input
                type="password" required
                value={(pwForm as any)[key]}
                onChange={(e) => setPwForm({ ...pwForm, [key]: e.target.value })}
                className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none text-brand-brown" />
            </div>
          ))}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="px-8 py-3 border border-brand-brown text-brand-brown hover:bg-brand-brown hover:text-brand-ivory transition-colors rounded text-sm font-medium disabled:opacity-50">
              {isSaving ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
      <div className="pt-8 border-t border-brand-beige">
        <h3 className="text-lg font-medium text-red-600 mb-2">Danger Zone</h3>
        <p className="text-sm text-brand-taupe mb-4">Once you delete your account, there is no going back. Please be certain.</p>
        <button type="button" className="px-6 py-2 border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 transition-colors rounded text-sm font-medium">
          Delete Account
        </button>
      </div>
    </div>
  );
}
