import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, LayoutDashboard, Database, ClipboardList, Users, 
  Settings, Ticket, LogIn, Plus, Edit2, Trash2, Check, X, 
  Upload, Eye, Copy, ExternalLink, HelpCircle, ShieldAlert,
  ArrowUpRight, IndianRupee, Landmark, TrendingUp, AlertCircle, RefreshCw, MessageCircle
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, AreaChart, Area, Legend 
} from 'recharts';
import { Product, Order, Coupon, WebsiteSettings } from '../types';

interface AdminPanelProps {
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  settings: WebsiteSettings;
  adminLoggedIn: boolean;
  onLogin: (token: string) => void;
  onLogout: () => void;
  onRefreshData: () => Promise<void>;
}

export default function AdminPanel({
  products,
  orders,
  coupons,
  settings,
  adminLoggedIn,
  onLogin,
  onLogout,
  onRefreshData,
}: AdminPanelProps) {
  // Login credentials
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Active Sub-tab inside Admin Panel
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders' | 'customers' | 'coupons' | 'settings'>('dashboard');

  // Product CRUD states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState(0);
  const [prodOrigPrice, setProdOrigPrice] = useState<number | undefined>(undefined);
  const [prodCategory, setProdCategory] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [prodType, setProdType] = useState<'key' | 'file' | 'link' | 'text'>('key');
  const [prodData, setProdData] = useState('');
  const [prodActionLoading, setProdActionLoading] = useState(false);

  // Coupon CRUD states
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'percentage' | 'fixed'>('percentage');
  const [couponVal, setCouponVal] = useState(0);
  const [couponMin, setCouponMin] = useState<number | undefined>(undefined);
  const [couponActionLoading, setCouponActionLoading] = useState(false);

  // Order Reject Reason states
  const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [orderActionLoading, setOrderActionLoading] = useState<string | null>(null);

  // Settings states
  const [setAddress, setSetAddress] = useState(settings.address);
  const [setPhone, setSetPhone] = useState(settings.phone);
  const [setEmailAddr, setSetEmailAddr] = useState(settings.email);
  const [setWhatsapp, setSetWhatsapp] = useState(settings.whatsapp);
  const [setTelegram, setSetTelegram] = useState(settings.telegram);
  const [setFacebook, setSetFacebook] = useState(settings.facebook);
  
  const [setBkashNumber, setSetBkashNumber] = useState(settings.bKashNumber);
  const [setNagadNumber, setSetNagadNumber] = useState(settings.nagadNumber);
  const [setBkashLogo, setSetBkashLogo] = useState(settings.bKashLogo);
  const [setNagadLogo, setSetNagadLogo] = useState(settings.nagadLogo);
  const [setBkashQr, setSetBkashQr] = useState(settings.bKashQrCode);
  const [setNagadQr, setSetNagadQr] = useState(settings.nagadQrCode);

  const [setHeroTitle, setSetHeroTitle] = useState(settings.heroTitle);
  const [setHeroSubtitle, setSetHeroSubtitle] = useState(settings.heroSubtitle);
  const [setHeroBtn, setSetHeroBtn] = useState(settings.heroButtonText);
  const [setHeroImg, setSetHeroImg] = useState(settings.heroImage);
  const [setLogo, setSetLogo] = useState(settings.logo);
  
  // WhatsApp Automation states
  const [waAutomationEnabled, setWaAutomationEnabled] = useState(settings.waAutomationEnabled ?? true);
  const [waGatewayType, setWaGatewayType] = useState<string>(settings.waGatewayType ?? 'generic');
  const [waInstanceId, setWaInstanceId] = useState(settings.waInstanceId ?? '');
  const [waToken, setWaToken] = useState(settings.waToken ?? '');
  const [waGenericUrl, setWaGenericUrl] = useState(settings.waGenericUrl ?? '');
  const [waCustomMessageTemplate, setWaCustomMessageTemplate] = useState(settings.waCustomMessageTemplate ?? '');

  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState('');

  // Sync state with settings prop
  useEffect(() => {
    setSetAddress(settings.address);
    setSetPhone(settings.phone);
    setSetEmailAddr(settings.email);
    setSetWhatsapp(settings.whatsapp);
    setSetTelegram(settings.telegram);
    setSetFacebook(settings.facebook);
    setSetBkashNumber(settings.bKashNumber);
    setSetNagadNumber(settings.nagadNumber);
    setSetBkashLogo(settings.bKashLogo);
    setSetNagadLogo(settings.nagadLogo);
    setSetBkashQr(settings.bKashQrCode);
    setSetNagadQr(settings.nagadQrCode);
    setSetHeroTitle(settings.heroTitle);
    setSetHeroSubtitle(settings.heroSubtitle);
    setSetHeroBtn(settings.heroButtonText);
    setSetHeroImg(settings.heroImage);
    setSetLogo(settings.logo);
    // WhatsApp sync
    setWaAutomationEnabled(settings.waAutomationEnabled ?? true);
    setWaGatewayType(settings.waGatewayType ?? 'generic');
    setWaInstanceId(settings.waInstanceId ?? '');
    setWaToken(settings.waToken ?? '');
    setWaGenericUrl(settings.waGenericUrl ?? '');
    setWaCustomMessageTemplate(settings.waCustomMessageTemplate ?? '');
  }, [settings]);

  // Custom Toast/Notification State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Auto-hide toast after 4 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Custom Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    show: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
  };

  const askConfirmation = (title: string, message: string, onConfirm: () => void) => {
    setConfirmModal({
      show: true,
      title,
      message,
      onConfirm: () => {
        onConfirm();
      }
    });
  };

  // Handle Admin Login
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      
      if (!response.ok) {
        setLoginError(data.message || 'ভুল লগইন তথ্য!');
      } else {
        onLogin(data.token);
        onRefreshData();
      }
    } catch (err) {
      setLoginError('সার্ভারের সাথে সংযোগ করা যাচ্ছে না।');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Convert File to Base64 String Helper
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setter(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // -------------------------------------------------------------
  // Product Operations
  // -------------------------------------------------------------
  const openProductModal = (product: Product | null = null) => {
    if (product) {
      setEditingProduct(product);
      setProdName(product.name);
      setProdDesc(product.description);
      setProdPrice(product.price);
      setProdOrigPrice(product.originalPrice);
      setProdCategory(product.category);
      setProdImage(product.image);
      setProdType(product.productType);
      setProdData(product.productData);
    } else {
      setEditingProduct(null);
      setProdName('');
      setProdDesc('');
      setProdPrice(0);
      setProdOrigPrice(undefined);
      setProdCategory('ডিজিটাল সাবস্ক্রিপশন');
      setProdImage('');
      setProdType('key');
      setProdData('');
    }
    setIsProductModalOpen(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProdActionLoading(true);

    const payload = {
      name: prodName,
      description: prodDesc,
      price: Number(prodPrice),
      originalPrice: prodOrigPrice ? Number(prodOrigPrice) : undefined,
      category: prodCategory,
      image: prodImage,
      productType: prodType,
      productData: prodData,
    };

    const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
    const method = editingProduct ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (response.ok) {
        setIsProductModalOpen(false);
        onRefreshData();
        showToast(data.message, 'success');
      } else {
        showToast(data.message || 'ক্রিয়াটি ব্যর্থ হয়েছে।', 'error');
      }
    } catch (err) {
      showToast('সার্ভার ত্রুটি!', 'error');
    } finally {
      setProdActionLoading(false);
    }
  };

  const handleProductDelete = async (id: string) => {
    askConfirmation(
      'প্রোডাক্ট মুছে ফেলুন',
      'আপনি কি নিশ্চিত যে এই প্রোডাক্টটি ডিলিট করতে চান?',
      async () => {
        try {
          const response = await fetch(`/api/products/${id}`, { method: 'DELETE' });
          const data = await response.json();
          if (response.ok) {
            onRefreshData();
            showToast(data.message, 'success');
          } else {
            showToast(data.message || 'ডিলিট করা যায়নি।', 'error');
          }
        } catch (err) {
          showToast('সার্ভার ত্রুটি!', 'error');
        }
      }
    );
  };

  // -------------------------------------------------------------
  // Order Operations (Approve / Reject)
  // -------------------------------------------------------------
  const handleOrderApprove = async (orderId: string) => {
    askConfirmation(
      'অর্ডার অনুমোদন',
      'আপনি কি এই অর্ডারটির পেমেন্ট ভেরিফাই করেছেন এবং ডেলিভারি অনুমোদন করতে চান?',
      async () => {
        setOrderActionLoading(orderId);
        try {
          const response = await fetch(`/api/orders/${orderId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'approved' })
          });
          const data = await response.json();
          if (response.ok) {
            onRefreshData();
            showToast(data.message, 'success');
          } else {
            showToast(data.message || 'অনুমোদন ব্যর্থ হয়েছে।', 'error');
          }
        } catch (err) {
          showToast('ত্রুটি ঘটেছে!', 'error');
        } finally {
          setOrderActionLoading(null);
        }
      }
    );
  };

  const handleOrderReject = async (orderId: string) => {
    if (!rejectReason) {
      showToast('দয়া করে রিজেক্ট করার কারণটি লিখুন।', 'error');
      return;
    }
    setOrderActionLoading(orderId);

    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'rejected', rejectReason })
      });
      const data = await response.json();
      if (response.ok) {
        onRefreshData();
        setRejectingOrderId(null);
        setRejectReason('');
        showToast(data.message, 'success');
      } else {
        showToast(data.message || 'প্রত্যাখ্যান ব্যর্থ হয়েছে।', 'error');
      }
    } catch (err) {
      showToast('ত্রুটি ঘটেছে!', 'error');
    } finally {
      setOrderActionLoading(null);
    }
  };

  const [waResendLoading, setWaResendLoading] = useState<string | null>(null);

  const handleResendWhatsApp = async (orderId: string) => {
    setWaResendLoading(orderId);
    try {
      const response = await fetch(`/api/orders/${orderId}/resend-whatsapp`, {
        method: 'POST'
      });
      const data = await response.json();
      if (response.ok) {
        showToast(data.message, 'success');
      } else {
        showToast(data.message || 'মেসেজ পাঠানো ব্যর্থ হয়েছে।', 'error');
      }
    } catch (err) {
      showToast('ত্রুটি ঘটেছে!', 'error');
    } finally {
      setWaResendLoading(null);
    }
  };

  const handleManualWhatsAppOpen = (ord: any) => {
    let orderHistoryText = '';
    const orderWA = ord.customerWhatsApp || ord.customerPhone || '';
    const previousOrders = orders.filter(
      o => {
        const oWA = o.customerWhatsApp || o.customerPhone || '';
        return (oWA === orderWA || o.customerPhone === ord.customerPhone) && o.id !== ord.id;
      }
    );
    if (previousOrders.length > 0) {
      orderHistoryText = previousOrders
        .slice(0, 5)
        .map(o => {
          const statusMap: Record<string, string> = {
            approved: 'অনুমোদিত ✅',
            pending: 'অপেক্ষমাণ ⏳',
            rejected: 'প্রত্যাখ্যাত ❌'
          };
          return `- ${o.id}: ${o.productName} (৳${o.price}) [${statusMap[o.status] || o.status}]`;
        })
        .join('\n');
    } else {
      orderHistoryText = 'পূর্ববর্তী কোনো অর্ডারের রেকর্ড পাওয়া যায়নি। এটিই প্রথম অর্ডার!';
    }

    let template = settings.waCustomMessageTemplate || `প্রিয় {customerName},
হাট বাজার (Hat Bazar) থেকে আপনার অর্ডারটি সফলভাবে অনুমোদিত হয়েছে! 🎉

📋 অর্ডার আইডি: {orderId}
📦 প্রোডাক্ট: {productName}
💰 পরিশোধিত মূল্য: ৳{amountPaid}

🔑 আপনার ডিজিটাল প্রোডাক্ট অ্যাক্সেস কোড/লিঙ্ক নিচে দেওয়া হলো:
---------------------------------------------
{productData}
---------------------------------------------

⏳ আপনার পূর্ববর্তী অর্ডারসমূহ (অর্ডার হিস্টোরি):
{orderHistory}

ধন্যবাদ,
হাট বাজার টিম।`;

    const messageText = template
      .replace(/{customerName}/g, ord.customerName)
      .replace(/{orderId}/g, ord.id)
      .replace(/{productName}/g, ord.productName)
      .replace(/{amountPaid}/g, String(ord.amountPaid))
      .replace(/{productData}/g, ord.productData || 'কোনো ডেটা পাওয়া যায়নি')
      .replace(/{orderHistory}/g, orderHistoryText);

    let cleanPhone = (ord.customerWhatsApp || ord.customerPhone || '').trim().replace(/[+\s-]/g, '');
    if (cleanPhone.startsWith('01') && cleanPhone.length === 11) {
      cleanPhone = '88' + cleanPhone;
    }

    const waUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(messageText)}`;
    window.open(waUrl, '_blank');
  };

  // -------------------------------------------------------------
  // Coupon Operations
  // -------------------------------------------------------------
  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode || couponVal <= 0) return;
    setCouponActionLoading(true);

    try {
      const response = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: couponCode,
          discountType: couponType,
          discountValue: Number(couponVal),
          minPurchase: couponMin ? Number(couponMin) : undefined,
        })
      });
      const data = await response.json();
      if (response.ok) {
        setCouponCode('');
        setCouponVal(0);
        setCouponMin(undefined);
        onRefreshData();
        showToast(data.message, 'success');
      } else {
        showToast(data.message || 'কুপন তৈরি করা যায়নি।', 'error');
      }
    } catch (err) {
      showToast('সার্ভার ত্রুটি!', 'error');
    } finally {
      setCouponActionLoading(false);
    }
  };

  const handleCouponToggle = async (couponId: string) => {
    try {
      const response = await fetch(`/api/coupons/${couponId}/toggle`, { method: 'PUT' });
      if (response.ok) {
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCouponDelete = async (couponId: string) => {
    askConfirmation(
      'কুপন মুছে ফেলুন',
      'আপনি কি নিশ্চিত যে এই কুপনটি ডিলিট করতে চান?',
      async () => {
        try {
          const response = await fetch(`/api/coupons/${couponId}`, { method: 'DELETE' });
          if (response.ok) {
            onRefreshData();
            showToast('কুপন সফলভাবে মুছে ফেলা হয়েছে!', 'success');
          }
        } catch (err) {
          console.error(err);
        }
      }
    );
  };

  // -------------------------------------------------------------
  // Settings & Website Config
  // -------------------------------------------------------------
  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsLoading(true);
    setSettingsSuccess('');

    const payload: WebsiteSettings = {
      logo: setLogo,
      address: setAddress,
      phone: setPhone,
      email: setEmailAddr,
      whatsapp: setWhatsapp,
      telegram: setTelegram,
      facebook: setFacebook,
      bKashNumber: setBkashNumber,
      bKashLogo: setBkashLogo,
      bKashQrCode: setBkashQr,
      nagadNumber: setNagadNumber,
      nagadLogo: setNagadLogo,
      nagadQrCode: setNagadQr,
      heroTitle: setHeroTitle,
      heroSubtitle: setHeroSubtitle,
      heroImage: setHeroImg,
      heroButtonText: setHeroBtn,
      // WhatsApp configs
      waAutomationEnabled: waAutomationEnabled,
      waGatewayType: waGatewayType as any,
      waInstanceId: waInstanceId,
      waToken: waToken,
      waGenericUrl: waGenericUrl,
      waCustomMessageTemplate: waCustomMessageTemplate
    };

    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (response.ok) {
        setSettingsSuccess(data.message);
        onRefreshData();
        setTimeout(() => setSettingsSuccess(''), 4000);
        showToast(data.message, 'success');
      } else {
        showToast(data.message || 'আপডেট করা যায়নি।', 'error');
      }
    } catch (err) {
      showToast('ত্রুটি ঘটেছে!', 'error');
    } finally {
      setSettingsLoading(false);
    }
  };

  const handleDeleteSettingsLogo = () => {
    setSetLogo('');
  };

  const handleDeleteBkashLogo = () => setSetBkashLogo('');
  const handleDeleteNagadLogo = () => setSetNagadLogo('');
  const handleDeleteBkashQr = () => setSetBkashQr('');
  const handleDeleteNagadQr = () => setSetNagadQr('');

  // Render Login page if not authenticated
  if (!adminLoggedIn) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4" id="admin-login-view">
        <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/60 dark:border-slate-700/60 shadow-2xl p-8 space-y-6 animate-scale-up">
          <div className="text-center space-y-2">
            <div className="h-14 w-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto shadow-sm">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">অ্যাডমিন প্যানেল লগইন</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">হাটের প্রোডাক্ট, অর্ডার ও পেমেন্ট পরিচালনা করতে লগইন করুন।</p>
          </div>

          {loginError && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-600 dark:text-rose-400 text-xs font-bold" id="admin-login-error">
              ✕ {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4" id="admin-login-form">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400">অ্যাডমিন ইমেইল</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rashedislamvk11@gmail.com"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white outline-hidden focus:border-rose-500 transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400">পাসওয়ার্ড</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white outline-hidden focus:border-rose-500 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-black text-sm shadow-lg shadow-rose-600/20 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              id="admin-login-submit-btn"
            >
              {isLoggingIn ? <RefreshCw className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
              <span>লগইন করুন</span>
            </button>
          </form>

          <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800 text-center text-[11px] text-slate-500 font-mono">
            <span className="font-sans font-bold">ডেভেলপমেন্ট তথ্য:</span> <br />
            Email: rashedislamvk11@gmail.com <br />
            Pass: Rashed@700
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // Data Aggregates for Dashboard Statistics
  // -------------------------------------------------------------
  const approvedOrders = orders.filter(o => o.status === 'approved');
  const pendingOrders = orders.filter(o => o.status === 'pending');
  const totalRevenue = approvedOrders.reduce((sum, o) => sum + o.amountPaid, 0);

  // Recharts Sales Trend Data formatting (aggregating by date)
  const salesByDate: { [date: string]: number } = {};
  orders.forEach(o => {
    if (o.status === 'approved') {
      const date = o.createdAt.split('T')[0];
      salesByDate[date] = (salesByDate[date] || 0) + o.amountPaid;
    }
  });
  
  const chartData = Object.keys(salesByDate).map(date => ({
    তারিখ: date,
    বিক্রয়: salesByDate[date]
  })).sort((a, b) => a.তারিখ.localeCompare(b.তারিখ));

  // Customers extracted from Orders
  const uniqueCustomersMap = new Map<string, { name: string; phone: string; whatsapp: string; email: string; totalBought: number }>();
  orders.forEach(o => {
    const key = o.customerPhone + '_' + o.customerEmail;
    if (uniqueCustomersMap.has(key)) {
      const exist = uniqueCustomersMap.get(key)!;
      if (o.status === 'approved') {
        exist.totalBought += o.amountPaid;
      }
    } else {
      uniqueCustomersMap.set(key, {
        name: o.customerName,
        phone: o.customerPhone,
        whatsapp: o.customerWhatsApp || o.customerPhone || '',
        email: o.customerEmail,
        totalBought: o.status === 'approved' ? o.amountPaid : 0
      });
    }
  });
  const customersList = Array.from(uniqueCustomersMap.values());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="admin-dashboard-container">
      
      {/* Top Banner & Control Menu */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-950 dark:text-white flex items-center gap-2">
            <ShieldCheck className="h-8 w-8 text-rose-500" />
            <span>হাট বাজার কন্ট্রোল ড্যাশবোর্ড</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-bold mt-1">
            ম্যানেজার ইমেইল: <strong className="text-rose-500">rashedislamvk11@gmail.com</strong>
          </p>
        </div>

        <button
          onClick={onLogout}
          className="px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/20 dark:text-red-400 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
          id="admin-logout-btn"
        >
          <span>লগআউট করুন</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side Sidebar Menu */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/60 dark:border-slate-700/60 p-4 space-y-1" id="admin-sidebar">
          
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full px-4 py-3.5 rounded-2xl text-sm font-bold flex items-center gap-3 transition-all ${
              activeTab === 'dashboard'
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60'
            }`}
          >
            <LayoutDashboard className="h-5 w-5" />
            <span>স্ট্যাটিস্টিকস ড্যাশবোর্ড</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`w-full px-4 py-3.5 rounded-2xl text-sm font-bold flex items-center gap-3 transition-all ${
              activeTab === 'products'
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60'
            }`}
          >
            <Database className="h-5 w-5" />
            <span>প্রোডাক্ট ম্যানেজমেন্ট</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full px-4 py-3.5 rounded-2xl text-sm font-bold flex items-center gap-3 transition-all relative ${
              activeTab === 'orders'
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60'
            }`}
          >
            <ClipboardList className="h-5 w-5" />
            <span>অর্ডার ভেরিফিকেশন</span>
            {pendingOrders.length > 0 && (
              <span className="absolute right-4 top-1/2 -translate-y-1/2 bg-amber-500 text-slate-900 font-black text-[10px] w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                {pendingOrders.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('customers')}
            className={`w-full px-4 py-3.5 rounded-2xl text-sm font-bold flex items-center gap-3 transition-all ${
              activeTab === 'customers'
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60'
            }`}
          >
            <Users className="h-5 w-5" />
            <span>গ্রাহক তালিকা</span>
          </button>

          <button
            onClick={() => setActiveTab('coupons')}
            className={`w-full px-4 py-3.5 rounded-2xl text-sm font-bold flex items-center gap-3 transition-all ${
              activeTab === 'coupons'
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60'
            }`}
          >
            <Ticket className="h-5 w-5" />
            <span>কুপন ম্যানেজমেন্ট</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full px-4 py-3.5 rounded-2xl text-sm font-bold flex items-center gap-3 transition-all ${
              activeTab === 'settings'
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60'
            }`}
          >
            <Settings className="h-5 w-5" />
            <span>ওয়েবসাইট ও পেমেন্ট সেটিংস</span>
          </button>

        </div>

        {/* Right Side Working Canvas Section */}
        <div className="lg:col-span-9 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/60 dark:border-slate-700/60 p-6 min-h-[60vh] transition-all duration-300 shadow-xs" id="admin-working-canvas">
          
          {/* Sub-tab 1: Dashboard Statistics */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-fade-in" id="admin-subtab-dashboard">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">স্ট্যাটিস্টিকস ও হিসাবপত্র</h2>
              
              {/* Counter Grid cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                
                {/* Revenue */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-rose-500 to-rose-600 text-white shadow-lg shadow-rose-500/10">
                  <span className="text-[10px] uppercase font-bold tracking-widest opacity-80 block">সর্বমোট বিক্রয়</span>
                  <span className="text-2xl font-black block mt-1">৳{totalRevenue}</span>
                  <div className="flex items-center gap-1 text-[10px] opacity-90 mt-2 font-semibold">
                    <TrendingUp className="h-3.5 w-3.5" />
                    <span>১০০% অনুমোদিত পেমেন্ট</span>
                  </div>
                </div>

                {/* Sales Count */}
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-widest block">মোট অর্ডার অনুমোদিত</span>
                  <span className="text-2xl font-black text-slate-900 dark:text-white block mt-1">{approvedOrders.length}টি</span>
                  <span className="text-[10px] text-slate-400 block mt-2">মোট অর্ডারের হিসাব</span>
                </div>

                {/* Pending Verification */}
                <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400">
                  <span className="text-[10px] uppercase font-bold tracking-widest block">পেমেন্ট যাচাইয়ের অপেক্ষায়</span>
                  <span className="text-2xl font-black block mt-1 animate-pulse">{pendingOrders.length}টি</span>
                  <span className="text-[10px] block mt-2 font-medium">ডেলিভারি দিতে জলদি করুন</span>
                </div>

                {/* Products Count */}
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-widest block">মোট প্রোডাক্টস</span>
                  <span className="text-2xl font-black text-slate-900 dark:text-white block mt-1">{products.length}টি</span>
                  <span className="text-[10px] text-slate-400 block mt-2">স্টোরে সচল রয়েছে</span>
                </div>

              </div>

              {/* Sales Chart */}
              <div className="bg-slate-50 dark:bg-slate-900/30 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 mb-4 uppercase tracking-wider">টাকার বিক্রয় ট্রেন্ড (Revenue Trend BDT)</h3>
                <div className="h-80 w-full" id="admin-sales-chart">
                  {chartData.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-slate-400 text-xs font-semibold">
                      কোনো বিক্রয় ডেটা নেই।
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eaeaea" />
                        <XAxis dataKey="তারিখ" stroke="#a0aec0" fontSize={10} tickLine={false} />
                        <YAxis stroke="#a0aec0" fontSize={10} tickLine={false} />
                        <Tooltip contentStyle={{ background: '#1e293b', color: '#fff', borderRadius: '12px', border: 'none' }} />
                        <Area type="monotone" dataKey="বিক্রয়" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* Sub-tab 2: Product CRUD Management */}
          {activeTab === 'products' && (
            <div className="space-y-6 animate-fade-in" id="admin-subtab-products">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">প্রোডাক্ট তালিকা ও ব্যবস্থাপনা</h2>
                <button
                  onClick={() => openProductModal(null)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white text-xs font-black flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
                  id="admin-add-product-btn"
                >
                  <Plus className="h-4 w-4" />
                  <span>নতুন প্রোডাক্ট যোগ করুন</span>
                </button>
              </div>

              {/* Product Grid inside Admin */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map((prod) => (
                  <div 
                    key={prod.id} 
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 flex gap-4 items-start"
                  >
                    {/* Thumbnail */}
                    <div className="h-16 w-16 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 flex-shrink-0 flex items-center justify-center border">
                      {prod.image ? (
                        <img src={prod.image} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <Database className="h-6 w-6 text-slate-400" />
                      )}
                    </div>

                    {/* Meta */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-400 uppercase">
                        {prod.category}
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-950 dark:text-white line-clamp-1">{prod.name}</h3>
                      <div className="flex items-baseline gap-2 pt-0.5">
                        <span className="text-sm font-bold text-rose-600 dark:text-rose-400">৳{prod.price}</span>
                        {prod.originalPrice && (
                          <span className="text-[11px] text-slate-400 line-through">৳{prod.originalPrice}</span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-1.5">
                      <button
                        onClick={() => openProductModal(prod)}
                        className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 rounded-lg transition-all"
                        title="সম্পাদনা করুন"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleProductDelete(prod.id)}
                        className="p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-all"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                  </div>
                ))}
              </div>

              {/* Product Modal overlay */}
              {isProductModalOpen && (
                <div className="fixed inset-0 z-150 overflow-y-auto flex items-center justify-center p-4">
                  <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setIsProductModalOpen(false)}></div>
                  
                  <div className="relative bg-white dark:bg-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 border border-slate-100 dark:border-slate-700 max-h-[90vh] overflow-y-auto z-10 shadow-2xl">
                    <h3 className="text-lg font-black text-slate-950 dark:text-white">
                      {editingProduct ? 'প্রোডাক্ট সম্পাদন করুন' : 'নতুন প্রোডাক্ট যুক্ত করুন'}
                    </h3>

                    <form onSubmit={handleProductSubmit} className="space-y-4" id="admin-product-crud-form">
                      
                      {/* Name */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-400">প্রোডাক্ট নাম</label>
                        <input
                          type="text"
                          required
                          value={prodName}
                          onChange={(e) => setProdName(e.target.value)}
                          placeholder="যেমন: Netflix Premium 1 Month"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white outline-hidden focus:border-rose-500 transition-all"
                        />
                      </div>

                      {/* Category */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-400">ক্যাটাগরি</label>
                        <input
                          type="text"
                          required
                          value={prodCategory}
                          onChange={(e) => setProdCategory(e.target.value)}
                          placeholder="যেমন: সাবস্ক্রিপশন, ডিজাইন, এআই"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white outline-hidden focus:border-rose-500 transition-all"
                        />
                      </div>

                      {/* Description */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-400">প্রোডাক্ট বিবরণ</label>
                        <textarea
                          required
                          rows={3}
                          value={prodDesc}
                          onChange={(e) => setProdDesc(e.target.value)}
                          placeholder="প্রোডাক্ট সম্পর্কে বিস্তারিত লিখুন..."
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white outline-hidden focus:border-rose-500 transition-all resize-none"
                        />
                      </div>

                      {/* Price Grid */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-600 dark:text-slate-400">স্পেশাল মূল্য (৳)</label>
                          <input
                            type="number"
                            required
                            value={prodPrice}
                            onChange={(e) => setProdPrice(Number(e.target.value))}
                            placeholder="৳ 190"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-bold text-slate-800 dark:text-white outline-hidden focus:border-rose-500 transition-all"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-600 dark:text-slate-400">আসল মূল্য (৳) - অপশনাল</label>
                          <input
                            type="number"
                            value={prodOrigPrice || ''}
                            onChange={(e) => setProdOrigPrice(e.target.value ? Number(e.target.value) : undefined)}
                            placeholder="৳ 499"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-bold text-slate-800 dark:text-white outline-hidden focus:border-rose-500 transition-all"
                          />
                        </div>
                      </div>

                      {/* Image Upload Option ONLY */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">প্রোডাক্টের ছবি আপলোড করুন</label>
                        <div className="flex items-center gap-3">
                          <label className="px-4 py-2.5 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-rose-500 bg-slate-50 dark:bg-slate-900 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer flex items-center gap-1.5 transition-all">
                            <Upload className="h-4 w-4" />
                            <span>ছবি আপলোড করুন</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleFileChange(e, setProdImage)}
                            />
                          </label>

                          {prodImage && (
                            <div className="relative h-14 w-14 rounded-xl border overflow-hidden">
                              <img src={prodImage} alt="Preview" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                              <button
                                type="button"
                                onClick={() => setProdImage('')}
                                className="absolute top-0 right-0 p-0.5 bg-red-600 text-white rounded-bl-lg hover:bg-red-500"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Product Delivery Type Choice */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-400">ডেলিভারি টাইপ (অটো-ডেলিভারি মেথড)</label>
                        <select
                          value={prodType}
                          onChange={(e) => setProdType(e.target.value as any)}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white outline-hidden focus:border-rose-500 transition-all cursor-pointer"
                        >
                          <option value="key">লাইসেন্স কী (License Key)</option>
                          <option value="link">ইনভাইটেশন লিঙ্ক (Invitation Link)</option>
                          <option value="text">অ্যাকাউন্ট ইমেইল ও পাসওয়ার্ড (Credentials)</option>
                          <option value="file">ফাইল ডাউনলোড ইন্সট্রাকশন (Download URL)</option>
                        </select>
                      </div>

                      {/* Product Hidden Data (revealed on approve) */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-400">ডিজিটাল প্রোডাক্ট ডাটা (অর্ডার অ্যাপ্রুভ করলে গ্রাহক দেখতে পাবে)</label>
                        <textarea
                          required
                          rows={2}
                          value={prodData}
                          onChange={(e) => setProdData(e.target.value)}
                          placeholder="যেমন জেনুইন কোড, জিমেইল পাসওয়ার্ড বা মেম্বারশিপ লিঙ্ক..."
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-black text-slate-800 dark:text-white outline-hidden focus:border-rose-500 transition-all font-mono"
                        />
                      </div>

                      {/* Submit Actions */}
                      <div className="flex justify-end gap-3 pt-3 border-t">
                        <button
                          type="button"
                          onClick={() => setIsProductModalOpen(false)}
                          className="px-4 py-2 rounded-xl text-slate-500 text-xs font-bold hover:bg-slate-100"
                        >
                          বাতিল
                        </button>
                        <button
                          type="submit"
                          disabled={prodActionLoading}
                          className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          {prodActionLoading && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
                          <span>প্রোডাক্ট সেভ করুন</span>
                        </button>
                      </div>

                    </form>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* Sub-tab 3: Orders Verification Management */}
          {activeTab === 'orders' && (
            <div className="space-y-6 animate-fade-in" id="admin-subtab-orders">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">গ্রাহক অর্ডার ও পেমেন্ট ভেরিফিকেশন</h2>
              
              {orders.length === 0 ? (
                <div className="p-12 text-center text-slate-400 text-xs">
                  কোনো গ্রাহক এখন পর্যন্ত অর্ডার করেননি।
                </div>
              ) : (
                <div className="space-y-4" id="admin-orders-verification-list">
                  {orders.map((ord) => (
                    <div 
                      key={ord.id}
                      className={`p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 ${
                        ord.status === 'pending'
                          ? 'bg-amber-500/5 border-amber-500/20'
                          : ord.status === 'approved'
                            ? 'bg-emerald-500/5 border-emerald-500/10'
                            : 'bg-red-500/5 border-red-500/10'
                      }`}
                    >
                      <div className="space-y-2 flex-1 min-w-0">
                        {/* Status tag */}
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black tracking-widest px-2.5 py-1 rounded-full uppercase bg-slate-950 text-white font-mono">
                            {ord.id}
                          </span>
                          
                          {ord.status === 'pending' && (
                            <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 animate-pulse">
                              পেমেন্ট যাচাইয়ের অপেক্ষায়
                            </span>
                          )}
                          {ord.status === 'approved' && (
                            <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500 text-white">
                              অনুমোদিত
                            </span>
                          )}
                          {ord.status === 'rejected' && (
                            <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-red-600 text-white">
                              প্রত্যাখ্যাত (বাতিল)
                            </span>
                          )}
                        </div>

                        {/* Order Details */}
                        <h3 className="text-sm font-black text-slate-950 dark:text-white leading-tight mt-1">
                          {ord.productName}
                        </h3>

                        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                          <div>গ্রাহক: <strong className="text-slate-700 dark:text-slate-300">{ord.customerName}</strong></div>
                          <div>মোবাইল: <strong className="text-slate-700 dark:text-slate-300">{ord.customerPhone}</strong></div>
                          <div>হোয়াটসঅ্যাপ: <strong className="text-emerald-600 dark:text-emerald-400 font-bold">{ord.customerWhatsApp || ord.customerPhone}</strong></div>
                          <div>ইমেইল: <strong className="text-slate-700 dark:text-slate-300">{ord.customerEmail}</strong></div>
                          <div>পেমেন্ট মেথড: <strong className="text-slate-700 dark:text-slate-300">{ord.paymentMethod}</strong></div>
                          <div>সেন্ডার নাম্বার: <strong className="text-slate-700 dark:text-slate-300">{ord.senderNumber}</strong></div>
                          <div>পেমেন্টের পরিমাণ: <strong className="text-rose-600 font-bold">৳{ord.amountPaid}</strong></div>
                          
                          {/* TrxID Highlighted */}
                          <div className="col-span-2 py-1 px-2.5 bg-slate-100 dark:bg-slate-900 rounded-lg inline-block w-fit font-mono text-slate-800 dark:text-slate-200">
                            Transaction ID (TrxID): <strong className="text-rose-600 select-all font-black tracking-widest">{ord.trxId}</strong>
                          </div>
                        </div>

                        {ord.rejectReason && (
                          <p className="text-xs text-red-600 dark:text-red-400 font-bold bg-red-500/10 p-2 rounded-lg border border-red-500/20">
                            রিজেক্ট কারণ: {ord.rejectReason}
                          </p>
                        )}
                        {ord.productData && (
                          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs font-mono text-slate-200 mt-2">
                            <span className="text-emerald-400 font-bold">✓ ডেলিভারি সম্পন্ন:</span> <br />
                            {ord.productData}
                          </div>
                        )}
                      </div>

                      {/* Approve / Reject Controls */}
                      {ord.status === 'pending' && (
                        <div className="flex flex-col sm:flex-row gap-2 self-start md:self-center">
                          {rejectingOrderId === ord.id ? (
                            <div className="flex flex-col gap-2 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border">
                              <input
                                type="text"
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                placeholder="রিজেক্ট করার কারণ..."
                                className="px-3 py-2 text-xs rounded-lg border outline-hidden text-slate-800 dark:text-white"
                              />
                              <div className="flex gap-1.5 justify-end">
                                <button
                                  type="button"
                                  onClick={() => setRejectingOrderId(null)}
                                  className="px-2 py-1 text-[10px] text-slate-500 font-bold"
                                >
                                  বাতিল
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOrderReject(ord.id)}
                                  className="px-3 py-1 bg-red-600 text-white font-extrabold text-[10px] rounded-md"
                                >
                                  রিজেক্ট নিশ্চিত
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <button
                                onClick={() => handleOrderApprove(ord.id)}
                                disabled={orderActionLoading === ord.id}
                                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <Check className="h-4 w-4" />
                                <span>অনুমোদন করুন (Approve)</span>
                              </button>
                              
                              <button
                                onClick={() => setRejectingOrderId(ord.id)}
                                className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/20 dark:text-red-400 text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <X className="h-4 w-4" />
                                <span>বাতিল করুন (Reject)</span>
                              </button>
                            </>
                          )}
                        </div>
                      )}

                      {/* WhatsApp manual/automatic resend controls for approved orders */}
                      {ord.status === 'approved' && (
                        <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row gap-2 self-start md:self-center">
                          <button
                            type="button"
                            onClick={() => handleManualWhatsAppOpen(ord)}
                            className="px-4 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500 text-emerald-600 hover:text-white dark:bg-emerald-500/20 dark:text-emerald-400 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-emerald-500/20"
                            title="গ্রাহকের হোয়াটসঅ্যাপে ম্যানুয়ালি মেসেজ পাঠান (মেসেজ প্রাক-প্রস্তুত থাকবে)"
                          >
                            <MessageCircle className="h-4 w-4" />
                            <span>হোয়াটসঅ্যাপ ম্যানুয়াল</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleResendWhatsApp(ord.id)}
                            disabled={waResendLoading === ord.id}
                            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-300 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-slate-250/20"
                            title="এপিআই গেটওয়ের মাধ্যমে স্বয়ংক্রিয় মেসেজটি পুনরায় পাঠান"
                          >
                            <RefreshCw className={`h-4 w-4 ${waResendLoading === ord.id ? 'animate-spin' : ''}`} />
                            <span>এপিআই রি-সেন্ড</span>
                          </button>
                        </div>
                      )}

                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* Sub-tab 4: Customers directory */}
          {activeTab === 'customers' && (
            <div className="space-y-6 animate-fade-in" id="admin-subtab-customers">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">হাট বাজার রেজিস্টার্ড গ্রাহক ডাটাবেজ</h2>
              
              <div className="overflow-x-auto border rounded-2xl bg-slate-50/50 dark:bg-slate-900/35 border-slate-100 dark:border-slate-800">
                <table className="min-w-full text-xs text-left" id="admin-customers-table">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="px-6 py-4">গ্রাহকের নাম</th>
                      <th className="px-6 py-4">মোবাইল ও হোয়াটসঅ্যাপ</th>
                      <th className="px-6 py-4">ইমেইল</th>
                      <th className="px-6 py-4">মোট কেনাকাটার পরিমাণ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                    {customersList.map((cust, i) => (
                      <tr key={i} className="hover:bg-slate-100/40 dark:hover:bg-slate-800/40 transition-all font-medium">
                        <td className="px-6 py-4 font-bold">{cust.name}</td>
                        <td className="px-6 py-4 font-mono">
                          <div>মোবাইল: {cust.phone}</div>
                          {cust.whatsapp && cust.whatsapp !== cust.phone && (
                            <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">WA: {cust.whatsapp}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 font-mono">{cust.email}</td>
                        <td className="px-6 py-4 font-bold text-rose-600 dark:text-rose-400">৳{cust.totalBought}</td>
                      </tr>
                    ))}
                    {customersList.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                          গ্রাহক ডাটা খালি রয়েছে।
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Sub-tab 5: Coupons management */}
          {activeTab === 'coupons' && (
            <div className="space-y-8 animate-fade-in" id="admin-subtab-coupons">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                
                {/* Coupon creation form */}
                <div className="p-5 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
                  <h3 className="text-base font-black text-slate-950 dark:text-white">নতুন কুপন কোড তৈরি করুন</h3>
                  
                  <form onSubmit={handleCouponSubmit} className="space-y-4" id="admin-coupon-crud-form">
                    
                    {/* Code */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-400">কুপন কোড (ইংল্যান্ড অক্ষর)</label>
                      <input
                        type="text"
                        required
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="যেমন: SPECIAL30"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-black text-slate-800 dark:text-white outline-hidden focus:border-rose-500 transition-all uppercase"
                      />
                    </div>

                    {/* Discount Type */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">ডিসকাউন্ট টাইপ</label>
                      <div className="flex gap-4 pt-1">
                        <label className="text-xs font-bold flex items-center gap-1 text-slate-700 dark:text-slate-300">
                          <input
                            type="radio"
                            checked={couponType === 'percentage'}
                            onChange={() => setCouponType('percentage')}
                          />
                          <span>শতকরা (%) ছাড়</span>
                        </label>
                        <label className="text-xs font-bold flex items-center gap-1 text-slate-700 dark:text-slate-300">
                          <input
                            type="radio"
                            checked={couponType === 'fixed'}
                            onChange={() => setCouponType('fixed')}
                          />
                          <span>নির্দিষ্ট পরিমাণ (৳) ছাড়</span>
                        </label>
                      </div>
                    </div>

                    {/* Discount Value */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-400">ছাড়ের পরিমাণ (Discount Value)</label>
                      <input
                        type="number"
                        required
                        value={couponVal}
                        onChange={(e) => setCouponVal(Number(e.target.value))}
                        placeholder="যেমন: ২০"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-bold text-slate-800 dark:text-white outline-hidden focus:border-rose-500 transition-all"
                      />
                    </div>

                    {/* Min purchase requirement */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-400">ন্যূনতম অর্ডারের পরিমাণ (টাকা) - অপশনাল</label>
                      <input
                        type="number"
                        value={couponMin || ''}
                        onChange={(e) => setCouponMin(e.target.value ? Number(e.target.value) : undefined)}
                        placeholder="যেমন: ১০০"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-bold text-slate-800 dark:text-white outline-hidden focus:border-rose-500 transition-all"
                      />
                    </div>

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={couponActionLoading}
                      className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {couponActionLoading && <RefreshCw className="h-4.5 w-4.5 animate-spin" />}
                      <span>কুপন তৈরি করুন</span>
                    </button>

                  </form>
                </div>

                {/* Coupons list */}
                <div className="space-y-4">
                  <h3 className="text-base font-black text-slate-950 dark:text-white">বিদ্যমান কুপন সমূহ</h3>
                  
                  <div className="space-y-3" id="admin-coupons-list">
                    {coupons.map((c) => (
                      <div 
                        key={c.id} 
                        className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border flex justify-between items-center"
                      >
                        <div className="space-y-1">
                          <span className="px-2.5 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl text-xs font-black tracking-widest uppercase font-mono">
                            {c.code}
                          </span>
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 pt-1">
                            ডিসকাউন্ট: <strong>{c.discountType === 'percentage' ? c.discountValue + '%' : '৳' + c.discountValue}</strong>
                          </p>
                          {c.minPurchase && (
                            <p className="text-[10px] text-slate-400">ন্যূনতম অর্ডার: ৳{c.minPurchase}</p>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCouponToggle(c.id)}
                            className={`px-3 py-1.5 rounded-xl text-[10px] font-black tracking-wider border transition-all ${
                              c.isActive
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600'
                                : 'bg-slate-100 border-slate-200 text-slate-500'
                            }`}
                          >
                            {c.isActive ? 'সচল (Active)' : 'অচল (Disabled)'}
                          </button>
                          
                          <button
                            onClick={() => handleCouponDelete(c.id)}
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* Sub-tab 6: Website Settings & Payments config */}
          {activeTab === 'settings' && (
            <div className="space-y-6 animate-fade-in" id="admin-subtab-settings">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white border-b pb-2">ওয়েবসাইট সেটিংস ও বিকাশ/নগদ গেটওয়ে কনফিগারেশন</h2>
              
              {settingsSuccess && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-600 dark:text-emerald-400 text-xs font-bold animate-pulse">
                  ✓ {settingsSuccess}
                </div>
              )}

              <form onSubmit={handleSettingsSubmit} className="space-y-6" id="admin-settings-config-form">
                
                {/* 1. Header logo upload */}
                <div className="space-y-4 p-5 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border">
                  <h3 className="text-sm font-black text-slate-950 dark:text-white uppercase tracking-wider">১. হেডার লোগো এবং ফেভিকন সেটিংস</h3>
                  
                  <div className="flex items-center gap-4">
                    <label className="px-4 py-2.5 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-rose-500 bg-slate-100 dark:bg-slate-900 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer flex items-center gap-1.5 transition-all">
                      <Upload className="h-4 w-4" />
                      <span>লোগো ছবি আপলোড করুন</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileChange(e, setSetLogo)}
                      />
                    </label>

                    {setLogo ? (
                      <div className="relative h-16 w-16 border rounded-xl overflow-hidden bg-white">
                        <img src={setLogo} alt="Logo" className="h-full w-full object-contain" referrerPolicy="no-referrer" />
                        <button
                          type="button"
                          onClick={handleDeleteSettingsLogo}
                          className="absolute top-0 right-0 p-1 bg-rose-600 text-white rounded-bl-lg hover:bg-rose-500"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 font-medium">কোনো কাস্টম লোগো আপলোড করা নেই। হেডার-ফুটারে ডিফল্ট আইকন দেখানো হবে।</p>
                    )}
                  </div>
                </div>

                {/* 2. Hero Banner Settings */}
                <div className="space-y-4 p-5 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border">
                  <h3 className="text-sm font-black text-slate-950 dark:text-white uppercase tracking-wider">২. হিরো ব্যানার সেটিংস</h3>
                  
                  <div className="space-y-3.5">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-400">ব্যানার মেইন টাইটেল</label>
                      <input
                        type="text"
                        required
                        value={setHeroTitle}
                        onChange={(e) => setSetHeroTitle(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white focus:border-rose-500 transition-all"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-400">ব্যানার সাব-টাইটেল (Subtitle)</label>
                      <textarea
                        required
                        rows={2}
                        value={setHeroSubtitle}
                        onChange={(e) => setSetHeroSubtitle(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white focus:border-rose-500 transition-all resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-400">কল-টু-অ্যাকশন বাটন টেক্সট</label>
                        <input
                          type="text"
                          required
                          value={setHeroBtn}
                          onChange={(e) => setSetHeroBtn(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white focus:border-rose-500 transition-all"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">হিরো ব্যানার ছবি (অপশনাল)</label>
                        <div className="flex gap-2 items-center">
                          <label className="px-3 py-2 bg-slate-200 dark:bg-slate-800 text-[10px] font-black rounded-lg cursor-pointer transition-all hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center gap-1">
                            <Upload className="h-3 w-3" />
                            <span>আপলোড</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleFileChange(e, setSetHeroImg)}
                            />
                          </label>
                          {setHeroImg ? (
                            <div className="relative h-10 w-10 border rounded-lg overflow-hidden bg-slate-950">
                              <img src={setHeroImg} alt="" className="h-full w-full object-cover" />
                              <button type="button" onClick={() => setSetHeroImg('')} className="absolute top-0 right-0 p-0.5 bg-red-600 text-white rounded-bl-sm">
                                <X className="h-2 w-2" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400">ডিফল্ট অ্যানিমেটেড ব্যাকগ্রাউন্ড চলছে</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. bKash and Nagad payment gateway configuration */}
                <div className="space-y-4 p-5 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border" id="admin-payments-config">
                  <h3 className="text-sm font-black text-slate-950 dark:text-white uppercase tracking-wider">৩. বিকাশ এবং নগদ পেমেন্ট গেটওয়ে কনফিগারেশন</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* bKash configuration box */}
                    <div className="p-4 rounded-2xl border border-rose-500/20 bg-rose-500/5 space-y-4">
                      <div className="flex items-center gap-2 border-b pb-2 border-rose-500/10">
                        <div className="px-3 py-1 bg-[#E2136E] text-white font-black text-[10px] rounded-lg">বিকাশ</div>
                        <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">বিকাশ Personal ওয়ালেট সেটিংস</h4>
                      </div>

                      {/* Number */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-400">বিকাশ নম্বর</label>
                        <input
                          type="text"
                          required
                          value={setBkashNumber}
                          onChange={(e) => setSetBkashNumber(e.target.value)}
                          className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-black font-mono tracking-wider text-rose-600 focus:border-rose-500 transition-all"
                        />
                      </div>

                      {/* Custom Logo */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 block">বিকাশ কাস্টম লোগো (অপশনাল)</label>
                        <div className="flex gap-2 items-center">
                          <label className="px-3 py-1.5 bg-white dark:bg-slate-900 border text-[10px] font-bold rounded-lg cursor-pointer flex items-center gap-1 shadow-xs">
                            <Upload className="h-3 w-3" />
                            <span>আপলোড</span>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, setSetBkashLogo)} />
                          </label>
                          {setBkashLogo ? (
                            <div className="relative h-9 w-12 border bg-white rounded-lg p-1">
                              <img src={setBkashLogo} alt="" className="h-full w-full object-contain" />
                              <button type="button" onClick={handleDeleteBkashLogo} className="absolute -top-1 -right-1 p-0.5 bg-red-600 text-white rounded-full">
                                <X className="h-2 w-2" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-medium">অফিসিয়াল ব্যাকআপ লোগো সক্রিয়</span>
                          )}
                        </div>
                      </div>

                      {/* QR Code */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 block">বিকাশ QR কোড ছবি (QR Code Upload)</label>
                        <div className="flex gap-2 items-center">
                          <label className="px-3 py-1.5 bg-white dark:bg-slate-900 border text-[10px] font-bold rounded-lg cursor-pointer flex items-center gap-1 shadow-xs">
                            <Upload className="h-3 w-3" />
                            <span>আপলোড</span>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, setSetBkashQr)} />
                          </label>
                          {setBkashQr ? (
                            <div className="relative h-10 w-10 border bg-white rounded-lg p-0.5">
                              <img src={setBkashQr} alt="" className="h-full w-full object-cover" />
                              <button type="button" onClick={handleDeleteBkashQr} className="absolute -top-1 -right-1 p-0.5 bg-red-600 text-white rounded-full">
                                <X className="h-2 w-2" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-medium">ডিফল্ট মক-কোড জেনারেটর সক্রিয়</span>
                          )}
                        </div>
                      </div>

                    </div>

                    {/* Nagad configuration box */}
                    <div className="p-4 rounded-2xl border border-orange-500/20 bg-orange-500/5 space-y-4">
                      <div className="flex items-center gap-2 border-b pb-2 border-orange-500/10">
                        <div className="px-3 py-1 bg-[#F47321] text-white font-black text-[10px] rounded-lg">নগদ</div>
                        <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">নগদ Personal ওয়ালেট সেটিংস</h4>
                      </div>

                      {/* Number */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 dark:text-slate-400">নগদ নম্বর</label>
                        <input
                          type="text"
                          required
                          value={setNagadNumber}
                          onChange={(e) => setSetNagadNumber(e.target.value)}
                          className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-black font-mono tracking-wider text-orange-600 focus:border-rose-500 transition-all"
                        />
                      </div>

                      {/* Custom Logo */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 block">নগদ কাস্টম লোগো (অপショナル)</label>
                        <div className="flex gap-2 items-center">
                          <label className="px-3 py-1.5 bg-white dark:bg-slate-900 border text-[10px] font-bold rounded-lg cursor-pointer flex items-center gap-1 shadow-xs">
                            <Upload className="h-3 w-3" />
                            <span>আপলোড</span>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, setSetNagadLogo)} />
                          </label>
                          {setNagadLogo ? (
                            <div className="relative h-9 w-12 border bg-white rounded-lg p-1">
                              <img src={setNagadLogo} alt="" className="h-full w-full object-contain" />
                              <button type="button" onClick={handleDeleteNagadLogo} className="absolute -top-1 -right-1 p-0.5 bg-red-600 text-white rounded-full">
                                <X className="h-2 w-2" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-medium">অফিসিয়াল ব্যাকআপ লোগো সক্রিয়</span>
                          )}
                        </div>
                      </div>

                      {/* QR Code */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 block">নগদ QR কোড ছবি (QR Code Upload)</label>
                        <div className="flex gap-2 items-center">
                          <label className="px-3 py-1.5 bg-white dark:bg-slate-900 border text-[10px] font-bold rounded-lg cursor-pointer flex items-center gap-1 shadow-xs">
                            <Upload className="h-3 w-3" />
                            <span>আপলোড</span>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, setSetNagadQr)} />
                          </label>
                          {setNagadQr ? (
                            <div className="relative h-10 w-10 border bg-white rounded-lg p-0.5">
                              <img src={setNagadQr} alt="" className="h-full w-full object-cover" />
                              <button type="button" onClick={handleDeleteNagadQr} className="absolute -top-1 -right-1 p-0.5 bg-red-600 text-white rounded-full">
                                <X className="h-2 w-2" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-medium">ডিফল্ট মক-কোড জেনারেটর সক্রিয়</span>
                          )}
                        </div>
                      </div>

                    </div>

                  </div>
                </div>

                {/* 4. Contact Information Settings */}
                <div className="space-y-4 p-5 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border" id="admin-contact-config">
                  <h3 className="text-sm font-black text-slate-950 dark:text-white uppercase tracking-wider">৪. কন্টাক্ট ইনফরমেশন ও সোশ্যাল লিংকস সেটিংস</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-400">অফিস ঠিকানা (ডিফল্ট: ঢাকা, গাজীপুর)</label>
                      <input
                        type="text"
                        required
                        value={setAddress}
                        onChange={(e) => setSetAddress(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white focus:border-rose-500 transition-all"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-400">যোগাযোগ ফোন নম্বর</label>
                      <input
                        type="text"
                        required
                        value={setPhone}
                        onChange={(e) => setSetPhone(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white focus:border-rose-500 transition-all"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-400">সাপোর্ট ইমেইল এড্রেস</label>
                      <input
                        type="email"
                        required
                        value={setEmailAddr}
                        onChange={(e) => setSetEmailAddr(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white focus:border-rose-500 transition-all"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-400">WhatsApp নম্বর (যেমন: 88017xxxxxxxx)</label>
                      <input
                        type="text"
                        required
                        value={setWhatsapp}
                        onChange={(e) => setSetWhatsapp(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white focus:border-rose-500 transition-all"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-400">Telegram গ্রুপ লিংক</label>
                      <input
                        type="url"
                        required
                        value={setTelegram}
                        onChange={(e) => setSetTelegram(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white focus:border-rose-500 transition-all"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-400">Facebook পেজ লিংক</label>
                      <input
                        type="url"
                        required
                        value={setFacebook}
                        onChange={(e) => setSetFacebook(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white focus:border-rose-500 transition-all"
                      />
                    </div>

                  </div>
                </div>

                {/* 5. WhatsApp Automation Settings */}
                <div className="space-y-4 p-5 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-rose-500/10" id="admin-whatsapp-config">
                  <div className="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800/60">
                    <div>
                      <h3 className="text-sm font-black text-slate-950 dark:text-white uppercase tracking-wider flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-emerald-500 text-white text-[10px] font-black rounded-sm">অটোমেশন</span>
                        <span>৫. হোয়াটসঅ্যাপ অটোমেশন সেটিংস</span>
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">গ্রাহকের অর্ডার কনফর্ম হওয়ার সাথে সাথে স্বয়ংক্রিয়ভাবে প্রোডাক্ট লিঙ্ক ও অর্ডার হিস্টোরি পাঠানো হবে</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-400">সক্রিয় করুন:</span>
                      <button
                        type="button"
                        onClick={() => setWaAutomationEnabled(!waAutomationEnabled)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                          waAutomationEnabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            waAutomationEnabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {waAutomationEnabled && (
                    <div className="space-y-4 animate-fade-in">
                      
                      {/* Gateway Selector */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-600 dark:text-slate-400">হোয়াটসঅ্যাপ গেটওয়ে টাইপ</label>
                          <select
                            value={waGatewayType}
                            onChange={(e) => setWaGatewayType(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white focus:border-rose-500 transition-all focus:outline-hidden"
                          >
                            <option value="generic">জেনেরিক ওয়েব হুক / সিমুলেটেড (Generic API/Simulated)</option>
                            <option value="ultramsg">Ultramsg API Gateway</option>
                            <option value="greenapi">Green API Gateway</option>
                            <option value="none">নিষ্ক্রিয় (None)</option>
                          </select>
                        </div>

                        {/* Conditional Help description */}
                        <div className="p-3.5 bg-rose-500/5 rounded-xl border border-rose-500/10 flex items-center">
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                            {waGatewayType === 'ultramsg' && 'Ultramsg ব্যবহার করলে আপনার Instance ID এবং Token দিন। এটি ব্যবহার করা খুবই সহজ এবং দ্রুত কাজ করে।'}
                            {waGatewayType === 'greenapi' && 'Green API ব্যবহার করলে আপনার Instance ID (যেমন: 1101xxxxxx) এবং API Token দিন।'}
                            {waGatewayType === 'generic' && 'যদি আপনার নিজস্ব কাস্টম হোয়াটসঅ্যাপ এপিআই বা ওয়েব হুক ইউআরএল থাকে তবে তা দিতে পারেন, নতুবা এটি লোকাল কনসোলে সিমুলেট হবে।'}
                            {waGatewayType === 'none' && 'স্বয়ংক্রিয় হোয়াটসঅ্যাপ ডেলিভারি সম্পূর্ণ নিষ্ক্রিয় থাকবে।'}
                          </p>
                        </div>
                      </div>

                      {/* Gateway credentials */}
                      {(waGatewayType === 'ultramsg' || waGatewayType === 'greenapi') && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-600 dark:text-slate-400">Instance ID (ইনস্ট্যান্স আইডি)</label>
                            <input
                              type="text"
                              placeholder="e.g. instance123456"
                              value={waInstanceId}
                              onChange={(e) => setWaInstanceId(e.target.value)}
                              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white focus:border-rose-500 transition-all"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-600 dark:text-slate-400">API Token / Key (এপিআই টোকেন)</label>
                            <input
                              type="text"
                              placeholder="e.g. abcd1234efgh5678"
                              value={waToken}
                              onChange={(e) => setWaToken(e.target.value)}
                              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white focus:border-rose-500 transition-all"
                            />
                          </div>
                        </div>
                      )}

                      {/* Generic Webhook Url */}
                      {waGatewayType === 'generic' && (
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-600 dark:text-slate-400">কাস্টম এপিআই বা ওয়েব হুক ইউআরএল (ঐচ্ছিক)</label>
                          <input
                            type="url"
                            placeholder="https://your-domain.com/api/send-message (ফাঁকা রাখলে সিমুলেশন মোডে কাজ করবে)"
                            value={waGenericUrl}
                            onChange={(e) => setWaGenericUrl(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white focus:border-rose-500 transition-all"
                          />
                        </div>
                      )}

                      {/* Custom Message Template */}
                      <div className="space-y-1.5">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                          <label className="text-xs font-bold text-slate-600 dark:text-slate-400">মেসেজ টেমপ্লেট</label>
                          <span className="text-[10px] text-rose-500 font-bold font-mono">প্লেসহোল্ডারস: {"{customerName}"}, {"{orderId}"}, {"{productName}"}, {"{amountPaid}"}, {"{productData}"}, {"{orderHistory}"}</span>
                        </div>
                        <textarea
                          rows={6}
                          value={waCustomMessageTemplate}
                          onChange={(e) => setWaCustomMessageTemplate(e.target.value)}
                          placeholder="প্রিয় {customerName}, আপনার অর্ডার {orderId} ভেরিফাই হয়েছে।"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-white focus:border-rose-500 transition-all font-sans leading-relaxed"
                        />
                      </div>

                    </div>
                  )}
                </div>

                {/* Submit settings button */}
                <button
                  type="submit"
                  disabled={settingsLoading}
                  className="w-full py-4 rounded-2xl bg-slate-950 hover:bg-slate-900 text-white font-black text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer"
                  id="admin-settings-submit-btn"
                >
                  {settingsLoading && <RefreshCw className="h-4 w-4 animate-spin" />}
                  <span>সেটিংস পরিবর্তনসমূহ সংরক্ষণ করুন</span>
                </button>

              </form>
            </div>
          )}

        </div>

      </div>

      {/* Custom Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[9999] max-w-sm w-full p-4 rounded-2xl shadow-2xl border flex items-start gap-3 animate-fade-in bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850">
          <div className={`p-1.5 rounded-xl ${
            toast.type === 'success' ? 'bg-emerald-500/10 text-emerald-600' :
            toast.type === 'error' ? 'bg-rose-500/10 text-rose-600' : 'bg-blue-500/10 text-blue-600'
          }`}>
            {toast.type === 'success' ? <Check className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold text-slate-850 dark:text-slate-100">{toast.message}</p>
          </div>
          <button type="button" onClick={() => setToast(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Custom Confirm Modal */}
      {confirmModal && confirmModal.show && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setConfirmModal(null)} />
          {/* Box */}
          <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl z-10">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-rose-500/10 text-rose-600 rounded-2xl">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <div className="space-y-1.5 flex-1">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{confirmModal.title}</h3>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-relaxed">{confirmModal.message}</p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 mt-6 border-t pt-4 border-slate-100 dark:border-slate-800/60">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/80 rounded-xl transition-all cursor-pointer"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal(null);
                }}
                className="px-4 py-2 text-xs font-extrabold text-white bg-rose-500 hover:bg-rose-600 rounded-xl transition-all shadow-lg shadow-rose-500/20 cursor-pointer"
              >
                নিশ্চিত করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
