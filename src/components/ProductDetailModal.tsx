import React, { useState } from 'react';
import { X, Star, Heart, Share2, ShoppingCart, MessageSquare, Send, Calendar, CheckCircle2 } from 'lucide-react';
import { Product, Review } from '../types';

interface ProductDetailModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
  onBuyNow: () => void;
  onAddReview: (reviewerName: string, rating: number, comment: string) => Promise<void>;
}

export default function ProductDetailModal({
  product,
  isOpen,
  onClose,
  isWishlisted,
  onToggleWishlist,
  onBuyNow,
  onAddReview,
}: ProductDetailModalProps) {
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  if (!isOpen) return null;

  const handleShare = () => {
    const shareUrl = `${window.location.origin}?product=${product.id}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    });
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName || !reviewComment) return;

    setIsSubmitting(true);
    try {
      await onAddReview(reviewName, reviewRating, reviewComment);
      setReviewName('');
      setReviewRating(5);
      setReviewComment('');
      setReviewSuccess(true);
      setTimeout(() => setReviewSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-100 overflow-y-auto flex items-center justify-center p-4 sm:p-6" id="product-detail-modal">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      ></div>

      {/* Modal Card wrapper */}
      <div className="relative bg-white dark:bg-slate-800 rounded-3xl overflow-hidden max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-100 dark:border-slate-700 animate-scale-up z-10">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center p-5 border-b border-slate-100 dark:border-slate-700">
          <span className="text-xs font-bold text-rose-500 uppercase tracking-widest bg-rose-500/10 px-3 py-1 rounded-full">
            {product.category}
          </span>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-all cursor-pointer"
            id="close-detail-modal"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-8 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            
            {/* Left Product Image Visualization */}
            <div className="md:col-span-5 relative aspect-video md:aspect-square bg-slate-50 dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-700 flex items-center justify-center p-4">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover rounded-xl"
                  referrerPolicy="no-referrer"
                  id="detail-modal-image"
                />
              ) : (
                <div className="w-full h-full rounded-xl bg-gradient-to-tr from-slate-950 via-slate-900 to-rose-950 relative flex flex-col justify-center items-center text-center p-6 border border-rose-500/15">
                  <div className="absolute top-2 right-2 w-20 h-20 bg-rose-500/10 rounded-full blur-2xl"></div>
                  <ShoppingCart className="h-14 w-14 text-rose-500 animate-pulse mb-3" />
                  <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">{product.category}</span>
                  <span className="text-base font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-200 mt-2">{product.name}</span>
                </div>
              )}
            </div>

            {/* Right Product Buy info */}
            <div className="md:col-span-7 space-y-5" id="detail-modal-info">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white leading-tight">
                {product.name}
              </h2>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  <span className="font-bold text-amber-600 dark:text-amber-400 text-sm">
                    {product.averageRating > 0 ? product.averageRating : 'নতুন'}
                  </span>
                </div>
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  বিক্রি হয়েছে: <strong>{product.salesCount}টি</strong>
                </span>
              </div>

              {/* Pricing section */}
              <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 dark:text-slate-500">স্পেশাল অফার প্রাইজ</p>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-3xl font-black text-rose-600 dark:text-rose-400">
                      ৳{product.price}
                    </span>
                    {product.originalPrice && (
                      <span className="text-sm text-slate-400 dark:text-slate-500 line-through">
                        ৳{product.originalPrice}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={onToggleWishlist}
                    className={`p-3 rounded-xl border transition-all ${
                      isWishlisted
                        ? 'bg-rose-500 border-rose-500 text-white shadow-md shadow-rose-500/10'
                        : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                    title="পছন্দের তালিকায় রাখুন"
                  >
                    <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    onClick={handleShare}
                    className={`p-3 rounded-xl border relative transition-all ${
                      shareCopied
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                    title="শেয়ার লিঙ্ক কপি করুন"
                  >
                    <Share2 className="h-5 w-5" />
                    {shareCopied && (
                      <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[10px] py-1 px-2 rounded-md shadow-lg font-sans font-bold whitespace-nowrap animate-bounce">
                        লিঙ্ক কপি হয়েছে! 🔗
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">প্রোডাক্ট বিবরণী</h4>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                  {product.description}
                </p>
              </div>

              {/* Direct Purchase Action */}
              <button
                onClick={() => {
                  onClose();
                  onBuyNow();
                }}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-black text-base shadow-lg shadow-rose-600/20 hover:shadow-xl hover:shadow-rose-500/30 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
                id="buy-direct-btn"
              >
                <ShoppingCart className="h-5 w-5" />
                <span>অর্ডার করুন (Buy Now)</span>
              </button>
            </div>
          </div>

          <hr className="border-slate-100 dark:border-slate-800" />

          {/* Bottom Review & feedback section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left: Customer Reviews list */}
            <div className="lg:col-span-7 space-y-6">
              <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-rose-500" />
                <span>গ্রাহকদের মতামত ({product.reviews.length})</span>
              </h3>

              {product.reviews.length === 0 ? (
                <div className="p-6 text-center border-2 border-dashed border-slate-200 dark:border-slate-700/60 rounded-2xl text-slate-500 dark:text-slate-400">
                  <p className="font-semibold text-sm">এই প্রোডাক্টটিতে এখনও কোনো রিভিউ দেওয়া হয়নি।</p>
                  <p className="text-xs mt-1">প্রথম গ্রাহক হিসেবে আপনার মূল্যবান রিভিউটি দিন!</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto pr-2" id="reviews-list-container">
                  {product.reviews.map((rev) => (
                    <div 
                      key={rev.id} 
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800/80 space-y-2 transition-all duration-300"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{rev.reviewerName}</span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1 font-mono">
                          <Calendar className="h-3 w-3" /> {rev.date}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-3.5 w-3.5 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}`} 
                          />
                        ))}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Write a Review Form */}
            <div className="lg:col-span-5 p-5 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
              <h3 className="text-base font-black text-slate-900 dark:text-white">রিভিউ লিখুন</h3>
              
              {reviewSuccess ? (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2 animate-bounce">
                  <CheckCircle2 className="h-5 w-5" />
                  <span>আপনার রিভিউ সফলভাবে যুক্ত হয়েছে!</span>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-4" id="add-review-form">
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-400">আপনার নাম</label>
                    <input
                      type="text"
                      required
                      value={reviewName}
                      onChange={(e) => setReviewName(e.target.value)}
                      placeholder="যেমন: সাকিব হাসান"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 dark:border-slate-700 dark:bg-slate-800 text-sm outline-hidden text-slate-800 dark:text-white transition-all font-medium"
                    />
                  </div>

                  {/* Rating Selector */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-400 block">রেটিং</label>
                    <div className="flex gap-1 pt-1">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          type="button"
                          key={num}
                          onClick={() => setReviewRating(num)}
                          className="focus:outline-hidden transition-all hover:scale-110 cursor-pointer"
                        >
                          <Star 
                            className={`h-6 w-6 ${
                              num <= reviewRating 
                                ? 'fill-amber-400 text-amber-400' 
                                : 'text-slate-300 dark:text-slate-600'
                            }`} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comment */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-400">আপনার মন্তব্য</label>
                    <textarea
                      required
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="প্রোডাক্টটি কেমন লেগেছে লিখুন..."
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 dark:border-slate-700 dark:bg-slate-800 text-sm outline-hidden text-slate-800 dark:text-white transition-all font-medium resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>রিভিউ সাবমিট করুন</span>
                  </button>
                </form>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
