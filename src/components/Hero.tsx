import React from 'react';
import { Sparkles, Terminal, Key, Play } from 'lucide-react';

interface HeroProps {
  title: string;
  subtitle: string;
  image: string;
  buttonText: string;
  onCtaClick: () => void;
}

export default function Hero({ title, subtitle, image, buttonText, onCtaClick }: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-purple-950 to-slate-950 text-white py-10 lg:py-14 px-4 sm:px-6 lg:px-8 shadow-xl">
      {/* Dynamic Background Gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(244,63,94,0.15),transparent_50%)]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(245,158,11,0.1),transparent_60%)]"></div>
      
      {/* Accent grid lines */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px]"></div>

      <div className="max-w-3xl mx-auto text-center space-y-5 relative z-10" id="hero-text-container">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px] font-bold uppercase tracking-wider animate-pulse mx-auto">
          <Sparkles className="h-3.5 w-3.5 text-amber-400" />
          <span>১০০% নিরাপদ ও ইনস্ট্যান্ট ডেলিভারি</span>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4.5xl font-extrabold tracking-tight leading-snug bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-rose-200" id="hero-main-title">
          {title}
        </h1>

        <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed max-w-xl mx-auto" id="hero-subtitle">
          {subtitle}
        </p>

        <div className="pt-2 flex justify-center" id="hero-actions">
          <button
            onClick={onCtaClick}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-bold text-sm sm:text-base shadow-md shadow-rose-600/20 hover:shadow-lg hover:shadow-rose-500/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer flex items-center gap-2 group"
            id="hero-cta-btn"
          >
            <span>{buttonText}</span>
            <Play className="h-4 w-4 fill-white text-white group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </section>
  );
}
