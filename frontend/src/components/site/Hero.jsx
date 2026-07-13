import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, ArrowDown } from 'lucide-react';
import { MaskLines, MaskReveal } from './MaskReveal';
import { HERO } from '../../lib/site-data';

export default function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const videoY = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-15%']);
  const overlay = useTransform(scrollYProgress, [0, 1], [0.55, 0.85]);

  return (
    <section
      id="top"
      ref={ref}
      data-testid="hero-section"
      className="relative h-[100svh] w-full overflow-hidden bg-ink-900"
    >
      {/* Video */}
      <motion.div style={{ y: videoY }} className="absolute inset-0 -top-8 -bottom-8 will-change-transform">
        <video
          className="h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={HERO.fallbackImage}
          data-testid="hero-video"
        >
          <source src={HERO.videoUrl} type="video/mp4" />
        </video>
      </motion.div>

      {/* Overlays */}
      <motion.div className="absolute inset-0 bg-black" style={{ opacity: overlay }} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black" />
      <div className="absolute inset-0 grid-lines opacity-40" />
      <div className="absolute inset-0 noise" />

      {/* Signal blue accent light */}
      <div className="pointer-events-none absolute -left-24 top-1/2 h-[520px] w-[520px] rounded-full bg-signal-500/25 blur-[120px]" />

      {/* Frame corners */}
      <div className="pointer-events-none absolute top-24 left-4 md:left-12 h-6 w-6 border-t border-l border-white/30" />
      <div className="pointer-events-none absolute top-24 right-4 md:right-12 h-6 w-6 border-t border-r border-white/30" />
      <div className="pointer-events-none absolute bottom-14 left-4 md:left-12 h-6 w-6 border-b border-l border-white/30" />
      <div className="pointer-events-none absolute bottom-14 right-4 md:right-12 h-6 w-6 border-b border-r border-white/30" />

      {/* Content */}
      <motion.div style={{ y: textY }} className="relative z-10 h-full flex flex-col">
        <div className="container-editorial pt-32 md:pt-40">
          <MaskReveal immediate delay={0.3}>
            <span className="eyebrow">{HERO.eyebrow}</span>
          </MaskReveal>
        </div>

        <div className="container-editorial flex-1 flex items-center">
          <div className="max-w-6xl">
            <h1
              className="display-heading text-white text-[44px] sm:text-6xl md:text-7xl lg:text-[104px] xl:text-[124px]"
              data-testid="hero-headline"
            >
              <MaskLines lines={HERO.headline} immediate baseDelay={0.5} />
            </h1>
          </div>
        </div>

        <div className="container-editorial pb-14 md:pb-20 grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4, duration: 0.8 }}
            className="md:col-span-6 text-white/70 text-base md:text-lg leading-relaxed max-w-xl"
            data-testid="hero-subheadline"
          >
            {HERO.subheadline}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.6, duration: 0.8 }}
            className="md:col-span-6 flex flex-wrap gap-3 md:justify-end"
          >
            <a href={HERO.primaryCta.href} data-testid="hero-cta-primary" className="btn-pill btn-solid">
              {HERO.primaryCta.label}
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a href={HERO.secondaryCta.href} data-testid="hero-cta-secondary" className="btn-pill btn-outline">
              {HERO.secondaryCta.label}
              <ArrowDown className="h-4 w-4" />
            </a>
          </motion.div>
        </div>
      </motion.div>

      {/* Ticker strip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8, duration: 1 }}
        className="absolute bottom-0 inset-x-0 border-t border-white/10 bg-black/40 backdrop-blur-md"
      >
        <div className="container-editorial h-10 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.2em] text-white/60">
          <span className="hidden md:inline">Bengaluru · Delhi · Singapore · London</span>
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-signal-500 animate-pulse" />
            Now advising 40+ organizations across 4 continents
          </span>
          <span className="hidden md:inline">Scroll ↓</span>
        </div>
      </motion.div>
    </section>
  );
}
