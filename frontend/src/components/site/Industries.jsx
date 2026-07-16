import { motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import { FadeUp } from './MaskReveal';
import { INDUSTRIES, INDUSTRIES_CLOSING } from '../../lib/site-data';

export default function Industries() {
  return (
    <section id="industries" data-testid="industries-section" className="relative bg-ink-800 py-16 md:py-24">
      <div className="container-editorial">
        <div className="mb-10 md:mb-14 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <FadeUp>
              <span className="eyebrow">04 — Industries We Serve</span>
            </FadeUp>
            <FadeUp delay={0.1}>
              <h2 className="display-heading mt-6 text-white text-4xl sm:text-5xl lg:text-6xl max-w-3xl">
                Sector-fluent. Category-agnostic.
              </h2>
            </FadeUp>
          </div>
          <FadeUp delay={0.2}>
            <p className="text-white/55 text-sm max-w-xs font-mono uppercase tracking-[0.2em]">
              11 practice areas — one operating standard.
            </p>
          </FadeUp>
        </div>

        <div className="border border-white/10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {INDUSTRIES.map((ind, i) => {
            const Icon = Icons[ind.icon] || Icons.Circle;
            return (
              <motion.div
                key={ind.name}
                data-testid={`industry-${i}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: (i % 4) * 0.05 }}
                className="group relative border-r border-b border-white/10 last:border-r-0 aspect-[5/4] md:aspect-[4/3] p-6 md:p-8 flex flex-col justify-between hover:bg-white/[0.03] transition-colors duration-500"
              >
                <div className="flex items-start justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/40">
                    {(i + 1).toString().padStart(2, '0')}
                  </span>
                  <Icon
                    strokeWidth={1.25}
                    className="h-6 w-6 text-white/60 group-hover:text-signal-500 group-hover:-translate-y-0.5 transition-all duration-500"
                  />
                </div>
                <h3 className="display-heading text-lg md:text-xl text-white leading-tight max-w-[80%]">
                  {ind.name}
                </h3>
                <span className="absolute bottom-0 left-0 h-px w-0 bg-signal-500 group-hover:w-full transition-[width] duration-700" />
              </motion.div>
            );
          })}
        </div>

        <div className="mt-10 md:mt-14 max-w-4xl">
          <FadeUp>
            <p className="display-heading text-white text-3xl md:text-4xl lg:text-5xl leading-tight">
              {INDUSTRIES_CLOSING.a}
            </p>
          </FadeUp>
          <FadeUp delay={0.1}>
            <p className="mt-4 text-white/60 text-lg md:text-xl">
              {INDUSTRIES_CLOSING.b}
            </p>
          </FadeUp>
          <FadeUp delay={0.2}>
            <a href="#contact" data-testid="industries-cta" className="btn-pill btn-blue mt-8">
              Let’s get in touch
              <Icons.ArrowUpRight className="h-4 w-4" />
            </a>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}
