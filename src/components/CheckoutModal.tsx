import React, { useState, useEffect } from 'react';
import { X, Copy, Check, ShoppingBag, Landmark, CreditCard, ShieldCheck, Ticket, RefreshCw } from 'lucide-react';
import { Product, WebsiteSettings, Coupon } from '../types';

interface CheckoutModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  settings: WebsiteSettings;
  onSubmitOrder: (orderData: {
    customerName: string;
    customerPhone: string;
    customerWhatsApp: string;
    customerEmail: string;
    paymentMethod: 'bKash' | 'Nagad';
    senderNumber: string;
    trxId: string;
    amountPaid: number;
    couponCode?: string;
    discountAmount?: number;
  }) => Promise<void>;
}

export default function CheckoutModal({
  product,
  isOpen,
  onClose,
  settings,
  onSubmitOrder,
}: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerWhatsApp, setCustomerWhatsApp] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [amountPaid, setAmountPaid] = useState<number>(product.price);
  const [couponCode, setCouponCode] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Re-calculate price if product or applied coupon changes
  const basePrice = product.price;
  const discount = appliedCoupon 
    ? (appliedCoupon.discountType === 'percentage' 
        ? Math.floor((basePrice * appliedCoupon.discountValue) / 100) 
        : appliedCoupon.discountValue)
    : 0;
  const finalPrice = Math.max(0, basePrice - discount);

  useEffect(() => {
    setAmountPaid(finalPrice);
  }, [finalPrice]);

  if (!isOpen) return null;

  const activeNumber = paymentMethod === 'bKash' ? settings.bKashNumber : settings.nagadNumber;
  const activeLogo = paymentMethod === 'bKash' ? settings.bKashLogo : settings.nagadLogo;
  const activeQr = paymentMethod === 'bKash' ? settings.bKashQrCode : settings.nagadQrCode;

  const handleCopyNumber = () => {
    navigator.clipboard.writeText(activeNumber).then(() => {
      setCopiedNumber(true);
      setTimeout(() => setCopiedNumber(false), 2000);
    });
  };

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    setIsApplyingCoupon(true);
    setCouponError('');
    setCouponSuccess('');

    try {
      const response = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode, amount: basePrice })
      });
      const data = await response.json();
      if (!response.ok) {
        setCouponError(data.message || 'কুপন ভ্যালিডেশন ব্যর্থ হয়েছে।');
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon(data.coupon);
        setCouponSuccess(`${data.message} (৳${data.coupon.discountType === 'percentage' ? data.coupon.discountValue + '%' : data.coupon.discountValue} ছাড়)`);
      }
    } catch (err) {
      setCouponError('সার্ভারে যোগাযোগ করতে সমস্যা হচ্ছে।');
      setAppliedCoupon(null);
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponSuccess('');
    setCouponError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!customerName || !customerPhone || !customerEmail || !senderNumber || !trxId || !amountPaid) {
      setSubmitError('দয়া করে সব তথ্য পূরণ করুন।');
      return;
    }

    if (amountPaid < finalPrice) {
      setSubmitError(`আপনি নির্ধারিত মূল্যের চেয়ে কম পেমেন্ট দিতে পারবেন না। ন্যূনতম ৳${finalPrice} দিতে হবে।`);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitOrder({
        customerName,
        customerPhone,
        customerWhatsApp: customerWhatsApp.trim() || customerPhone,
        customerEmail,
        paymentMethod,
        senderNumber,
        trxId,
        amountPaid: Number(amountPaid),
        couponCode: appliedCoupon?.code || undefined,
        discountAmount: discount || undefined,
      });
      onClose();
    } catch (err: any) {
      const errMsg = err instanceof Error ? err.message : String(err);
      try {
        // Check if error is JSON error from backend
        const parsed = JSON.parse(errMsg);
        setSubmitError(parsed.message || parsed.error || 'অর্ডার করতে সমস্যা হয়েছে।');
      } catch {
        setSubmitError(errMsg || 'Transaction ID ইতিমধ্যে ব্যবহার করা হয়েছে অথবা সার্ভার সমস্যা।');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-100 overflow-y-auto flex items-center justify-center p-4 sm:p-6" id="checkout-modal">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" onClick={onClose}></div>

      {/* Main card */}
      <div className="relative bg-white dark:bg-slate-800 rounded-3xl overflow-hidden max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-100 dark:border-slate-700 animate-scale-up z-10">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40">
          <div className="flex items-center gap-2">
            <Landmark className="h-5 w-5 text-rose-500" />
            <h2 className="text-lg font-black text-slate-950 dark:text-white">নিরাপদ পেমেন্ট ও অর্ডার প্রক্রিয়া</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-all cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable form body */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-6 flex-1">
          
          {/* Order Summary banner */}
          <div className="p-4 bg-rose-50/55 dark:bg-rose-950/10 rounded-2xl border border-rose-100 dark:border-rose-950/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-500 text-white rounded-xl">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">অর্ডার করা হচ্ছে:</p>
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white line-clamp-1">{product.name}</h3>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-400 dark:text-slate-500 block">মূল্য</span>
              <span className="text-lg font-black text-rose-600 dark:text-rose-400">৳{basePrice}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            
            {/* Left side: Customer information & coupon */}
            <div className="space-y-4">
              <h3 className="text-sm font-black text-slate-950 dark:text-white border-b pb-2 border-slate-100 dark:border-slate-700">১. আপনার তথ্য প্রদান করুন</h3>
              
              {/* Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400">আপনার নাম <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="যেমন: সাকিব হাসান"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm outline-hidden text-slate-800 dark:text-white font-semibold transition-all focus:border-rose-500"
                />
              </div>

              {/* Phone */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400">মোবাইল নম্বর <span className="text-rose-500">*</span></label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="যেমন: 017xxxxxxxx"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm outline-hidden text-slate-800 dark:text-white font-semibold transition-all focus:border-rose-500"
                />
              </div>

              {/* WhatsApp Number */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <span>হোয়াটসঅ্যাপ নম্বর <span className="text-xs text-slate-400 font-normal">(ঐচ্ছিক - ফাঁকা রাখলে মোবাইল নম্বরটি ব্যবহৃত হবে)</span></span>
                </label>
                <input
                  type="tel"
                  value={customerWhatsApp}
                  onChange={(e) => setCustomerWhatsApp(e.target.value)}
                  placeholder="যেমন: 017xxxxxxxx"
                  className="w-full px-4 py-2.5 rounded-xl border border-emerald-300 dark:border-emerald-800 dark:bg-slate-900 text-sm outline-hidden text-slate-800 dark:text-white font-semibold transition-all focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-emerald-50/20"
                />
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">✓ পেমেন্ট কনফার্ম করার সাথে সাথে এই হোয়াটসঅ্যাপ নম্বরে স্বয়ংক্রিয়ভাবে ডিজিটাল প্রোডাক্ট পৌঁছে যাবে।</p>
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400">ইমেইল ঠিকানা <span className="text-rose-500">*</span></label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="যেমন: example@gmail.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm outline-hidden text-slate-800 dark:text-white font-semibold transition-all focus:border-rose-500"
                />
                <p className="text-[10px] text-slate-400">এই ইমেইলে আপনার প্রোডাক্টের ডিজিটাল ডেলিভারি (লাইসেন্স বা লিঙ্ক) পাঠানো হতে পারে।</p>
              </div>

              {/* Coupon section */}
              <div className="pt-2">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block mb-1">কুপন কোড (যদি থাকে)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    disabled={appliedCoupon !== null}
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="যেমন: HAT20"
                    className="flex-1 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm outline-hidden text-slate-800 dark:text-white font-bold transition-all focus:border-rose-500 uppercase disabled:opacity-50"
                  />
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/20 dark:text-red-400 text-xs font-extrabold transition-all cursor-pointer"
                    >
                      মুছুন
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={isApplyingCoupon || !couponCode}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 text-white text-xs font-extrabold transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1"
                    >
                      {isApplyingCoupon && <RefreshCw className="h-3 w-3 animate-spin" />}
                      <span>প্রয়োগ</span>
                    </button>
                  )}
                </div>
                {couponError && <p className="text-xs text-red-500 font-semibold mt-1">✕ {couponError}</p>}
                {couponSuccess && <p className="text-xs text-emerald-600 font-semibold mt-1">✓ {couponSuccess}</p>}
              </div>

              {/* Bill Details */}
              <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-1.5 text-xs font-medium">
                <div className="flex justify-between">
                  <span className="text-slate-500">মূল দাম:</span>
                  <span className="text-slate-800 dark:text-slate-200">৳{basePrice}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>কুপন ডিসকাউন্ট:</span>
                    <span>- ৳{discount}</span>
                  </div>
                )}
                <hr className="border-slate-200 dark:border-slate-700" />
                <div className="flex justify-between text-sm font-black">
                  <span className="text-slate-800 dark:text-slate-100">সর্বমোট প্রদেয় মূল্য:</span>
                  <span className="text-rose-600 dark:text-rose-400 text-lg">৳{finalPrice}</span>
                </div>
              </div>

            </div>

            {/* Right side: Payment method, Number copy, QR, Trx verification */}
            <div className="space-y-4">
              <h3 className="text-sm font-black text-slate-950 dark:text-white border-b pb-2 border-slate-100 dark:border-slate-700">২. বিকাশ বা নগদ পেমেন্ট করুন</h3>
              
              {/* Payment selection cards */}
              <div className="grid grid-cols-2 gap-3" id="payment-methods-selector">
                {/* bKash Card */}
                <div
                  onClick={() => {
                    setPaymentMethod('bKash');
                    setSubmitError('');
                  }}
                  className={`relative p-3 rounded-2xl border cursor-pointer transition-all flex flex-col items-center justify-center text-center select-none ${
                    paymentMethod === 'bKash'
                      ? 'bg-rose-500/10 border-rose-500 text-rose-600 dark:border-rose-500 dark:text-rose-400 ring-1 ring-rose-500'
                      : 'bg-white border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 text-slate-500'
                  }`}
                  id="checkout-payment-bkash"
                >
                  {activeLogo && paymentMethod === 'bKash' ? (
                    <img src={activeLogo} alt="bKash" className="h-8 object-contain mb-1.5 rounded-sm" referrerPolicy="no-referrer" />
                  ) : (
                    // Elegant Premium Vector bKash Branding Representative
                    <div className="h-8 px-4 bg-[#E2136E] text-white flex items-center justify-center rounded-lg text-xs font-black tracking-tight mb-1.5 shadow-sm">
                      বিকাশ
                    </div>
                  )}
                  <span className="text-xs font-extrabold font-sans">বিকাশ Personal</span>
                </div>

                {/* Nagad Card */}
                <div
                  onClick={() => {
                    setPaymentMethod('Nagad');
                    setSubmitError('');
                  }}
                  className={`relative p-3 rounded-2xl border cursor-pointer transition-all flex flex-col items-center justify-center text-center select-none ${
                    paymentMethod === 'Nagad'
                      ? 'bg-orange-500/10 border-orange-500 text-orange-600 dark:border-orange-500 dark:text-orange-400 ring-1 ring-orange-500'
                      : 'bg-white border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 text-slate-500'
                  }`}
                  id="checkout-payment-nagad"
                >
                  {activeLogo && paymentMethod === 'Nagad' ? (
                    <img src={activeLogo} alt="Nagad" className="h-8 object-contain mb-1.5 rounded-sm" referrerPolicy="no-referrer" />
                  ) : (
                    // Elegant Premium Vector Nagad Branding Representative
                    <div className="h-8 px-4 bg-[#F47321] text-white flex items-center justify-center rounded-lg text-xs font-black tracking-tight mb-1.5 shadow-sm">
                      নগদ
                    </div>
                  )}
                  <span className="text-xs font-extrabold font-sans">নগদ Personal</span>
                </div>
              </div>

              {/* Active Number Display Box */}
              <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800 text-center space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">এই নম্বরে সেন্ড মানি (Send Money) করুন:</p>
                
                {/* Large Bold Red Number */}
                <div className="py-2 px-4 bg-red-500/10 rounded-2xl inline-flex items-center gap-2 border border-red-500/20 shadow-xs">
                  <span className="text-red-600 dark:text-red-400 font-black text-2xl tracking-wider font-mono">
                    {activeNumber}
                  </span>
                  
                  {/* Copy Button */}
                  <button
                    type="button"
                    onClick={handleCopyNumber}
                    className={`p-1.5 rounded-lg transition-all border ${
                      copiedNumber 
                        ? 'bg-emerald-500 border-emerald-500 text-white' 
                        : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                    title="নম্বর কপি করুন"
                    id="copy-number-btn"
                  >
                    {copiedNumber ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
                {copiedNumber && <p className="text-[10px] text-emerald-600 font-bold">নম্বরটি ক্লিপবোর্ডে কপি করা হয়েছে!</p>}
              </div>

              {/* QR Code section */}
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-700 p-4 rounded-2xl space-y-1 bg-white dark:bg-slate-900">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">অথবা, QR কোড স্ক্যান করুন:</span>
                {activeQr ? (
                  <img src={activeQr} alt="QR Code" className="w-36 h-36 object-contain rounded-lg border border-slate-100 dark:border-slate-800 mt-1.5" referrerPolicy="no-referrer" />
                ) : (
                  // Placeholder high quality custom SVG vector QR mock
                  <div className="w-32 h-32 bg-slate-50 dark:bg-slate-800 rounded-xl p-2 border border-slate-100 dark:border-slate-700 flex flex-col justify-between items-center select-none relative group mt-1.5">
                    <div className="grid grid-cols-4 gap-1.5 w-full h-full opacity-65">
                      {[...Array(16)].map((_, i) => (
                        <div 
                          key={i} 
                          className={`rounded-sm ${(i % 3 === 0 || i % 4 === 1 || i === 0 || i === 15) ? 'bg-slate-900 dark:bg-white' : 'bg-transparent'}`}
                        ></div>
                      ))}
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="p-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 shadow-md">
                        <Landmark className="h-6 w-6 text-rose-500" />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Verification form */}
              <div className="space-y-3.5 pt-1">
                <h3 className="text-xs font-black text-slate-950 dark:text-white border-b pb-1 border-slate-100 dark:border-slate-700 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-rose-500" />
                  <span>৩. পেমেন্ট যাচাইকরণ (Payment Verification)</span>
                </h3>

                {/* Sender Number */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400">যে নম্বর থেকে পেমেন্ট করেছেন <span className="text-rose-500">*</span></label>
                  <input
                    type="tel"
                    required
                    value={senderNumber}
                    onChange={(e) => setSenderNumber(e.target.value)}
                    placeholder="যেমন: 017xxxxxxxx"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm outline-hidden text-slate-800 dark:text-white font-semibold transition-all focus:border-rose-500"
                  />
                </div>

                {/* TrxID */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400">Transaction ID (TrxID) <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value)}
                    placeholder="যেমন: BKB76TRX98"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm outline-hidden text-slate-800 dark:text-white font-black font-mono tracking-widest transition-all focus:border-rose-500 uppercase"
                  />
                  <p className="text-[10px] text-slate-400">পেমেন্ট সফল হওয়ার পর আপনার মোবাইলে আসা ফিরতি মেসেজ থেকে TrxID দিন।</p>
                </div>

                {/* Amount field */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400">পেমেন্টের পরিমাণ (টাকা) <span className="text-rose-500">*</span></label>
                  <input
                    type="number"
                    required
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(Number(e.target.value))}
                    placeholder="যেমন: 299"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 text-sm outline-hidden text-slate-800 dark:text-white font-bold transition-all focus:border-rose-500"
                  />
                </div>
              </div>

            </div>

          </form>

          {/* Error messages if any */}
          {submitError && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-600 dark:text-rose-400 text-xs font-bold" id="checkout-submit-error">
              ✕ {submitError}
            </div>
          )}

        </div>

        {/* Footer actions */}
        <div className="p-5 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-3 rounded-xl border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs transition-all cursor-pointer"
          >
            বাতিল করুন
          </button>
          
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-black text-xs shadow-md shadow-rose-500/10 active:scale-98 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            id="checkout-confirm-btn"
          >
            {isSubmitting && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
            <span>অর্ডার নিশ্চিত করুন (Confirm Order)</span>
          </button>
        </div>

      </div>
    </div>
  );
}
