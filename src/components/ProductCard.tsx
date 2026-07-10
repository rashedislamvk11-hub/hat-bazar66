import React, { useState } from 'react';
import { Heart, Share2, Star, ShoppingCart, Key, Download, Link as LinkIcon, AlertCircle } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  key?: string;
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
  onSelect: () => void;
  onBuyNow: () => void;
}

export default function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onSelect,
  onBuyNow,
}: ProductCardProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Copy the link
    const shareUrl = `${window.location.origin}?product=${product.id}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(err => {
      console.error('Could not copy text: ', err);
    });
  };

  const getCategoryTheme = (cat: string) => {
    const category = cat.toLowerCase();
    if (category.includes('ডিজাইন') || category.includes('গ্রাফিক্স') || category.includes('canva') || category.includes('design')) {
      return 'from-emerald-500 to-teal-600 text-teal-100';
    } else if (category.includes('বিনোদন') || category.includes('স্ট্রিমিং') || category.includes('netflix') || category.includes('entertainment')) {
      return 'from-rose-500 to-red-600 text-rose-100';
    } else if (category.includes('অপারেটিং') || category.includes('সফটওয়্যার') || category.includes('windows') || category.includes('os')) {
      return 'from-blue-500 to-indigo-600 text-blue-100';
    } else if (category.includes('এআই') || category.includes('gpt') || category.includes('ai') || category.includes('tools')) {
      return 'from-purple-500 to-violet-600 text-purple-100';
    }
    return 'from-slate-500 to-slate-700 text-slate-100';
  };

  const getProductTypeIcon = (type: string) => {
    switch (type) {
      case 'key':
        return <Key className="h-4 w-4" />;
      case 'file':
        return <Download className="h-4 w-4" />;
      case 'link':
        return <LinkIcon className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getProductTypeLabel = (type: string) => {
    switch (type) {
      case 'key':
        return 'লাইসেন্স কী';
      case 'file':
        return 'ফাইল ডাউনলোড';
      case 'link':
        return 'ইনভাইট লিঙ্ক';
      default:
        return 'ডিজিটাল অ্যাক্সেস';
    }
  };

  return (
    <div 
      className="group bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200/60 dark:border-slate-700/50 hover:border-rose-500/50 dark:hover:border-rose-500/50 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col cursor-pointer"
      onClick={onSelect}
      id={`product-card-${product.id}`}
    >
      {/* Product Image Section */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-900 flex items-center justify-center border-b border-slate-100 dark:border-slate-700">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            referrerPolicy="no-referrer"
            id={`product-img-${product.id}`}
          />
        ) : (
          /* High-quality styled dynamic SVG background depending on the category */
          <div className={`w-full h-full bg-gradient-to-br ${getCategoryTheme(product.category)} relative flex flex-col justify-between p-4`} id={`product-fallback-img-${product.id}`}>
            <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            
            <div className="flex justify-between items-start z-10">
              <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-black/20 backdrop-blur-xs uppercase tracking-wider">
                {product.category}
              </span>
              <div className="p-1.5 rounded-lg bg-black/20 backdrop-blur-xs">
                {getProductTypeIcon(product.productType)}
              </div>
            </div>

            <div className="z-10 flex flex-col">
              <span className="text-[10px] font-mono opacity-80 uppercase tracking-widest">{getProductTypeLabel(product.productType)}</span>
              <span className="text-sm font-black tracking-tight line-clamp-1 mt-0.5">{product.name.split('(')[0]}</span>
            </div>
          </div>
        )}

        {/* Floating Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist();
          }}
          className={`absolute top-3 left-3 p-2.5 rounded-full backdrop-blur-md transition-all duration-200 border shadow-xs ${
            isWishlisted
              ? 'bg-rose-500 border-rose-500 text-white'
              : 'bg-white/80 border-slate-200 text-slate-600 hover:text-rose-500 dark:bg-slate-800/80 dark:border-slate-700 dark:text-slate-300 dark:hover:text-rose-400'
          }`}
          id={`wishlist-btn-${product.id}`}
        >
          <Heart className={`h-4.5 w-4.5 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Floating Share Button */}
        <button
          onClick={handleShare}
          className="absolute top-3 right-3 p-2.5 rounded-full bg-white/80 backdrop-blur-md border border-slate-200 text-slate-600 hover:text-rose-500 dark:bg-slate-800/80 dark:border-slate-700 dark:text-slate-300 dark:hover:text-rose-400 transition-all duration-200 shadow-xs"
          title="শেয়ার করুন"
          id={`share-btn-${product.id}`}
        >
          <Share2 className="h-4.5 w-4.5" />
        </button>

        {/* Share Copied Toast overlay */}
        {copied && (
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-xs flex items-center justify-center text-white text-xs font-bold font-sans transition-all duration-300 animate-fade-in z-20">
            <span className="bg-rose-600 px-4 py-2 rounded-xl shadow-lg border border-rose-500 animate-bounce">
              লিঙ্ক কপি হয়েছে! 🔗
            </span>
          </div>
        )}
      </div>

      {/* Product Content Details */}
      <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between space-y-3 sm:space-y-4">
        <div className="space-y-1.5 sm:space-y-2">
          {/* Category */}
          <span className="text-[10px] sm:text-xs font-bold text-rose-500 dark:text-rose-400 uppercase tracking-wider">
            {product.category}
          </span>
          
          {/* Title */}
          <h3 className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-white line-clamp-1 group-hover:text-rose-500 dark:group-hover:text-rose-400 transition-colors duration-200" id={`product-title-${product.id}`}>
            {product.name}
          </h3>

          {/* Description */}
          <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed" id={`product-desc-${product.id}`}>
            {product.description}
          </p>

          {/* Ratings & Sales Info */}
          <div className="flex items-center justify-between text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-700/50">
            <div className="flex items-center gap-0.5 sm:gap-1">
              <Star className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-amber-400 text-amber-400" />
              <span className="font-bold text-slate-700 dark:text-slate-300">
                {product.averageRating > 0 ? product.averageRating : 'কোনো রিভিউ নেই'}
              </span>
              {product.reviews.length > 0 && (
                <span>({product.reviews.length})</span>
              )}
            </div>
            <div>
              <span>বিক্রি: <strong className="text-slate-600 dark:text-slate-300">{product.salesCount || 0}টি</strong></span>
            </div>
          </div>
        </div>

        {/* Pricing & CTA Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-0 pt-1.5">
          <div className="flex flex-col">
            {product.originalPrice && (
              <span className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 line-through">
                ৳{product.originalPrice}
              </span>
            )}
            <span className="text-base sm:text-xl font-black text-rose-600 dark:text-rose-400 leading-none">
              ৳{product.price}
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onBuyNow();
            }}
            className="w-full sm:w-auto px-3 py-2 sm:px-4 sm:py-2.5 rounded-lg sm:rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-extrabold text-[11px] sm:text-xs shadow-md shadow-rose-500/10 hover:shadow-lg hover:shadow-rose-500/20 active:scale-98 transition-all duration-200 flex items-center justify-center gap-1 cursor-pointer"
            id={`buy-now-btn-${product.id}`}
          >
            <ShoppingCart className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span>কিনুন</span>
          </button>
        </div>
      </div>
    </div>
  );
}
