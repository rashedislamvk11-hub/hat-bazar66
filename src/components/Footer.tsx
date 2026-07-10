import React from 'react';
import { ShoppingBag, MapPin, Phone, Mail, MessageSquare, Facebook, Send } from 'lucide-react';
import { WebsiteSettings } from '../types';

interface FooterProps {
  settings: WebsiteSettings;
  onViewChange: (view: 'home' | 'wishlist' | 'orders' | 'admin') => void;
}

export default function Footer({ settings, onViewChange }: FooterProps) {
  return (
    <footer className="bg-slate-950 text-slate-400 pt-16 pb-8 px-4 sm:px-6 lg:px-8 border-t border-slate-900 font-sans" id="website-footer">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-900">
        
        {/* Col 1: Logo & Brand */}
        <div className="md:col-span-4 space-y-4">
          <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => onViewChange('home')}>
            {settings.logo ? (
              <img 
                src={settings.logo} 
                alt="Hat Bazar Logo" 
                className="h-10 w-10 rounded-lg object-contain border border-rose-500/30"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-white shadow-md">
                <ShoppingBag className="h-5 w-5" />
              </div>
            )}
            <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-amber-400">
              Hat Bazar
            </span>
          </div>
          <p className="text-xs leading-relaxed max-w-sm">
            Hat Bazar হচ্ছে প্রফেশনাল ও জেনুইন ডিজিটাল গুডস মার্কেটপ্লেস। এখানে আপনি সেরা মূল্যে লাইসেন্স কী, প্রিমিয়াম মেম্বারশিপ ও প্রফেশনাল সফটওয়্যার অ্যাক্টিভেশন সাবস্ক্রিপশন পেতে পারেন।
          </p>
        </div>

        {/* Col 2: Quick Links */}
        <div className="md:col-span-3 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">সহজ লিংক</h3>
          <ul className="space-y-2 text-xs font-semibold">
            <li>
              <button onClick={() => onViewChange('home')} className="hover:text-rose-500 transition-colors cursor-pointer">
                হোম পেজ
              </button>
            </li>
            <li>
              <button onClick={() => onViewChange('wishlist')} className="hover:text-rose-500 transition-colors cursor-pointer">
                পছন্দের তালিকা
              </button>
            </li>
            <li>
              <button onClick={() => onViewChange('orders')} className="hover:text-rose-500 transition-colors cursor-pointer">
                অর্ডার স্ট্যাটাস চেক
              </button>
            </li>
            <li>
              <button onClick={() => onViewChange('admin')} className="hover:text-rose-500 transition-colors cursor-pointer">
                অ্যাডমিন লগইন
              </button>
            </li>
          </ul>
        </div>

        {/* Col 3: Contact Info */}
        <div className="md:col-span-5 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">যোগাযোগ করুন</h3>
          <ul className="space-y-3 text-xs font-medium">
            <li className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-rose-500 flex-shrink-0 mt-0.5" />
              <span>ঠিকানা: {settings.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-rose-500 flex-shrink-0" />
              <span>ফোন: {settings.phone}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-rose-500 flex-shrink-0" />
              <span>ইমেইল: {settings.email}</span>
            </li>
          </ul>
        </div>

      </div>

      {/* Footer Bottom part with Payment partners logo */}
      <div className="max-w-7xl mx-auto pt-8 flex flex-col md:flex-row justify-between items-center gap-6">
        
        {/* Copyright & Social links */}
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <p className="text-xs text-slate-500 font-medium">
            © {new Date().getFullYear()} Hat Bazar. সর্বস্বত্ব সংরক্ষিত।
          </p>
          <div className="flex gap-2">
            {settings.whatsapp && (
              <a
                href={`https://wa.me/${settings.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-emerald-600 hover:text-white transition-all text-slate-500"
                title="WhatsApp এ কথা বলুন"
              >
                <MessageSquare className="h-3.5 w-3.5" />
              </a>
            )}
            {settings.telegram && (
              <a
                href={settings.telegram}
                target="_blank"
                rel="noreferrer"
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-sky-500 hover:text-white transition-all text-slate-500"
                title="Telegram চ্যানেলে যুক্ত হোন"
              >
                <Send className="h-3.5 w-3.5" />
              </a>
            )}
            {settings.facebook && (
              <a
                href={settings.facebook}
                target="_blank"
                rel="noreferrer"
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-blue-600 hover:text-white transition-all text-slate-500"
                title="Facebook পেজে লাইক দিন"
              >
                <Facebook className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Payment Partners Display Section */}
        <div className="flex items-center gap-4 bg-slate-900/60 p-3 rounded-2xl border border-slate-900">
          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">আমাদের পেমেন্ট পার্টনার:</span>
          
          <div className="flex gap-3" id="footer-payment-badges">
            
            {/* bKash badge */}
            <div className="flex items-center gap-1.5 px-3 py-1 bg-rose-500/10 border border-rose-500/15 rounded-lg text-rose-400 text-xs font-black">
              {settings.bKashLogo ? (
                <img src={settings.bKashLogo} alt="bKash" className="h-4 object-contain rounded-sm" referrerPolicy="no-referrer" />
              ) : (
                <span className="h-2 w-2 rounded-full bg-[#E2136E]"></span>
              )}
              <span>বিকাশ</span>
            </div>

            {/* Nagad badge */}
            <div className="flex items-center gap-1.5 px-3 py-1 bg-orange-500/10 border border-orange-500/15 rounded-lg text-orange-400 text-xs font-black">
              {settings.nagadLogo ? (
                <img src={settings.nagadLogo} alt="Nagad" className="h-4 object-contain rounded-sm" referrerPolicy="no-referrer" />
              ) : (
                <span className="h-2 w-2 rounded-full bg-[#F47321]"></span>
              )}
              <span>নগদ</span>
            </div>

          </div>
        </div>

      </div>
    </footer>
  );
}
