'use client';

import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { MapPin } from 'lucide-react';
import { WEDDING } from '@/lib/weddingConfig';

const VENUES = [
  {
    numeral: 'I',
    label: 'Church Ceremony',
    image: '/venues/church.jpg',
    ...WEDDING.church,
  },
  {
    numeral: 'II',
    label: 'Reception to Follow',
    image: '/venues/hotel.jpg',
    ...WEDDING.reception,
  },
];

export default function VenueLocation() {
  const { ref, inView } = useInView({ threshold: 0.15, triggerOnce: true });

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-white px-4 py-24 sm:px-6 lg:px-8 md:py-32"
    >
      {/* Corner Decor (same as other sections) */}
      <div className="absolute top-0 right-0 w-40 h-40 md:w-72 md:h-72 pointer-events-none z-0 opacity-95">
        <img src="/images/floral-corner-lilac.png" alt="" className="w-full h-full object-contain object-top-right" />
      </div>
      <div className="absolute bottom-0 left-0 w-32 h-[400px] md:w-64 md:h-[600px] pointer-events-none z-0 opacity-95">
        <img src="/images/floral-side-lilac.png" alt="" className="w-full h-full object-contain object-bottom-left" />
      </div>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-primary/5 blur-[100px]" />
        <div className="absolute right-0 bottom-0 h-[40rem] w-[40rem] rounded-full bg-secondary/5 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9 }}
          className="mb-16 text-center md:mb-20"
        >
          <h2 className="font-script text-5xl text-primary sm:text-6xl md:text-7xl">
            Where we celebrate
          </h2>
          <div className="mt-6 flex items-center justify-center gap-3">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-secondary" />
            <span className="h-2 w-2 rotate-45 border border-secondary" />
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-secondary" />
          </div>
        </motion.div>

        {/* Venues */}
        <div className="grid gap-20 md:grid-cols-2 md:gap-12">
          {VENUES.map((venue, index) => (
            <motion.div
              key={venue.label}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.9, delay: 0.2 + index * 0.2 }}
              className="flex flex-col items-center text-center"
            >
              {/* Arched frame */}
              <div className="relative w-full max-w-[320px]">
                <div
                  className="rounded-t-full border border-primary/60 bg-white p-2 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.2)]"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-t-full">
                    <img
                      src={venue.image}
                      alt={venue.name}
                      className="h-full w-full object-cover"
                    />
                    {/* Soft white fade at the bottom */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-b from-transparent via-white/70 to-white" />
                  </div>
                </div>
                {/* Numeral badge */}
                <div
                  className="absolute -bottom-5 left-1/2 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border border-primary bg-white font-serif text-sm text-primary shadow-sm"
                >
                  {venue.numeral}
                </div>
              </div>

              <p
                className="mt-12 text-[11px] font-bold uppercase tracking-[0.4em] text-secondary"
              >
                {venue.label}
              </p>
              <h3 className="mt-3 font-script text-4xl text-primary sm:text-5xl">
                {venue.name}
              </h3>
              <p
                className="mt-3 text-[11px] font-bold uppercase tracking-[0.35em] text-secondary"
              >
                {venue.place}
              </p>
              <p className="mt-4 font-serif italic text-foreground/70">
                {venue.time}
              </p>

              <a
                href={venue.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-3 rounded-full bg-primary px-8 py-3 text-[11px] font-bold uppercase tracking-[0.3em] text-white shadow-[0_10px_25px_rgba(175,140,216,0.35)] transition-transform hover:scale-[1.03] active:scale-95"
              >
                <MapPin className="h-4 w-4" />
                View on Map
              </a>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
