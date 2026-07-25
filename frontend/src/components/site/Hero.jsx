import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, ArrowDown } from 'lucide-react';
import { MaskLines, MaskReveal } from './MaskReveal';
import { HERO } from '../../lib/site-data';

export default function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  // Subtle Ken-Burns + parallax on the background image
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.12]);
  const overlay = useTransform(scrollYProgress, [0, 1], [0.15, 0.5]);

  return (
    <section
      id="top"
      ref={ref}
      data-testid="hero-section"
      className="relative min-h-[100svh] w-full overflow-hidden bg-ink-900"
    >
      {/* Background image (drama concentrated on the right; text lives on the darker left) */}
      <motion.div style={{ y: imgY, scale: imgScale }} className="absolute inset-0 -top-8 -bottom-8 will-change-transform">
        <img
          src={HERO.heroImage}
          alt={HERO.heroImageAlt}
          className="h-full w-full object-cover"
          style={{
            objectPosition: 'right center',
            filter: 'saturate(0.55) contrast(1.08) brightness(0.85) hue-rotate(-8deg)',
          }}
          data-testid="hero-image"
          loading="eager"
        />
        {/* Cool duotone wash so the warm-orange image feels cohesive with our cold editorial palette */}
        <div className="absolute inset-0 bg-[#0A1428] mix-blend-color opacity-55" />
      </motion.div>

      {/* Overlays — heavy on the left where the headline sits, lighter on the right where the image drama lives */}
      <motion.div className="absolute inset-0 bg-black" style={{ opacity: overlay }} />
      {/* Left-half scrim: pure black under the headline (masks the image's own baked-in text labels), fading to reveal the pot on the right */}
      <div
        className="absolute inset-0 hidden md:block"
        style={{
          background:
            'linear-gradient(to right, #000 0%, #000 42%, rgba(0,0,0,0.75) 55%, rgba(0,0,0,0.15) 78%, transparent 92%)',
        }}
      />
      {/* Vertical vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/80" />
      {/* Mobile: darken overall so text stays readable */}
      <div className="absolute inset-0 md:hidden bg-black/65" />

      <div className="absolute inset-0 grid-lines opacity-20" />
      <div className="absolute inset-0 noise opacity-70" />

      {/* Signal blue accent light (left side, behind text) */}
      <div className="pointer-events-none absolute -left-28 top-1/2 h-[520px] w-[520px] rounded-full bg-signal-500/25 blur-[120px]" />

      {/* Frame corners */}
      <div className="pointer-events-none absolute top-24 left-4 md:left-12 h-6 w-6 border-t border-l border-white/30 z-10" />
      <div className="pointer-events-none absolute top-24 right-4 md:right-12 h-6 w-6 border-t border-r border-white/30 z-10" />
      <div className="pointer-events-none absolute bottom-16 left-4 md:left-12 h-6 w-6 border-b border-l border-white/30 z-10" />
      <div className="pointer-events-none absolute bottom-16 right-4 md:right-12 h-6 w-6 border-b border-r border-white/30 z-10" />

      {/* Content — explicit grid rows to guarantee no overlap */}
      <div
        className="relative z-10 min-h-[100svh] container-editorial grid gap-y-6 md:gap-y-10"
        style={{
          gridTemplateRows: 'auto 1fr auto auto',
          paddingTop: 'clamp(96px, 14vh, 140px)',
          paddingBottom: 'clamp(88px, 12vh, 120px)',
        }}
      >
        {/* Eyebrow */}
        <div>
          <MaskReveal immediate delay={0.3}>
            <span className="eyebrow">{HERO.eyebrow}</span>
          </MaskReveal>
        </div>

        {/* Headline (kept on the left; image drama lives on the right) */}
        <div className="flex items-center">
          <div className="max-w-[62%] lg:max-w-[58%]">
            <h1
              data-testid="hero-headline"
              className="display-heading text-white leading-[0.98]"
              style={{ fontSize: 'clamp(38px, 6.4vw, 88px)', letterSpacing: '-0.045em' }}
            >
              <MaskLines lines={HERO.headline} immediate baseDelay={0.5} />
            </h1>
          </div>
        </div>

        {/* Subheadline + CTAs */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-end">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4, duration: 0.8 }}
            className="md:col-span-6 lg:col-span-5 text-white/85 text-[15px] md:text-lg leading-relaxed max-w-xl"
            data-testid="hero-subheadline"
          >
            {HERO.subheadline}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.6, duration: 0.8 }}
            className="md:col-span-6 lg:col-span-7 flex flex-wrap gap-3 md:justify-end"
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
      </div>

      {/* Ticker strip removed */}
    </section>
  );
}
