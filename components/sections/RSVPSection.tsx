'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Send, Heart, Mail, User, Users, Coffee, Sparkles } from 'lucide-react';
import { submitToGoogleSheets } from '@/lib/googleSheets';
import { WEDDING, getSideDetails, type Side } from '@/lib/weddingConfig';

export default function RSVPSection({ guestName, side = 'groom' }: { guestName?: string; side?: Side }) {
  const { rsvp } = getSideDetails(side);
  const { ref, inView } = useInView({ threshold: 0.15, triggerOnce: true });
  const [formData, setFormData] = useState({
    name: guestName || '',
    attending: 'yes',
    guests: '1',
  });

  useEffect(() => {
    if (guestName) {
      setFormData(prev => ({ ...prev, name: guestName }));
    }
  }, [guestName]);
  const [submitted, setSubmitted] = useState(false);
  const [isHoveringSubmit, setIsHoveringSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // wa.link short links can't carry a message, so build a wa.me link from the number.
  const whatsappMessage =
    formData.attending === 'yes'
      ? `Hi ${rsvp.name}, this is ${formData.name.trim()}. I'll be attending your wedding. Number of guests: ${formData.guests}.`
      : `Hi ${rsvp.name}, this is ${formData.name.trim()}. Sorry, I won't be able to attend your wedding.`;
  const whatsappUrl = `https://wa.me/${rsvp.tel.replace(/\D/g, '')}?text=${encodeURIComponent(whatsappMessage)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setIsSubmitting(true);

    try {
      await submitToGoogleSheets({
        formType: 'rsvp',
        name: formData.name,
        attending: formData.attending,
        guests: formData.attending === 'yes' ? Number(formData.guests) : 0,
        side,
      });

      setSubmitted(true);
      // Same-tab navigation: a new tab opened after the save would be blocked as a popup.
      window.location.href = whatsappUrl;
    } catch (error) {
      setSubmitError('Unable to submit right now. Please try again.');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-white px-4 sm:px-6 lg:px-8 py-24 md:py-32"
    >
      {/* Premium Ambient Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ x: [0, -45, 0], y: [0, -30, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-[-10%] top-[-10%] h-[50vw] w-[50vw] rounded-full bg-gradient-to-bl from-primary/30 to-secondary/20 opacity-70 blur-[100px]"
        />
        <motion.div
          animate={{ x: [0, 40, 0], y: [0, 50, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          className="absolute left-[-10%] bottom-[-10%] h-[40vw] w-[40vw] rounded-full bg-gradient-to-tr from-secondary/20 to-primary/20 opacity-60 blur-[100px]"
        />
        <div
          className="absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 10px 10px, rgba(132,83,188,0.38) 1px, transparent 1px)',
            backgroundSize: '34px 34px',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl">

        {/* Title Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, type: "spring", stiffness: 100 }}
          className="text-center mb-16 relative"
        >
          {/* Decorative RSVP Crest */}
          <motion.div
            whileHover={{ scale: 1.08, rotate: -5 }}
            transition={{ type: "spring", bounce: 0.6 }}
            className="relative mx-auto mb-8 w-32 h-32 md:w-44 md:h-44 rounded-full border-8 border-white bg-white shadow-[0_20px_42px_rgba(134,86,189,0.3)] p-[2px] z-10 block"
          >
            <div className="relative flex h-full w-full items-center justify-center rounded-full bg-white overflow-hidden">
              <img
                src="/monogram.png"
                alt="Monogram"
                className="w-full h-full object-contain p-2"
              />
            </div>

            {/* Tiny floating decorative elements around the image */}
            <Sparkles className="absolute -top-2 -right-4 h-8 w-8 text-[#9763d2] animate-pulse" />
            <Sparkles className="absolute -bottom-4 -left-2 h-6 w-6 text-[#ba9bde] animate-pulse" />
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05, rotate: 2 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#b08adc]/45 bg-white/70 px-5 py-2.5 shadow-[0_10px_30px_rgba(143,95,197,0.18)] backdrop-blur-md"
          >
            <Mail className="h-5 w-5 text-[#8552bf]" />
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#8552bf]">
              RSVP
            </span>
          </motion.div>

          <h2 className="font-serif text-5xl font-medium tracking-tight text-foreground md:text-7xl">
            You are <span className="relative inline-block text-primary">
              Invited
              <motion.svg className="absolute -bottom-2 md:-bottom-4 left-0 w-full"
                viewBox="0 0 100 20" preserveAspectRatio="none"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={inView ? { pathLength: 1, opacity: 1 } : {}}
                transition={{ duration: 1.5, delay: 0.5, ease: "easeInOut" }}
              >
                <motion.path
                  d="M0 10 Q 25 20, 50 10 T 100 10"
                  fill="none"
                  stroke="#a273d7"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </motion.svg>
            </span>
          </h2>
          <p className="mx-auto mt-8 max-w-lg text-lg text-[#69597b] leading-relaxed">
            Please respond by {WEDDING.rsvpBy}. <br />
            <a
              href={rsvp.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#8552bf] hover:underline"
            >
              RSVP - {rsvp.phone} ({rsvp.name}) · WhatsApp
            </a>
          </p>
        </motion.div>

        {/* 3D Glassmorphic Form Container */}
        <motion.div
          initial={{ opacity: 0, y: 50, rotateX: 10 }}
          animate={inView ? { opacity: 1, y: 0, rotateX: 0 } : {}}
          transition={{ duration: 1, delay: 0.2, type: "spring", bounce: 0.4 }}
          className="relative perspective-[1000px]"
        >
          {/* Animated Background Envelope Flap Shape */}
          <div className="absolute -top-10 left-1/2 h-32 w-[90%] -translate-x-1/2 rounded-[2rem] bg-white/30 blur-md pointer-events-none" />

          <div className="relative overflow-hidden rounded-[3rem] border border-secondary/25 bg-white p-6 md:p-12 shadow-[0_20px_55px_rgba(157,122,197,0.15)] backdrop-blur-2xl">
            {/* Corner Decor */}
            <div className="absolute top-0 right-0 w-32 h-32 md:w-56 md:h-56 pointer-events-none z-0 opacity-95">
              <img src="/images/floral-corner-lilac.png" alt="" className="w-full h-full object-contain object-top-right" />
            </div>
            <div className="absolute bottom-0 left-0 w-24 h-[250px] md:w-56 md:h-[450px] pointer-events-none z-0 opacity-95">
              <img src="/images/floral-side-lilac.png" alt="" className="w-full h-full object-contain object-bottom-left" />
            </div>


            {/* Cute internal accents */}
            <div className="absolute left-[-20%] top-[-20%] h-[300px] w-[300px] rounded-full bg-[#c5a5ea]/25 blur-[60px]" />
            <div className="absolute right-[-20%] bottom-[-20%] h-[300px] w-[300px] rounded-full bg-[#d4bfec]/25 blur-[60px]" />

            <AnimatePresence mode="wait">
              {!submitted ? (
                <motion.form
                  key="form"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95, y: -20 }}
                  transition={{ duration: 0.5 }}
                  onSubmit={handleSubmit}
                  className="relative z-10 space-y-8"
                >
                  <div className="grid grid-cols-1 gap-8">
                    {/* Name Input */}
                    <div className="group relative">
                      <label className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#8654c0]">
                        <User className="h-4 w-4" /> Full Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        placeholder="John & Jane Doe"
                        className="w-full rounded-2xl border border-[#dbc9ef] bg-white/65 px-5 py-4 text-[#423b4a] placeholder-[#b090d5]/70 outline-none transition-all duration-300 focus:border-[#8654c0] focus:bg-white focus:shadow-[0_10px_20px_rgba(134,84,192,0.12)] group-hover:bg-white/90"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-8">
                    {/* Attending Select */}
                    <div className="group relative">
                      <label className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#8654c0]">
                        <Users className="h-4 w-4" /> Will you be attending?
                      </label>
                      <div className="relative">
                        <select
                          name="attending"
                          value={formData.attending}
                          onChange={handleChange}
                          className="w-full appearance-none rounded-2xl border border-[#dbc9ef] bg-white/65 px-5 py-4 pr-12 text-[#423b4a] outline-none transition-all duration-300 focus:border-[#8654c0] focus:bg-white focus:shadow-[0_10px_20px_rgba(134,84,192,0.12)] group-hover:bg-white/90 cursor-pointer font-medium"
                        >
                          <option value="yes">Yes, I'll be there!</option>
                          <option value="no">Regretfully decline</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-5 flex items-center text-[#8654c0]">
                          <svg className="h-5 w-5 fill-current" viewBox="0 0 20 20">
                            <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>

                  {formData.attending === 'yes' && (
                    <div className="grid grid-cols-1 gap-8">
                      {/* Number of Guests */}
                      <div className="group relative">
                        <label className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#8654c0]">
                          <Users className="h-4 w-4" /> Number of Guests
                        </label>
                        <div className="relative">
                          <select
                            name="guests"
                            value={formData.guests}
                            onChange={handleChange}
                            className="w-full appearance-none rounded-2xl border border-[#dbc9ef] bg-white/65 px-5 py-4 pr-12 text-[#423b4a] outline-none transition-all duration-300 focus:border-[#8654c0] focus:bg-white focus:shadow-[0_10px_20px_rgba(134,84,192,0.12)] group-hover:bg-white/90 cursor-pointer font-medium"
                          >
                            {Array.from({ length: 5 }, (_, i) => i + 1).map((n) => (
                              <option key={n} value={n}>
                                {n} {n === 1 ? 'Guest' : 'Guests'}
                              </option>
                            ))}
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-5 flex items-center text-[#8654c0]">
                            <svg className="h-5 w-5 fill-current" viewBox="0 0 20 20">
                              <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Creative Submit Button */}
                  <div className="mt-10 flex justify-center pt-6">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onHoverStart={() => setIsHoveringSubmit(true)}
                      onHoverEnd={() => setIsHoveringSubmit(false)}
                      type="submit"
                      disabled={isSubmitting}
                      className="group relative inline-flex items-center justify-center gap-4 overflow-hidden rounded-full bg-secondary px-12 py-5 text-white shadow-[0_10px_30px_rgba(157,122,197,0.38)] transition-all hover:bg-secondary/90 hover:shadow-[0_15px_40px_rgba(157,122,197,0.45)] border border-secondary"
                    >
                      <span className="relative z-10 font-bold tracking-[0.2em] uppercase text-sm">
                        {isSubmitting ? 'Sending...' : 'Send RSVP'}
                      </span>

                      {/* Animated Send Icon */}
                      <motion.div
                        animate={isHoveringSubmit ? { x: [0, 5, 0] } : {}}
                        transition={{ duration: 0.5, repeat: Infinity, ease: "easeInOut" }}
                        className="relative z-10"
                      >
                        <Send className="h-5 w-5" />
                      </motion.div>

                      {/* Cool Shine Effect */}
                      <div className="absolute inset-0 z-0 flex h-full w-full justify-center [transform:skew(-12deg)_translateX(-150%)] group-hover:duration-1000 group-hover:[transform:skew(-12deg)_translateX(150%)]">
                        <div className="relative h-full w-12 bg-white/30" />
                      </div>
                    </motion.button>
                  </div>

                  {submitError && (
                    <p className="text-center text-sm font-medium text-[#9f3a2f]">{submitError}</p>
                  )}
                </motion.form>
              ) : (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.8, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: -20 }}
                  transition={{ type: "spring", bounce: 0.5 }}
                  className="relative z-10 flex flex-col items-center justify-center py-16 text-center"
                >
                  <motion.div
                    animate={{
                      scale: [1, 1.2, 1],
                      rotate: [0, 10, -10, 0]
                    }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className="mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-white shadow-[0_10px_30px_rgba(133,82,191,0.28)]"
                  >
                    <Heart className="h-12 w-12 text-[#8552bf] fill-[#8552bf]" />
                  </motion.div>
                  <h3 className="font-serif text-4xl font-medium text-[#423b4a] mb-4">
                    Yay! We got it
                  </h3>
                  <p className="max-w-md text-lg text-[#69597b]">
                    Thank you so much for{' '}
                    {formData.attending === 'yes'
                      ? `confirming, ${formData.name || 'dear guest'}! We are so excited to celebrate with you.`
                      : `letting us know, ${formData.name || 'dear guest'}. You will be missed!`}
                  </p>
                  <p className="mt-6 max-w-md text-[#69597b]">
                    Please press Send in WhatsApp to let {rsvp.name} know too.
                  </p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-3 rounded-full bg-secondary px-8 py-4 text-sm font-bold text-white hover:bg-secondary/90"
                  >
                    <Send className="h-5 w-5" /> Open WhatsApp
                  </a>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Corner cute dots */}
            <div className="absolute left-6 top-6 h-2 w-2 rounded-full bg-[#b68fe2]" />
            <div className="absolute right-6 top-6 h-2 w-2 rounded-full bg-[#cdb6e8]" />
            <div className="absolute left-6 bottom-6 h-2 w-2 rounded-full bg-[#cdb6e8]" />
            <div className="absolute right-6 bottom-6 h-2 w-2 rounded-full bg-[#b68fe2]" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
