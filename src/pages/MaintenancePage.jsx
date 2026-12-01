import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, MessageCircle } from 'lucide-react';
import { DEFAULT_MAINTENANCE_CONFIG } from '@/lib/maintenance';

const GRAIN_SVG_BG =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E\")";

export default function MaintenancePage({ config }) {
  const cfg = { ...DEFAULT_MAINTENANCE_CONFIG, ...(config || {}) };
  const hasImage = Boolean(cfg.image_url);
  const isImageOnly = cfg.mode === 'image_only' && hasImage;
  const isImageWithText = cfg.mode === 'image_with_text' && hasImage;

  return (
    <div
      className="relative min-h-[100dvh] w-full flex flex-col items-center justify-between px-5 sm:px-8 py-10 sm:py-14 text-center overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(ellipse 85% 65% at 50% 18%, rgba(112, 104, 112, 0.72) 0%, rgba(62, 58, 66, 0.85) 36%, rgba(30, 31, 38, 0.96) 72%, #16171c 100%), #16171c',
      }}
    >
      {/* Custom Uploaded Image Layer */}
      {(isImageOnly || isImageWithText) && (
        <img
          src={cfg.image_url}
          alt="Boeba Coming Soon"
          className={`absolute inset-0 w-full h-full z-0 ${
            isImageOnly
              ? cfg.image_fit === 'cover'
                ? 'object-cover'
                : 'object-contain p-3 sm:p-6'
              : 'object-cover'
          }`}
        />
      )}

      {/* Dark Scrim for Image + Text Mode */}
      {isImageWithText && (
        <div className="absolute inset-0 bg-[#16171c]/60 backdrop-blur-[1px] z-[1]" />
      )}

      {/* Subtle Matte Fabric Grain */}
      {!isImageOnly && (
        <div
          className="absolute inset-0 pointer-events-none z-[1]"
          style={{ backgroundImage: GRAIN_SVG_BG }}
        />
      )}

      {!isImageOnly && (
        <>
          {/* Top Brand Wordmark */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center gap-2"
          >
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.35em] text-[#C7C5F0]/80">
              BOEBA JAKARTA
            </span>
          </motion.div>

          {/* Center Editorial Typography (Full-Page Centered, No Circle) */}
          <div className="relative z-10 w-full max-w-4xl mx-auto my-auto py-8 flex flex-col items-center justify-center">
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="uppercase text-[#C7C5F0] text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-[0.03em] leading-[0.98] whitespace-pre-line drop-shadow-[0_4px_24px_rgba(18,17,24,0.45)]"
              style={{ fontFamily: "'Oswald', 'Arial Narrow', sans-serif" }}
            >
              {cfg.headline || DEFAULT_MAINTENANCE_CONFIG.headline}
            </motion.h1>

            {cfg.script_text && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="mt-6 sm:mt-8 w-full max-w-xs sm:max-w-md px-6 py-2.5 bg-[#191920]/55 border-y border-[#C7C5F0]/15 backdrop-blur-sm"
              >
                <p
                  className="text-[#C7C5F0] text-3xl sm:text-4xl md:text-5xl -rotate-1 leading-tight"
                  style={{ fontFamily: "'Caveat', 'Brush Script MT', cursive" }}
                >
                  {cfg.script_text}
                </p>
              </motion.div>
            )}
          </div>

          {/* Bottom Contact Links & Footer */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center gap-4 sm:gap-5"
          >
            {cfg.show_contact && (
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                <a
                  href="https://wa.me/628118306639"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C7C5F0]/10 hover:bg-[#C7C5F0]/20 border border-[#C7C5F0]/25 text-[#C7C5F0] text-xs font-medium tracking-wide transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp Concierge
                </a>
                <a
                  href="https://maps.app.goo.gl/gvknDgPn3UYGFGE16"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C7C5F0]/[0.06] hover:bg-[#C7C5F0]/15 border border-[#C7C5F0]/15 text-[#C7C5F0]/85 text-xs font-medium tracking-wide transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Prapanca Raya, JKT
                </a>
              </div>
            )}
            <p className="text-xs italic tracking-wide text-[#C7C5F0]/60">
              Tauhid is Everything
            </p>
          </motion.div>
        </>
      )}
    </div>
  );
}
