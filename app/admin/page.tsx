'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, Link as LinkIcon, Sparkles, User, Settings, MessageCircle } from 'lucide-react';
import {
  PREFIXES,
  type Prefix,
  type Side,
  getSideDetails,
  formatDisplayName,
  buildGreeting,
  buildInvitationMessage,
} from '@/lib/weddingConfig';

const SIDE_OPTIONS: { value: Side; label: string }[] = [
  { value: 'groom', label: 'Groom Side' },
  { value: 'bride', label: 'Bride Side' },
];

export default function AdminPage() {
  const [prefix, setPrefix] = useState<Prefix>('Mr.');
  const [name, setName] = useState('');
  const [side, setSide] = useState<Side>('groom');
  const [generatedLink, setGeneratedLink] = useState('');
  const [toast, setToast] = useState('');

  const sideInfo = getSideDetails(side);
  const displayName = formatDisplayName(prefix, name);
  const message = useMemo(
    () => (generatedLink ? buildInvitationMessage(displayName, generatedLink, side) : ''),
    [displayName, generatedLink, side],
  );

  // Any change to the inputs makes the old link stale.
  useEffect(() => {
    setGeneratedLink('');
  }, [prefix, name, side]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 2000);
    return () => clearTimeout(id);
  }, [toast]);

  const generateLink = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    // URLSearchParams safely encodes spaces, "&" and other special characters.
    const params = new URLSearchParams({
      to: trimmed,
      t: prefix,
      s: side === 'bride' ? 'b' : 'g',
    });
    setGeneratedLink(`${window.location.origin}/?${params.toString()}`);
  };

  const copy = async (text: string, successMessage: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setToast(successMessage);
    } catch (err) {
      console.error('Failed to copy: ', err);
      setToast('Copy failed – please copy manually');
    }
  };

  const fieldClass =
    'w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 transition-colors';
  const labelClass = 'block text-xs font-bold uppercase tracking-widest text-primary mb-3';

  return (
    <div className="min-h-screen bg-[#0f110e] text-white selection:bg-primary/30">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-12 md:py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center mb-12"
        >
          <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20 mb-6">
            <Settings className="w-8 h-8 text-primary" />
          </div>
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white via-primary to-white bg-clip-text text-transparent">
            Link Generator
          </h1>
          <p className="text-white/60 text-center max-w-md">
            Create a personalised invitation link and WhatsApp message for each guest.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="p-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl space-y-6 h-fit"
          >
            <div>
              <label className={labelClass}>Invitation From</label>
              <div className="grid grid-cols-2 gap-3">
                {SIDE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSide(opt.value)}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
                      side === opt.value
                        ? 'border-primary bg-primary/20 text-primary'
                        : 'border-white/10 bg-black/40 text-white/60 hover:border-white/30'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-white/40 leading-relaxed">
                {sideInfo.first} &amp; {sideInfo.second} · RSVP {sideInfo.rsvp.name} ({sideInfo.rsvp.phone})
              </p>
            </div>

            <div>
              <label htmlFor="prefix" className={labelClass}>Select Prefix</label>
              <div className="relative">
                <select
                  id="prefix"
                  value={prefix}
                  onChange={(e) => setPrefix(e.target.value as Prefix)}
                  className={`${fieldClass} appearance-none cursor-pointer`}
                >
                  {PREFIXES.map((p) => (
                    <option key={p} value={p} className="bg-[#1a1c1a]">
                      {p}
                    </option>
                  ))}
                </select>
                <svg className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 fill-current text-white/40 pointer-events-none" viewBox="0 0 20 20">
                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                </svg>
              </div>
            </div>

            <div>
              <label htmlFor="guest-name" className={labelClass}>Guest Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  id="guest-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && generateLink()}
                  placeholder="e.g. Sanjaya"
                  className={`${fieldClass} pl-12 placeholder:text-white/20`}
                />
              </div>
              {displayName && (
                <p className="mt-3 text-[11px] text-white/50">
                  Shown on invitation as: <span className="text-primary font-semibold">{displayName}</span>
                </p>
              )}
            </div>

            <button
              onClick={generateLink}
              disabled={!name.trim()}
              className="w-full group relative overflow-hidden rounded-xl bg-primary px-6 py-4 font-bold text-[#0f110e] transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100"
            >
              <span className="relative flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4" />
                Generate Link
              </span>
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => copy(generatedLink, 'Link copied!')}
                disabled={!generatedLink}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-primary/30 bg-primary/10 text-primary text-sm font-semibold transition-colors hover:bg-primary/20 disabled:opacity-40 disabled:hover:bg-primary/10"
              >
                <LinkIcon className="w-4 h-4" />
                Copy Link Only
              </button>
              <button
                onClick={() => copy(message, 'Message copied!')}
                disabled={!generatedLink}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-primary/30 bg-primary/10 text-primary text-sm font-semibold transition-colors hover:bg-primary/20 disabled:opacity-40 disabled:hover:bg-primary/10"
              >
                <Copy className="w-4 h-4" />
                Copy Full Message
              </button>
            </div>
          </motion.div>

          {/* Preview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col gap-6"
          >
            <div className="p-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl">
              <div className="flex items-center gap-2 text-primary mb-3">
                <LinkIcon className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-widest">Invitation Link</span>
              </div>
              <div className="p-4 rounded-xl bg-black/60 border border-white/5 break-all text-sm font-mono text-white/80 min-h-[3.5rem]">
                {generatedLink || <span className="text-white/30 font-sans italic">Click “Generate Link” to create the link.</span>}
              </div>
            </div>

            <div className="p-6 rounded-3xl border border-primary/20 bg-primary/5 backdrop-blur-xl flex-1">
              <div className="flex items-center gap-2 text-primary mb-3">
                <MessageCircle className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-widest">Message Preview</span>
              </div>
              {displayName ? (
                <div className="rounded-2xl rounded-tl-sm bg-[#1f2c22] border border-white/5 p-5 text-sm leading-relaxed text-white/85 whitespace-pre-wrap break-words">
                  {message || buildInvitationMessage(displayName, '[link appears after you click Generate Link]', side)}
                </div>
              ) : (
                <p className="text-sm text-white/40 italic">Enter a guest name to see the message.</p>
              )}
              {displayName && (
                <p className="mt-3 text-[11px] text-white/40">
                  Greeting: <span className="text-white/70">{buildGreeting(displayName)}</span>
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Copy notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-[#0f110e] shadow-xl"
          >
            <Check className="w-4 h-4" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
