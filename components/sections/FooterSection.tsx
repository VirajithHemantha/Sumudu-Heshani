'use client';

import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { WEDDING, getSideDetails, type Side } from '@/lib/weddingConfig';

export default function FooterSection({ side = 'groom' }: { side?: Side }) {
  const couple = getSideDetails(side);
  return (
    <footer className="relative overflow-hidden bg-[#2a2236] py-20 text-white text-center border-t border-white/5">
      {/* Subtle Ornaments */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{ backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 1px)`, backgroundSize: '32px 32px' }} />

      <div className="relative z-10 max-w-4xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col items-center"
        >
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white/5 px-5 py-2">
            <Sparkles className="h-4 w-4 text-primary animate-pulse" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-primary font-bold">Thank You</span>
          </div>

          <h2 className="font-serif text-4xl md:text-6xl text-white font-light tracking-tight mb-8">
            {couple.first.toUpperCase()} <span className="text-primary italic font-normal">&amp;</span> {couple.second.toUpperCase()}
          </h2>

          <div className="flex flex-col items-center gap-6 text-[10px] uppercase tracking-[0.3em] font-medium text-white/40">
            <div className="flex items-center gap-4 py-4 border-y border-white/10 px-8">
              <span>{WEDDING.dayShort}</span>
              <div className="h-4 w-px bg-white/20" />
              <span className="text-white">{WEDDING.day} . {WEDDING.monthNum} . {WEDDING.year}</span>
              <div className="h-4 w-px bg-white/20" />
              <span>{WEDDING.monthName}</span>
            </div>

            <div className="mt-12 space-y-6 text-white/80 font-medium">
              <p className="text-[10px] tracking-[0.3em]">&copy; {new Date().getFullYear()} {couple.first.toUpperCase()} &amp; {couple.second.toUpperCase()}</p>

              <p className="text-[8px] tracking-[0.2em] leading-relaxed">
                DESIGN AND CREATED BY <span className="text-white">INVITEMINT</span> | CONNECT WHATSAPP: <a href="https://wa.me/94707819074" target="_blank" className="text-white hover:underline">+94 70 781 9074</a>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
