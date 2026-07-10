import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import CheckoutModal from './components/CheckoutModal';
import AdminPanel from './components/AdminPanel';
import Footer from './components/Footer';
import { Product, Order, Coupon, WebsiteSettings } from './types';
import { 
  Search, Grid, Tag, ShieldCheck, Heart, 
  HelpCircle, ClipboardCheck, ArrowRight, ExternalLink, 
  CheckCircle, AlertTriangle, Key, Download, Link as LinkIcon, Sparkles,
  RefreshCw, Copy
} from 'lucide-react';

export default function App() {
  // Global Database & Settings loaded from server
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);

  // Layout and Active View State
  const [currentView, setCurrentView] = useState<'home' | 'wishlist' | 'orders' | 'admin'>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [checkoutProduct, setCheckoutProduct] = useState<Product | null>(null);
  
  // User Local States
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [myOrdersHistory, setMyOrdersHistory] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('সব');
  const [darkMode, setDarkMode] = useState(false);

  // Authentication State
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);

  // Tracker page search input
  const [trackQuery, setTrackQuery] = useState('');
  const [trackResult, setTrackResult] = useState<Order[]>([]);
  const [hasTracked, setHasTracked] = useState(false);

  // Fetch all initial data from server APIs
  const refreshAllData = async () => {
    try {
      const [resProducts, resCoupons, resOrders, resSettings] = await Promise.all([
        fetch('/api/products').then(r => r.json()),
        fetch('/api/coupons').then(r => r.json()),
        fetch('/api/orders').then(r => r.json()),
        fetch('/api/settings').then(r => r.json()),
      ]);

      setProducts(resProducts);
      setCoupons(resCoupons);
      setOrders(resOrders);
      setSettings(resSettings);

      // Handle favicon update if logo exists
      if (resSettings?.logo) {
        let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
        if (!link) {
          link = document.createElement('link');
          link.rel = 'icon';
          document.getElementsByTagName('head')[0].appendChild(link);
        }
        link.href = resSettings.logo;
      }
    } catch (err) {
      console.error('Error fetching data from server: ', err);
    }
  };

  useEffect(() => {
    refreshAllData();

    // Load admin session, wishlist & orders from local storage
    const token = localStorage.getItem('admin_token');
    if (token) setAdminLoggedIn(true);

    const savedWishlist = localStorage.getItem('hb_wishlist');
    if (savedWishlist) setWishlist(JSON.parse(savedWishlist));

    const savedHistory = localStorage.getItem('hb_orders_history');
    if (savedHistory) setMyOrdersHistory(JSON.parse(savedHistory));

    // Restore dark mode
    const systemDark = localStorage.getItem('hb_dark_mode') === 'true';
    setDarkMode(systemDark);
  }, []);

  // Sync Dark Mode state to document root
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('hb_dark_mode', String(darkMode));
  }, [darkMode]);

  // Dynamic share link auto-routing router
  useEffect(() => {
    if (products.length > 0) {
      const params = new URLSearchParams(window.location.search);
      const productParam = params.get('product');
      if (productParam) {
        const prod = products.find(p => p.id === productParam);
        if (prod) {
          setSelectedProduct(prod);
        }
      }
    }
  }, [products]);

  // Wishlist actions
  const handleToggleWishlist = (productId: string) => {
    let updated: string[];
    if (wishlist.includes(productId)) {
      updated = wishlist.filter(id => id !== productId);
    } else {
      updated = [...wishlist, productId];
    }
    setWishlist(updated);
    localStorage.setItem('hb_wishlist', JSON.stringify(updated));
  };

  // Submit dynamic review inside detail modal
  const handleAddReview = async (reviewerName: string, rating: number, comment: string) => {
    if (!selectedProduct) return;
    try {
      const response = await fetch(`/api/products/${selectedProduct.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewerName, rating, comment })
      });
      const data = await response.json();
      if (response.ok) {
        // Update product in local state
        setProducts(products.map(p => p.id === selectedProduct.id ? data.product : p));
        setSelectedProduct(data.product);
      } else {
        alert(data.message || 'রিভিউ যোগ করা যায়নি।');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit Order Checkout
  const handleSubmitOrder = async (orderData: any) => {
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...orderData,
          productId: checkoutProduct?.id,
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(JSON.stringify(data));
      } else {
        alert(data.message);
        
        // Save to my order history to track later
        const updatedHistory = [...myOrdersHistory, data.order.id];
        setMyOrdersHistory(updatedHistory);
        localStorage.setItem('hb_orders_history', JSON.stringify(updatedHistory));
        
        // Redirect to Order checker view
        setTrackQuery(data.order.id);
        setTrackResult([data.order]);
        setHasTracked(true);
        setCurrentView('orders');
        setCheckoutProduct(null);
        refreshAllData();
      }
    } catch (err) {
      throw err;
    }
  };

  // Track customer order query
  const handleTrackOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackQuery) return;

    const query = trackQuery.trim().toLowerCase();
    const matched = orders.filter(
      ord => 
        ord.id.toLowerCase() === query ||
        (ord.customerPhone && ord.customerPhone.includes(trackQuery.trim())) ||
        (ord.customerWhatsApp && ord.customerWhatsApp.includes(trackQuery.trim())) ||
        (ord.customerEmail && ord.customerEmail.toLowerCase().includes(query)) ||
        ord.trxId.toLowerCase() === query
    );

    setTrackResult(matched);
    setHasTracked(true);
  };

  // Admin portal logs
  const handleAdminLoginSuccess = (token: string) => {
    localStorage.setItem('admin_token', token);
    setAdminLoggedIn(true);
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('admin_token');
    setAdminLoggedIn(false);
    setCurrentView('home');
  };

  // Filtering products
  const uniqueCategories = Array.from(new Set(products.map(p => p.category)));
  const filteredProducts = products.filter(p => {
    const matchCat = activeCategory === 'সব' || p.category === activeCategory;
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const wishlistProducts = products.filter(p => wishlist.includes(p.id));

  if (!settings) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col justify-center items-center text-rose-500 font-sans font-bold gap-3">
        <RefreshCw className="h-10 w-10 animate-spin" />
        <span className="text-sm">হাট বাজার লোড হচ্ছে...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300">
      
      {/* Dynamic Header */}
      <Header
        logo={settings.logo}
        currentView={currentView}
        onViewChange={(view) => {
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        wishlistCount={wishlist.length}
        adminLoggedIn={adminLoggedIn}
        onLogout={handleAdminLogout}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      {/* Main Container */}
      <main className="flex-1 pb-16">
        
        {/* VIEW 1: Home page */}
        {currentView === 'home' && (
          <div className="space-y-12 animate-fade-in" id="user-home-view">
            
            {/* Dynamic Hero banner */}
            <Hero
              title={settings.heroTitle}
              subtitle={settings.heroSubtitle}
              image={settings.heroImage}
              buttonText={settings.heroButtonText}
              onCtaClick={() => {
                const element = document.getElementById('products-explore-section');
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {/* Filter, Category & Search Segment */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6" id="products-explore-section">
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <h2 className="text-2xl font-black text-slate-950 dark:text-white flex items-center gap-2">
                    <Sparkles className="h-6 w-6 text-rose-500 animate-spin" />
                    <span>আমাদের প্রোডাক্ট গ্যালারি</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-bold mt-1">জেনুইন ডিজিটাল কোড ও সাবস্ক্রিপশনের সেরা কালেকশন</p>
                </div>

                {/* Search Bar */}
                <div className="relative w-full md:w-80">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="পছন্দের প্রোডাক্ট খুঁজুন..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 outline-hidden focus:border-rose-500 text-sm font-semibold transition-all"
                  />
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4.5 w-4.5" />
                </div>
              </div>

              {/* Category selector tabs */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none" id="category-scroller">
                <button
                  onClick={() => setActiveCategory('সব')}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition-all duration-200 whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                    activeCategory === 'সব'
                      ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/10'
                      : 'bg-white text-slate-600 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Grid className="h-3.5 w-3.5" />
                  <span>সব প্রোডাক্ট</span>
                </button>

                {uniqueCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all duration-200 whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                      activeCategory === cat
                        ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/10'
                        : 'bg-white text-slate-600 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Tag className="h-3.5 w-3.5" />
                    <span>{cat}</span>
                  </button>
                ))}
              </div>

              {/* Products Grid list */}
              {filteredProducts.length === 0 ? (
                <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/50 dark:border-slate-800 p-8 space-y-3">
                  <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto animate-bounce" />
                  <h3 className="text-lg font-black text-slate-950 dark:text-white">কোনো প্রোডাক্ট খুঁজে পাওয়া যায়নি!</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                    আপনার সার্চ কোয়েরি পরিবর্তন করুন অথবা অন্য ক্যাটাগরি সিলেক্ট করে চেক করুন। প্রয়োজনে আমাদের সাপোর্টে নক দিন।
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6" id="products-listing-grid">
                  {filteredProducts.map((prod) => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      isWishlisted={wishlist.includes(prod.id)}
                      onToggleWishlist={() => handleToggleWishlist(prod.id)}
                      onSelect={() => setSelectedProduct(prod)}
                      onBuyNow={() => setCheckoutProduct(prod)}
                    />
                  ))}
                </div>
              )}

            </section>
          </div>
        )}

        {/* VIEW 2: Wishlist (পছন্দের তালিকা) */}
        {currentView === 'wishlist' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-fade-in" id="user-wishlist-view">
            <div>
              <h2 className="text-3xl font-black text-slate-950 dark:text-white flex items-center gap-2">
                <Heart className="h-8 w-8 text-rose-500 fill-rose-500" />
                <span>আপনার পছন্দের তালিকা</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">পছন্দ করে রাখা প্রোডাক্টগুলোর তালিকা নিচে দেওয়া হলো:</p>
            </div>

            {wishlistProducts.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border p-8 space-y-4">
                <Heart className="h-14 w-14 text-rose-300 mx-auto animate-pulse" />
                <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-300">পছন্দের তালিকা খালি!</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  হোম পেজে ফিরে গিয়ে আপনার পছন্দের প্রোডাক্টে লাভ (Heart) আইকনে ক্লিক করে এখানে যুক্ত করতে পারেন।
                </p>
                <button
                  onClick={() => setCurrentView('home')}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-black shadow-lg shadow-rose-600/10 transition-all cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>প্রোডাক্ট দেখতে হোম পেজে যান</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                {wishlistProducts.map((prod) => (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    isWishlisted={true}
                    onToggleWishlist={() => handleToggleWishlist(prod.id)}
                    onSelect={() => setSelectedProduct(prod)}
                    onBuyNow={() => setCheckoutProduct(prod)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: Personal Order tracker page */}
        {currentView === 'orders' && (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-fade-in" id="user-orders-tracker-view">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-black text-slate-950 dark:text-white flex items-center justify-center gap-2">
                <ClipboardCheck className="h-8 w-8 text-rose-500" />
                <span>আপনার অর্ডার ট্র্যাকিং</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                পেমেন্ট ভেরিফিকেশন স্ট্যাটাস ও আপনার কেনা লাইসেন্স কী/লিঙ্ক চেক করতে নিচে আপনার <strong>অর্ডার নাম্বার (ORD-xxxx)</strong> অথবা <strong>মোবাইল নাম্বার</strong> দিয়ে সার্চ করুন।
              </p>
            </div>

            {/* Tracker form */}
            <form onSubmit={handleTrackOrder} className="bg-white dark:bg-slate-900 border p-5 rounded-3xl flex flex-col sm:flex-row gap-3 shadow-md border-slate-200/60 dark:border-slate-800" id="order-tracking-search-form">
              <input
                type="text"
                required
                value={trackQuery}
                onChange={(e) => setTrackQuery(e.target.value)}
                placeholder="যেমন: ORD-1001 বা মোবাইল নম্বর..."
                className="flex-1 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 dark:bg-slate-950 font-black tracking-wide text-slate-800 dark:text-white outline-hidden focus:border-rose-500 transition-all text-sm uppercase"
              />
              <button
                type="submit"
                className="px-8 py-3 bg-slate-900 hover:bg-slate-800 dark:bg-rose-600 dark:hover:bg-rose-500 text-white font-black text-xs rounded-2xl shadow-lg transition-all cursor-pointer whitespace-nowrap"
              >
                খুঁজুন (Search)
              </button>
            </form>

            {/* Tracker Result presentation */}
            {hasTracked && (
              <div className="space-y-6" id="order-tracking-results">
                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">সার্চ ফলাফল ({trackResult.length})</h3>
                
                {trackResult.length === 0 ? (
                  <div className="p-8 text-center bg-white dark:bg-slate-900 border rounded-3xl text-xs text-slate-500 space-y-2">
                    <AlertTriangle className="h-8 w-8 text-rose-500 mx-auto" />
                    <p className="font-bold">দুঃখিত! এই অর্ডার বা মোবাইল নম্বরের বিপরীতে কোনো তথ্য পাওয়া যায়নি।</p>
                    <p className="text-[10px]">দয়া করে সঠিক অর্ডার আইডি অথবা পেমেন্ট করার সময় ব্যবহৃত মোবাইল নম্বরটি লিখুন।</p>
                  </div>
                ) : (
                  trackResult.map((ord) => (
                    <div 
                      key={ord.id}
                      className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/60 dark:border-slate-800 shadow-md space-y-4"
                    >
                      <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3 border-slate-100 dark:border-slate-800">
                        <div>
                          <span className="text-xs font-black font-mono bg-slate-900 text-white px-2.5 py-1 rounded-lg">
                            {ord.id}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium ml-2 font-mono">
                            {new Date(ord.createdAt).toLocaleString('bn-BD')}
                          </span>
                        </div>

                        {/* Status badges */}
                        {ord.status === 'pending' && (
                          <span className="text-xs font-black px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 animate-pulse">
                            পেমেন্ট যাচাইয়ের অপেক্ষায়
                          </span>
                        )}
                        {ord.status === 'approved' && (
                          <span className="text-xs font-black px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <CheckCircle className="h-4 w-4" />
                            <span>অনুমোদিত (ডেলিভারি সম্পন্ন)</span>
                          </span>
                        )}
                        {ord.status === 'rejected' && (
                          <span className="text-xs font-black px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 flex items-center gap-1">
                            <AlertTriangle className="h-4 w-4" />
                            <span>বাতিলকৃত (পেমেন্ট মেলেনি)</span>
                          </span>
                        )}
                      </div>

                      {/* Info lines */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-500 dark:text-slate-400 font-medium">
                        <div>প্রোডাক্ট: <strong className="text-slate-800 dark:text-slate-200">{ord.productName}</strong></div>
                        <div>অর্ডার মূল্য: <strong className="text-rose-600 font-bold">৳{ord.price}</strong></div>
                        <div>পরিশোধিত মূল্য: <strong className="text-slate-800 dark:text-slate-200">৳{ord.amountPaid}</strong></div>
                        <div>পেমেন্ট মেথড: <strong className="text-slate-800 dark:text-slate-200">{ord.paymentMethod}</strong></div>
                        <div>সেন্ডার মোবাইল: <strong className="text-slate-800 dark:text-slate-200">{ord.senderNumber}</strong></div>
                        <div>Transaction ID: <strong className="text-slate-800 dark:text-slate-200 font-mono tracking-widest">{ord.trxId}</strong></div>
                      </div>

                      {/* Conditional display based on status */}
                      {ord.status === 'pending' && (
                        <div className="p-4 bg-amber-500/5 rounded-2xl border border-dashed border-amber-500/20 text-xs text-amber-700 dark:text-amber-400 flex items-start gap-2 font-medium">
                          <HelpCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-bold text-sm">আপনার পেমেন্ট বর্তমানে ভেরিফাই করা হচ্ছে!</p>
                            <p className="text-[10px] mt-0.5">সাধারণত ২ থেকে ৩০ মিনিটের মধ্যে অ্যাডমিন ট্রানজ্যাকশন যাচাই করে ডেলিভারি কনফার্ম করবেন। অনুগ্রহ করে অপেক্ষা করুন।</p>
                          </div>
                        </div>
                      )}

                      {ord.status === 'rejected' && (
                        <div className="p-4 bg-red-500/5 rounded-2xl border border-dashed border-red-500/20 text-xs text-red-700 dark:text-red-400 space-y-1 font-medium">
                          <p className="font-bold text-sm">দুঃখিত! অর্ডারটি বাতিল করা হয়েছে।</p>
                          <p className="text-xs">অ্যাডমিন নোট: <strong>{ord.rejectReason}</strong></p>
                          <p className="text-[10px] text-slate-400">সঠিক তথ্য দিয়ে আবার পেমেন্ট সাবমিট করুন অথবা সাপোর্টে আমাদের WhatsApp নম্বরে ট্রানজ্যাকশন স্ক্রিনশট সহ কথা বলুন।</p>
                        </div>
                      )}

                      {ord.status === 'approved' && ord.productData && (
                        <div className="p-5 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 space-y-3 shadow-inner">
                          <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                            <CheckCircle className="h-5 w-5" />
                            <span className="text-sm font-extrabold">আপনার ডিজিটাল প্রোডাক্ট এখানে ডেলিভারি করা হলো:</span>
                          </div>

                          <div className="p-4 bg-slate-950 text-slate-100 rounded-xl border border-slate-900 font-mono text-sm break-all relative group select-all">
                            {ord.productData}
                            
                            {/* Copy button for product data */}
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(ord.productData || '');
                                alert('ডিজিটাল প্রোডাক্ট কোড/লিঙ্ক কপি করা হয়েছে! 📋');
                              }}
                              className="absolute top-2 right-2 p-1.5 bg-slate-900 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all border border-slate-800 cursor-pointer"
                              title="কপি করুন"
                            >
                              <Copy className="h-4.5 w-4.5" />
                            </button>
                          </div>
                          
                          <p className="text-[10px] text-slate-400 font-medium">নিরাপত্তার স্বার্থে লাইসেন্স বা ডেলিভারি ডাটা অন্য কারো সাথে শেয়ার করবেন না। শুভ ডিজাইন/ব্যবহার!</p>
                        </div>
                      )}

                    </div>
                  ))
                )}
              </div>
            )}

            {/* Quick Helper Order History */}
            {myOrdersHistory.length > 0 && !hasTracked && (
              <div className="p-5 bg-slate-100/50 dark:bg-slate-900/35 border rounded-3xl text-xs space-y-3 font-medium">
                <span className="text-slate-500 font-bold block mb-1">এই ব্রাউজারে আপনার সাম্প্রতিক অর্ডারসমূহ:</span>
                <div className="flex flex-wrap gap-2">
                  {myOrdersHistory.map((id) => (
                    <button
                      key={id}
                      onClick={() => {
                        setTrackQuery(id);
                        const matched = orders.filter(o => o.id === id);
                        setTrackResult(matched);
                        setHasTracked(true);
                      }}
                      className="px-3.5 py-2 bg-white dark:bg-slate-900 rounded-xl border hover:border-rose-500 hover:text-rose-600 transition-all font-mono font-bold tracking-wider"
                    >
                      {id}
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

        {/* VIEW 4: Admin Portal Panel */}
        {currentView === 'admin' && (
          <AdminPanel
            products={products}
            orders={orders}
            coupons={coupons}
            settings={settings}
            adminLoggedIn={adminLoggedIn}
            onLogin={handleAdminLoginSuccess}
            onLogout={handleAdminLogout}
            onRefreshData={refreshAllData}
          />
        )}

      </main>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          isOpen={selectedProduct !== null}
          onClose={() => setSelectedProduct(null)}
          isWishlisted={wishlist.includes(selectedProduct.id)}
          onToggleWishlist={() => handleToggleWishlist(selectedProduct.id)}
          onBuyNow={() => setCheckoutProduct(selectedProduct)}
          onAddReview={handleAddReview}
        />
      )}

      {/* Checkout Modal with Gateway details */}
      {checkoutProduct && (
        <CheckoutModal
          product={checkoutProduct}
          isOpen={checkoutProduct !== null}
          onClose={() => setCheckoutProduct(null)}
          settings={settings}
          onSubmitOrder={handleSubmitOrder}
        />
      )}

      {/* Shared Footer */}
      <Footer
        settings={settings}
        onViewChange={(view) => {
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

    </div>
  );
}
